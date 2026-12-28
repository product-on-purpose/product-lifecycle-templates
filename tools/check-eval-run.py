#!/usr/bin/env python3
"""Check one efficacy eval run's transcripts, and fail the run if any agent received more than its inputs.

WHY THIS EXISTS

The 2026-09-03 and 2026-10-23 runs were published before anyone read their transcripts. When someone did, on
2026-12-03 and 2026-12-04, judges had consulted an advisor model, every October agent had received the maintainer's
session context and an unrelated launch message, and judges had read rubric notes naming the treatment arm. None of
it was visible in the results. Harness version 2 switches those inputs off, and this script is the proof that a
given run had them off. A switch someone forgets is the failure it exists to catch, so anything it cannot read is
a failure, not a pass. docs/internal/eval-harness-fix-plan.md section 3.5 lists the rules.

USAGE

  python tools/check-eval-run.py SESSION_DIR --build BUILD_DIR [--workflow WF_ID] [--raw RAW]
                                 [--json OUT] [--local-json OUT]
  python tools/check-eval-run.py SESSION_DIR --workflow WF_ID --legacy [--json OUT] [--local-json OUT]

SESSION_DIR is the folder Claude Code keeps beside a session's transcript: it holds workflows/ and subagents/, and
the launching session's own transcript is SESSION_DIR.jsonl beside it. BUILD_DIR is the folder
evals/harness/build-run.mjs wrote: roster.json, build.json and the run script. --legacy checks a run made before
harness version 2, which has no roster, no build record and no clean parent session; the rules that need those
report "not recorded", which also fails.

--json writes a report safe to publish: message text appears only as a hash and a length, and no agent id appears.
--local-json writes the same report with the private detail added (agent ids, relayed and extra message text, the
frame headers seen), for the maintainer's own review. It belongs in _local/, never in evals/results/.

Exit status: 0 when every rule passes, 1 when any rule fails or is not recorded, 2 on a usage error.
"""

import argparse
import hashlib
import json
import pathlib
import re
import sys

REPO = pathlib.Path(__file__).resolve().parent.parent
LAUNCH_FILE = REPO / "evals" / "harness" / "launch.json"
AGENTS_FILE = REPO / "evals" / "harness" / "eval-agents.json"

FRAME = "[Workflow harness"
RELAY = "user request"
TASK = "computed task"

RULES = [
    ("records", "The session holds exactly the one workflow record being checked, and its journal reads cleanly"),
    ("parent", "The launching session got only the launch sentence, its one Workflow call's result, the completion notice and the runtime's reminders of tools used, and made that one call, on the run script, with no args"),
    ("result", "The run returned harness version 2, reported itself complete, and returned exactly the expected rows"),
    ("roster", "Every rostered agent ran once under its own id and returned the answer its transcript shows, and no other agent ran"),
    ("args-and-script", "The run had no args, its script is the built script byte for byte, and the build used this launch policy"),
    ("launch-message", "Each agent was relayed the launch sentence as many times as the policy sets, none for a headless launch, and only in a well-formed frame"),
    ("prompt", "Each agent's computed task is the prompt the build computed for it, exactly once, in a well-formed frame"),
    ("extra-messages", "No agent received any other message, content block or record type"),
    ("attachments", "Each agent's attachments are on its role's allowlist, carry only known keys, are empty where the policy says, name no tool, and hold no forbidden text"),
    ("agent-type", "Each agent ran as its role's agent type, on the model the roster requested"),
    ("system-prompt", "Each recorded system prompt holds its role's sentence and no forbidden text, and one role on one model got one prompt"),
    ("advisor", "No record carries an advisor field, call, result or offer"),
    ("tools", "Writers were offered and called no tool; judges and the preflight were offered only the structured return, used it once, and the runtime recorded that answer"),
    ("models", "Each response ran on a recognisable model in its role's family, each role ran one model version, and each answer names its model"),
]

PER_AGENT_RULES = ["launch-message", "prompt", "extra-messages", "attachments", "agent-type", "system-prompt",
                   "advisor", "tools", "models"]

PASS, FAIL, UNRECORDED = "PASS", "FAIL", "NOT RECORDED"


def sha256(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def digest(text):
    """How message text appears in a report: a short hash and a length, never the text itself."""
    t = text if isinstance(text, str) else json.dumps(text)
    return "sha256 %s, %d chars" % (sha256(t)[:12], len(t))


def load_json(path):
    return json.loads(pathlib.Path(path).read_text(encoding="utf-8"))


def load_jsonl(path):
    out = []
    # Records are split on the newline alone. splitlines() also splits on U+2028, U+2029 and U+0085, which JSON
    # leaves unescaped inside a string, so a draft holding one would read as two broken records and void a clean run.
    for line in pathlib.Path(path).read_text(encoding="utf-8").split("\n"):
        line = line.strip()
        if not line:
            continue
        try:
            obj = json.loads(line)
        except json.JSONDecodeError:
            obj = None
        # A line that parses to null, a number or a list is no record either, and reading a field from it would throw.
        out.append(obj if isinstance(obj, dict) else {"type": "__unreadable__"})
    return out


def lf_bytes(path):
    return pathlib.Path(path).read_bytes().replace(b"\r\n", b"\n")


def raw_sha256(path):
    """The SHA-256 of a file with its line endings made LF, so a CRLF checkout hashes the same."""
    return hashlib.sha256(lf_bytes(path)).hexdigest()


def policy_provisional(launch):
    """Anything but an explicit false is provisional, so a policy file that loses the key fails closed."""
    return launch.get("provisional") is not False


def split_frame(text, frames):
    """Return (kind, header, body) for a user message. kind is RELAY or TASK when the message opens with that exact
    prefix, "other" when it opens like a frame and matches neither, and None for a plain message."""
    for kind, prefix in ((RELAY, frames["relayPrefix"]), (TASK, frames["taskPrefix"])):
        if text.startswith(prefix):
            head, _, body = text.partition("\n")
            return kind, head, body
    if text.startswith(FRAME):
        return "other", None, text
    return None, None, text


def unindent_strict(body):
    """The runtime indents every line of a framed message by two spaces, and leaves an empty line empty. Return
    (well_formed, text). A line indented less is how a forged frame would sit inside a real one, so it is not
    repaired; it makes the frame malformed."""
    out, ok = [], True
    for line in body.split("\n"):
        if line.startswith("  "):
            out.append(line[2:])
        elif line == "":
            out.append("")
        else:
            ok = False
            out.append(line)
    return ok, "\n".join(out)


def message_of(rec):
    m = rec.get("message")
    return m if isinstance(m, dict) else {}


def message_parts(rec):
    """A user record's text messages, tool results and any other content blocks."""
    content = message_of(rec).get("content")
    if isinstance(content, str):
        return [content], [], []
    texts, results, others = [], [], []
    if not isinstance(content, list):
        # A single block, or no content at all, is not a shape the runtime writes; it is reported, not skipped.
        others.append({"type": "content of type %s" % type(content).__name__})
    else:
        for b in content:
            if not isinstance(b, dict):
                others.append({"type": type(b).__name__})
            elif b.get("type") == "text" and isinstance(b.get("text"), str):
                texts.append(b["text"])
            elif b.get("type") == "text":
                # A text block whose text is not a string is no message the check can read, so it is reported.
                others.append({"type": "text block with no text"})
            elif b.get("type") == "tool_result":
                results.append(b)
            else:
                others.append(b)
    return texts, results, others


def blocks(rec):
    content = message_of(rec).get("content")
    return [b for b in content if isinstance(b, dict)] if isinstance(content, list) else []


def has_key(obj, key):
    if isinstance(obj, dict):
        return key in obj or any(has_key(v, key) for v in obj.values())
    if isinstance(obj, list):
        return any(has_key(v, key) for v in obj)
    return False


def role_of_label(label):
    if label == "preflight":
        return "preflight"
    if label.startswith("judge"):
        return "judge"
    if label.startswith("gen"):
        return "writer"
    if label.startswith("review"):
        return "reviewer"
    if label.startswith("check"):
        return "checker"
    return None


def seat_model_of_label(label):
    m = re.match(r"^(?:judge|review|check)\d+/([a-z]+):", label)
    return m.group(1) if m else None


def role_of_task(text):
    """A legacy agent's role, from the first words of its task. Only a legacy check, which has no labels, uses it."""
    head = text.lstrip()[:200]
    if head.startswith("You are one judge"):
        return "judge"
    if head.startswith("This is a configuration check"):
        return "preflight"
    return "writer"


def first_task(recs, frames):
    """The first user message an agent received, unwrapped if the runtime framed it as a computed task."""
    for rec in recs:
        if rec.get("type") != "user":
            continue
        texts, _, _ = message_parts(rec)
        for text in texts:
            kind, _, body = split_frame(text, frames)
            if kind == TASK:
                return unindent_strict(body)[1]
            if kind is None:
                return text
    return ""


def row_key(row):
    return "|".join(str(row.get(k)) for k in ("scenario", "gen", "session", "judge", "arm"))


def review_row_key(row):
    """A review run's row key, scenario|seat, as review-lib.mjs's reviewRowKey writes it."""
    return "|".join(str(row.get(k)) for k in ("scenario", "seat"))


def tool_names(tools):
    return [t.get("name") if isinstance(t, dict) else str(t) for t in (tools or [])]


def tool_definitions(tools, set_aside_answer_schema=False):
    """A hash of the tool definitions one record offered, descriptions and schemas included, since a description is
    text the model reads. The advisor is left out, because offering it is the advisor rule's failure. For an agent
    whose schema the build records, the answer schema is set aside, because it differs by scenario and by panel; the
    check pins it on its own."""
    kept = [t for t in (tools if isinstance(tools, list) else [tools] if tools else []) if not (isinstance(t, dict) and t.get("name") == "advisor")]
    if set_aside_answer_schema:
        kept = [without_answer_schema(t) for t in kept]
    return sha256(json.dumps(kept, sort_keys=True))


def without_answer_schema(tool):
    """A StructuredOutput definition with its input schema removed: from the definition itself, as a wire request
    records it, and from the definition a prompt snapshot nests under schema. Any other tool is returned as it is."""
    if not (isinstance(tool, dict) and tool.get("name") == "StructuredOutput"):
        return tool
    out = {k: v for k, v in tool.items() if k != "input_schema"}
    if isinstance(out.get("schema"), dict):
        out["schema"] = {k: v for k, v in out["schema"].items() if k != "input_schema"}
    return out


def answer_schemas(tools, where):
    """The input schema of each StructuredOutput definition one record offered. A wire request carries it on the
    definition and a prompt snapshot nests it under schema, so each definition must hold it in its record's own
    place: a definition without it gives None, and a schema found in the other place is returned too. Pooling records
    instead would let a snapshot's schema stand for a wire request that sent none."""
    found = []
    for t in (tools if isinstance(tools, list) else [tools] if tools else []):
        if not (isinstance(t, dict) and t.get("name") == "StructuredOutput"):
            continue
        nested = t.get("schema") if isinstance(t.get("schema"), dict) else {}
        own = t if where == "wire" else nested
        found.append(own.get("input_schema") if "input_schema" in own else None)
        other = nested if where == "wire" else t
        if "input_schema" in other:
            found.append(other["input_schema"])
    return found


def as_javascript_reads(x):
    """A JSON value as JavaScript reads it: a whole number is one number however it is spelled, so 1.0 is 1. A flag
    stays a flag, because JavaScript holds true apart from 1."""
    if isinstance(x, float) and not isinstance(x, bool) and x.is_integer():
        return int(x)
    if isinstance(x, list):
        return [as_javascript_reads(v) for v in x]
    if isinstance(x, dict):
        return {k: as_javascript_reads(v) for k, v in x.items()}
    return x


def note_definitions(rep, label, tools, where, descriptions, whole):
    """Record each description a review agent's record gives a tool: a wire request's definition, and a snapshot's
    together with the copy it nests under schema. Smoke-3 shows one description per tool across all of them. For a
    reviewer (whole), each entry must also be a whole definition, as every smoke-3 entry is: on the wire a name, a
    description and an input schema, and in a snapshot a name and a nested definition. A bare name offers the tool
    with no schema to pin and no description to compare."""
    place = "wire request" if where == "wire" else "snapshot"
    for t in (tools if isinstance(tools, list) else [tools] if tools else []):
        if not isinstance(t, dict):
            if whole:
                rep.fail("tools", "%s's %s offers a tool by name alone" % (label, place))
            continue
        name = t.get("name")
        if name == "advisor":
            continue  # the advisor rule's failure
        if whole and not ({"name", "description", "input_schema"} <= set(t) if where == "wire" else "name" in t and isinstance(t.get("schema"), dict)):
            rep.fail("tools", "%s's %s offers %s without its whole definition" % (label, place, shown_tool(name)))
        found = [t["description"]] if "description" in t else []
        if where == "snapshot" and isinstance(t.get("schema"), dict) and "description" in t["schema"]:
            found.append(t["schema"]["description"])
        for d in found:
            descriptions.setdefault(json.dumps(name), set()).add(json.dumps(d))


def same(a, b):
    """Equal as the JavaScript that reads a row or a schema holds them equal. Python's == holds 1 equal to True, and
    JavaScript does not, so a review run's votes and schemas are compared this way."""
    return json.dumps(as_javascript_reads(a), sort_keys=True) == json.dumps(as_javascript_reads(b), sort_keys=True)


def system_text(system):
    """A system prompt as one string: a string, a list of strings, or a list of API text blocks holding only a type
    and a text, which is every shape the two smoke runs recorded. Anything else is None, unreadable: a member the
    check skipped could carry text a peer never got, and the prompts would still compare equal."""
    if isinstance(system, str):
        return system
    if not isinstance(system, list):
        return None
    parts = []
    for b in system:
        if isinstance(b, str):
            parts.append(b)
        elif isinstance(b, dict) and set(b) == {"type", "text"} and b["type"] == "text" and isinstance(b["text"], str):
            parts.append(b["text"])
        else:
            return None
    return "\n".join(parts)


def result_text(content):
    """A tool result's content as one string. Text blocks are joined; any other block, or a text block whose text is
    not a string, makes the whole content its JSON, so it can never equal an expected acknowledgement by accident."""
    if isinstance(content, str):
        return content
    if isinstance(content, list) and all(isinstance(b, dict) and b.get("type") == "text" and isinstance(b.get("text"), str) for b in content):
        return "\n".join(b["text"] for b in content)
    return json.dumps(content)


def ident(value):
    """A tool call or result id: a non-empty string, as the runtime writes one, or None. An empty string, a number or
    anything else is no id, so it ties no result or recorded answer to a call; 7 and "7" never match."""
    return value if isinstance(value, str) and value else None


# A runtime-supplied string reaches a published report only when it has the shape of the plain name it should be.
# Anything else is shown as a digest, so a path, an address or a sentence planted in a model, label or type field
# never reaches evals/results/.
MODEL_NAME = re.compile(r"^claude-(opus|sonnet|haiku)(-\d+){1,3}(-\d{8})?$")
TOOL_NAME = re.compile(r"^[A-Za-z][A-Za-z0-9_]{0,59}$")
WORD = re.compile(r"^[A-Za-z][A-Za-z0-9_-]{0,47}$")
# The shapes eval-lib.mjs gives a label: preflight, gen<n>:<arm>:<scenario>, judge<n>/<model>:<session><gen>:<scenario>.
# A legacy check has no roster to hold labels against, so it shows a recorded label only when it has one of them. A
# legacy run is always an eval run, so a reviewer's shape is not among them, and a review check always has a roster.
HARNESS_LABEL = re.compile(r"^(preflight|gen\d{1,3}:[A-Za-z]{1,12}:[a-z][a-z0-9-]{0,63}"
                           r"|judge\d{1,3}/[a-z]{1,10}:[A-Za-z]{1,3}\d{1,3}:[a-z][a-z0-9-]{0,63})$")


def public_name(label, roster):
    """How a label the runtime recorded appears in a report: as itself when the roster holds it, or, with no roster,
    when it has the harness's own shape; otherwise only as a digest."""
    if not isinstance(label, str) or not label:
        return "an unlabelled agent"
    if roster is not None:
        return label if label in roster else "an agent off the roster (%s)" % digest(label)
    return label if HARNESS_LABEL.match(label) else "an unrecognised label (%s)" % digest(label)


def shown(value, pattern):
    if value is None:
        return "nothing recorded"
    if isinstance(value, str) and pattern.match(value) and "__" not in value:
        return value
    return "unrecognised (%s)" % digest(value if isinstance(value, str) else json.dumps(value))


def shown_model(value):
    return shown(value, MODEL_NAME)


def shown_tool(value):
    return shown(value, TOOL_NAME)


def shown_word(value):
    return shown(value, WORD)


def listed_names(att):
    """Every tool name a deferred listing offers, from every field that can carry one, and a count of the entries
    that hold no readable name. addedLines has held the same names as addedNames on every record read so far."""
    names, unreadable = [], 0
    for k in ("addedNames", "addedLines", "surfacedNames", "readdedNames", "names"):
        values = att.get(k) or []
        for n in values if isinstance(values, list) else [values]:
            if isinstance(n, str):
                names.append(n)
            else:
                unreadable += 1
    for k in ("surfacedDefinitions", "entries"):
        values = att.get(k) or []
        for d in values if isinstance(values, list) else [values]:
            if isinstance(d, dict) and isinstance(d.get("name"), str):
                names.append(d["name"])
            else:
                unreadable += 1
    return names, unreadable


class Report:
    def __init__(self):
        self.status = {key: PASS for key, _ in RULES}
        self.details = {key: [] for key, _ in RULES}
        # The agent being read, so each rule can count how many agents it failed on, uncapped.
        self.current = None
        self.agents = {key: set() for key, _ in RULES}

    def _note(self, rule, detail):
        if self.current is not None:
            if self.current in self.agents[rule] and detail in self.details[rule]:
                return
            self.agents[rule].add(self.current)
        if len(self.details[rule]) < 40 and detail not in self.details[rule]:
            self.details[rule].append(detail)

    def fail(self, rule, detail):
        self.status[rule] = FAIL
        self._note(rule, detail)

    def unrecorded(self, rule, detail):
        if self.status[rule] == PASS:
            self.status[rule] = UNRECORDED
        self._note(rule, detail)

    def not_checked(self, why):
        """A check that stops early has read nothing for the rules it never reached, so none of them may pass."""
        for key, _ in RULES:
            if self.status[key] == PASS:
                self.fail(key, "not checked, because " + why)

    def ok(self):
        return all(v == PASS for v in self.status.values())


def differs(rep, facts, provisional, rule, detail):
    """A format the policy has not yet confirmed on the launch CLI, such as a notification's shape. While the policy
    is provisional a difference is recorded for the maintainer's review; once the policy is final it fails."""
    seen = facts.setdefault("policyDifferences", {})
    seen[detail] = seen.get(detail, 0) + 1
    if not provisional:
        rep.fail(rule, detail)


# Attachment types the check never admits with content, whatever the policy says. The launching session's session
# context held the account's email in the 2026-12-04 smoke run, so an agent may carry one only when it is empty.
CONTENT_NEVER_ALLOWED = ("session_context",)
ATTACHMENT_SECTIONS = {"allowed", "neverAllowed", "keys", "mustBeEmpty"}

# What the check pins in code, whatever the policy file says. Each is a value that, emptied, widened or misspelled in
# the policy, would switch a rule off rather than fail it: the fifth review passed runs under a policy that renamed
# forbiddenText, misspelled instructions in neverAllowed, renamed the opus family, offered writers a tool, or required
# no notice field. A value whose slip fails closed, such as a frame header, stays the policy's to set.
ROLES = ("writer", "judge", "preflight")
# A review run (docs/internal/eval-blind-review-plan.md) has its own role, the reviewer, and no writers or judges. A
# reviewer runs as the judge's agent type and holds the judge's isolation class, so the policy's judge entries govern
# its agent type, its attachments and its offered tools. Every other rule keys on the role itself, so reviewers' system
# prompts, tool definitions and models are grouped apart from judges', and a reviewer's prompt is held to its own hash.
#
# The key check (plan section 3.7, decision D4) adds a second review role, the checker, held exactly as a reviewer is.
# This table is the one place the two differ: each role's label prefix, the build fields its prompts, answer schemas
# and expected row keys are recorded under, and the result list its rows go in. The two lists share scenario|seat keys,
# so each role's rows are reconciled with its own list and its own expected keys.
REVIEW_KIND = "review"
REVIEW_ROLES = {
    "reviewer": {"prefix": "review", "hashes": "reviewerPromptHashes", "schemas": "reviewSchemas", "keys": "expectedRowKeys", "list": "rows"},
    "checker": {"prefix": "check", "hashes": "checkerPromptHashes", "schemas": "checkSchemas", "keys": "expectedCheckKeys", "list": "checks"},
}
POLICY_CLASS = {"reviewer": "judge", "checker": "judge"}
RUN_ROLES = {None: ("writer", "judge", "preflight"), REVIEW_KIND: ("reviewer", "checker", "preflight")}
FAMILIES = ("haiku", "opus", "sonnet")
PINNED_NEVER_ALLOWED = ("advisor_tool", "instructions", "skill_listing")
PINNED_OFFERS = {"writer": [], "judge": ["StructuredOutput"], "preflight": ["StructuredOutput"]}
# The record types the agent scan reads, or reads for advisor fields only. A type outside them would be admitted
# unread, so the policy may list fewer, which fails closed, but never another.
KNOWN_RECORD_TYPES = ("api-request", "api-request-blob", "api-request-shape", "assistant", "attachment", "user")
POLICY_KEYS = {"scriptName", "launchSentence", "relayedRequests", "frames", "parent", "structuredReturn", "agentTypes",
               "modelFamilies", "recordTypes", "attachments", "offeredTools", "forbiddenText"}
# Documentation and the flag. Anything but an explicit false is provisional, so these may change or go.
OPTIONAL_POLICY_KEYS = {"about", "provisional", "provisionalNote"}


def _text(v):
    return isinstance(v, str) and v != ""


def _texts(v):
    """A list of distinct non-empty strings."""
    return isinstance(v, list) and all(_text(x) for x in v) and len(set(v)) == len(v)


def _exactly(obj, keys):
    return isinstance(obj, dict) and set(obj) == set(keys)


def policy_problems(launch, agents_def):
    """(rule, problem) pairs for a launch policy the check cannot trust: a section missing, misspelled or of the wrong
    type, or a pinned value changed. check_run reads nothing else while any is found, and fails every rule, because a
    malformed policy can turn any rule silent. Each problem names the rule whose part of the policy is wrong."""
    if not isinstance(launch, dict):
        return [("args-and-script", "the launch policy is not an object")]
    out = []
    missing = sorted(POLICY_KEYS - set(launch))
    unknown = len(set(launch) - POLICY_KEYS - OPTIONAL_POLICY_KEYS)
    if missing:
        out.append(("args-and-script", "the launch policy lacks %s" % ", ".join(missing)))
    if unknown:
        out.append(("args-and-script", "the launch policy holds %d keys the check does not read" % unknown))

    if not _text(launch.get("scriptName")) or not _text(launch.get("launchSentence")):
        out.append(("parent", "the launch policy names no script or launch sentence"))
    relays = launch.get("relayedRequests")
    if not (isinstance(relays, int) and not isinstance(relays, bool) and relays in (0, 1)):
        out.append(("launch-message", "the launch policy sets no relayed-request count of 0 or 1"))
    frames = launch.get("frames")
    if not _exactly(frames, ("relayPrefix", "taskPrefix", "relayHeader", "taskHeader")) or not all(_text(v) for v in frames.values()):
        out.append(("prompt", "the launch policy's frames are not exactly two prefixes and two headers"))

    parent = launch.get("parent")
    if not _exactly(parent, ("tools", "notificationPrefix", "notificationSuffix", "launchResultTaskId",
                             "notificationMustContain", "toolsReminder")):
        out.append(("parent", "the launch policy's parent section does not hold exactly its six keys"))
    else:
        if parent["tools"] != ["Workflow"]:
            out.append(("parent", "the launch policy lets the launching session call more than the Workflow tool"))
        opening = re.fullmatch(r"<([A-Za-z][A-Za-z0-9-]*)>", parent["notificationPrefix"]) if isinstance(parent["notificationPrefix"], str) else None
        if not opening or parent["notificationSuffix"] != "</%s>" % opening.group(1):
            out.append(("parent", "the launch policy's notification frame is not one opening tag and its closing tag"))
        try:
            groups = re.compile(parent["launchResultTaskId"]).groups if isinstance(parent["launchResultTaskId"], str) else 0
        except re.error:
            groups = 0
        if groups != 1:
            out.append(("parent", "the launch policy's task-id pattern does not capture exactly one id"))
        want = parent["notificationMustContain"]
        if not _texts(want) or not all(any(mark in w for w in want) for mark in ("{taskId}", "{callId}", "completed")):
            out.append(("parent", "the launch policy's notice does not require this run's task id, this call and a completed status"))
        reminder = parent["toolsReminder"]
        if not _exactly(reminder, ("prefix", "suffix", "separator")) or not all(_text(v) for v in reminder.values()):
            out.append(("parent", "the launch policy's tools reminder is not exactly a prefix, a suffix and a separator"))

    sr = launch.get("structuredReturn")
    if not _exactly(sr, ("successText",)) or not _text(sr["successText"]):
        out.append(("tools", "the launch policy sets no structured-return acknowledgement"))
    if launch.get("offeredTools") != PINNED_OFFERS:
        out.append(("tools", "the launch policy's offered tools are not the pinned ones: none for a writer, only StructuredOutput for a judge or the preflight"))

    types = launch.get("agentTypes")
    if not _exactly(types, ROLES) or not all(_text(v) for v in types.values()):
        out.append(("agent-type", "the launch policy does not name one agent type for each of %s" % ", ".join(ROLES)))
    else:
        for role in ROLES:
            entry = agents_def.get(types[role]) if isinstance(agents_def, dict) else None
            if not isinstance(entry, dict) or not _text(entry.get("prompt")):
                out.append(("system-prompt", "the agent definitions give %s no role sentence" % role))
    families = launch.get("modelFamilies")
    if not _exactly(families, FAMILIES) or any(families[f] != "claude-%s-" % f for f in FAMILIES):
        out.append(("models", "the launch policy's model families are not the pinned three"))
    record_types = launch.get("recordTypes")
    if not _texts(record_types) or not record_types or not set(record_types) <= set(KNOWN_RECORD_TYPES):
        out.append(("extra-messages", "the launch policy's record types are empty or name a type the check does not read"))
    forbidden = launch.get("forbiddenText")
    if not _texts(forbidden) or not forbidden:
        out.append(("attachments", "the launch policy names no forbidden text"))

    att = launch.get("attachments")
    if not _exactly(att, ATTACHMENT_SECTIONS):
        out.append(("attachments", "the policy's attachments section does not hold exactly %s" % ", ".join(sorted(ATTACHMENT_SECTIONS))))
        return out
    allowed, never, keys, mbe = att["allowed"], att["neverAllowed"], att["keys"], att["mustBeEmpty"]
    if not _exactly(allowed, ROLES) or not all(_texts(v) for v in allowed.values()):
        out.append(("attachments", "the policy's attachment allowlists are not exactly one list per role"))
        allowed = {}
    if not _texts(never) or not set(PINNED_NEVER_ALLOWED) <= set(never):
        out.append(("attachments", "the policy's never-allowed types do not include %s" % ", ".join(PINNED_NEVER_ALLOWED)))
        never = []
    admitted = {t for v in allowed.values() for t in v}
    if admitted & set(never):
        out.append(("attachments", "the policy allows a type it also never allows"))
    if not isinstance(keys, dict) or not all(_texts(v) for v in keys.values()) or not admitted <= set(keys):
        out.append(("attachments", "the policy's key sets are not a list of key names for every allowed type"))
        keys = {}
    if not isinstance(mbe, dict) or not all(_text(v) and v in keys.get(k, []) for k, v in mbe.items()):
        out.append(("attachments", "the policy's must-be-empty entries do not each name a field of their type"))
        mbe = {}
    for t in CONTENT_NEVER_ALLOWED:
        if t in admitted and t not in mbe:
            out.append(("attachments", "the policy allows %s without naming its field that must be empty" % t))
        elif t in admitted and set(keys.get(t, [])) != {"type", mbe[t]}:
            # A key beside the empty field would be admitted with whatever it holds.
            out.append(("attachments", "the policy lets %s carry a key beside its empty field" % t))
    return out


def tools_reminder(text, meta, shape, allowed):
    """True when a launching-session message is the runtime's reminder of the tools its agents used: marked as meta
    by the runtime, exactly the policy's prefix and suffix, and between them one or more distinct names, each a tool
    some role is offered. The 2026-12-04 smoke run's launching session got one, naming StructuredOutput."""
    if meta is not True or not isinstance(shape, dict):
        return False
    prefix, suffix, sep = shape.get("prefix"), shape.get("suffix"), shape.get("separator")
    if not all(isinstance(x, str) and x for x in (prefix, suffix, sep)):
        return False
    if len(text) <= len(prefix) + len(suffix) or not text.startswith(prefix) or not text.endswith(suffix):
        return False
    names = text[len(prefix):len(text) - len(suffix)].split(sep)
    return len(names) == len(set(names)) and all(n in allowed for n in names)


def tag_counts(text, name):
    """How many opening and closing tags of one element a notice holds, in any spacing an XML reader accepts:
    "<status >" opens a status element as surely as "<status>" does."""
    n = re.escape(name)
    return len(re.findall(r"<\s*%s(?:\s[^<>]*)?>" % n, text)), len(re.findall(r"<\s*/\s*%s\s*>" % n, text))


def check_parent(rep, path, launch, private, provisional, facts):
    """The launching session: the one place a run's own instructions come from. It must have received only the
    launch sentence, the one result of its one Workflow call, the run's completion notice and the runtime's tools
    reminders, carried only attachments of types some role may carry, with the keys the policy lists, and made
    exactly that one Workflow call, on the run script, with no args. Its session context holds the account's email,
    so no must-be-empty or rendered rule applies here; rendered text on an allowed type is not read."""
    if not path.exists():
        rep.fail("parent", "the launching session's transcript is missing")
        return
    parent = launch["parent"]
    never = set(launch["attachments"]["neverAllowed"])
    admitted = {t for v in launch["attachments"]["allowed"].values() for t in v}
    key_sets = launch["attachments"]["keys"]
    # Each text keeps its record's position, whether the record is marked meta, which only the runtime's own
    # reminders are, and whether that text is the record's whole content. Each result keeps its position too.
    texts, calls, results = [], [], []
    attachment_types = set()
    for i, rec in enumerate(load_jsonl(path)):
        if rec.get("type") == "__unreadable__":
            rep.fail("parent", "the launching session's transcript has an unreadable line")
        if rec.get("type") == "user":
            t, r, others = message_parts(rec)
            whole = len(t) == 1 and not r and not others
            texts.extend((i, x, rec.get("isMeta") is True, whole) for x in t)
            results.extend((i, x) for x in r)
            for o in others:
                rep.fail("parent", "the launching session received a %s block" % shown_word(o.get("type")))
        elif rec.get("type") == "assistant":
            for b in blocks(rec):
                if b.get("type") in ("tool_use", "server_tool_use"):
                    calls.append(b)
        elif rec.get("type") == "attachment":
            # The launching session's own context reaches no agent except through its one call, which is checked
            # below. Its session context holds the account's email, so it is allowed here. A type the policy never
            # allows, such as instruction files, fails: the first 2026-12-04 attempt carried them. So does a type no
            # role may carry, or a key its type's set lacks, since either could hold text nothing here reads.
            att = rec.get("attachment") if isinstance(rec.get("attachment"), dict) else {}
            atype = att.get("type")
            attachment_types.add(shown_word(atype))
            if not isinstance(atype, str):
                rep.fail("parent", "the launching session carried an attachment with no type")
            elif atype in never:
                rep.fail("parent", "the launching session carried %s" % atype)
            elif atype not in admitted:
                rep.fail("parent", "the launching session carried %s, which no role's allowlist holds" % shown_word(atype))
            else:
                extra_keys = sorted(set(att) - set(key_sets.get(atype, [])))
                if extra_keys:
                    rep.fail("parent", "the launching session's %s attachment carries %d keys its type does not list" % (atype, len(extra_keys)))
    facts["parentAttachmentTypes"] = sorted(attachment_types)
    if not texts or texts[0][1].strip() != launch["launchSentence"]:
        rep.fail("parent", "the launching session's first message is not the launch sentence (%s)" % digest(texts[0][1] if texts else ""))
    for c in calls:
        if c.get("name") not in parent["tools"]:
            rep.fail("parent", "the launching session called %s" % shown_tool(c.get("name")))
    workflow_calls = [c for c in calls if c.get("name") == "Workflow"]
    if len(workflow_calls) != 1:
        rep.fail("parent", "the launching session made %d Workflow calls, not 1" % len(workflow_calls))
    for c in workflow_calls:
        inp = c.get("input") if isinstance(c.get("input"), dict) else {}
        script_path = str(inp.get("scriptPath") or "")
        if re.split(r"[\\/]", script_path)[-1] != launch["scriptName"]:
            rep.fail("parent", "the Workflow call did not name %s as its scriptPath" % launch["scriptName"])
        for key in sorted(set(inp) - {"scriptPath", "args", "description", "title"}):
            rep.fail("parent", "the Workflow call passed %s" % shown_word(key))
        if inp.get("args") not in (None, {}):
            rep.fail("parent", "the Workflow call passed args")

    # The only tool result the session may receive is the one answering its one Workflow call. A result for any
    # other id is content from somewhere else, whatever it says.
    call_id = ident(workflow_calls[0].get("id")) if len(workflow_calls) == 1 else None
    answering = [(i, r) for i, r in results if call_id is not None and ident(r.get("tool_use_id")) == call_id]
    if len(results) != 1 or len(answering) != 1:
        rep.fail("parent", "the launching session received %d tool results, %d of them answering its Workflow call; it should receive exactly that one" % (len(results), len(answering)))
    task_id = None
    result_at = answering[0][0] if len(answering) == 1 else None
    if answering:
        if answering[0][1].get("is_error"):
            rep.fail("parent", "the Workflow call was refused")
        found = re.search(parent["launchResultTaskId"], result_text(answering[0][1].get("content")))
        task_id = found.group(1) if found else None
    if task_id is None:
        differs(rep, facts, provisional, "parent", "the Workflow call's result names no task id in the expected form")

    # Every later message must be this run's completion notice: the notification frame, closed, naming this run's
    # task id and this Workflow call, with a completed status, each field once. A bare opening tag is not enough.
    # The one exception is the runtime's reminder of tools used: a whole meta record of exactly the policy's shape,
    # after the Workflow call's result, since no agent can have used a tool before the run starts. How many arrived
    # is recorded, not bounded. Only the roles the policy defines offer tools a reminder may name.
    allowed_names = {n for role in launch["agentTypes"] for n in launch["offeredTools"].get(role, [])}
    notices, reminders = 0, 0
    for at, t, meta, whole in texts[1:]:
        if whole and result_at is not None and at > result_at and tools_reminder(t, meta, parent.get("toolsReminder"), allowed_names):
            reminders += 1
            continue
        if not t.lstrip().startswith(parent["notificationPrefix"]):
            rep.fail("parent", "the launching session received another message (%s)" % digest(t))
            private.setdefault("parentMessages", []).append(t)
            continue
        notices += 1
        if result_at is None or at < result_at:
            # A run cannot complete before the call that started it has answered.
            rep.fail("parent", "a completion notice arrived before the Workflow call's result")
        want = [s.replace("{taskId}", task_id or "").replace("{callId}", call_id or "") for s in parent["notificationMustContain"]]
        # Each required field appears once, and each element it names, and the frame itself, opens and closes once
        # in any spacing, so a second, conflicting status or task id cannot sit beside the expected one. Fields the
        # policy does not name are not read, and tag-shaped text inside a field is counted like a tag.
        names = {parent["notificationPrefix"][1:-1]} | {tag for w in want for tag in re.findall(r"<([A-Za-z][A-Za-z0-9-]*)>", w)}
        once = all(t.count(w) == 1 for w in want) and all(tag_counts(t, n) == (1, 1) for n in names)
        if not t.rstrip().endswith(parent["notificationSuffix"]) or not once:
            differs(rep, facts, provisional, "parent", "a notification is not this run's completion notice (%s)" % digest(t))
            private.setdefault("parentMessages", []).append(t)
    if notices != 1:
        differs(rep, facts, provisional, "parent", "the launching session received %d completion notices, not 1" % notices)
    facts["parentToolsReminders"] = reminders


def check_run(session_dir, build_dir=None, workflow_id=None, legacy=False, launch=None, agents_def=None, raw_path=None,
              policy_sha=None):
    """Check one run. Any error the check did not expect, such as a record shape that breaks a reader, still yields
    a report: every rule fails, and the detail names only the error's type, never its message, which can quote a
    path. A crash would otherwise leave no report at all, and the launcher would have nothing to read."""
    try:
        return _check_run(session_dir, build_dir, workflow_id, legacy, launch, agents_def, raw_path, policy_sha)
    except Exception as e:  # noqa: BLE001 - every unexpected error must become a failing report
        rep = Report()
        rep.fail("records", "the check stopped on an error it did not expect (%s)" % type(e).__name__)
        rep.not_checked("the check stopped on an error")
        private = {"agentIds": {}, "relayedTexts": {}, "extraTexts": [], "frameHeaders": {}}
        return rep, {"agents": [], "models": {}, "relayed": {}, "private": private, "policySha256": policy_sha,
                     "policyProvisional": True}


def _check_run(session_dir, build_dir, workflow_id, legacy, launch, agents_def, raw_path, policy_sha):
    session_dir = pathlib.Path(session_dir)
    if launch is None:
        launch = load_json(LAUNCH_FILE)
    if policy_sha is None:
        policy_sha = hashlib.sha256(lf_bytes(LAUNCH_FILE)).hexdigest()
    agents_def = agents_def or load_json(AGENTS_FILE)
    provisional = policy_provisional(launch) if isinstance(launch, dict) else True
    rep = Report()
    private = {"agentIds": {}, "relayedTexts": {}, "extraTexts": [], "frameHeaders": {}}
    facts = {"agents": [], "models": {}, "relayed": {}, "private": private, "policySha256": policy_sha,
             "policyProvisional": provisional}

    # The policy is checked whole before any record is read, in a legacy check too. A malformed policy can switch
    # any rule off, so nothing read under it could pass; every rule fails, and each problem names its own rule.
    problems = policy_problems(launch, agents_def)
    if problems:
        for rule, problem in problems:
            rep.fail(rule, problem)
        rep.not_checked("the launch policy is malformed")
        return rep, facts
    frames = launch["frames"]

    def missing(rule, detail):
        # A version-2 run must record everything this check reads, so silence fails it. A legacy run predates the
        # records, so silence there is reported as not recorded, which still fails the run but says why.
        if legacy:
            rep.unrecorded(rule, detail)
        else:
            rep.fail(rule, detail)

    def stop(detail):
        rep.fail("records", detail)
        rep.not_checked("the run's records could not be read")
        return rep, facts

    # Records
    records = sorted((session_dir / "workflows").glob("wf_*.json"))
    if workflow_id:
        chosen = [r for r in records if r.stem == workflow_id]
        if not chosen:
            return stop("no workflow record by that id")
        if len(records) != 1:
            rep.fail("records", "the session holds %d workflow records, not one" % len(records))
    else:
        if len(records) != 1:
            return stop("the session holds %d workflow records; name one with --workflow" % len(records))
        chosen = records
    record_path = chosen[0]
    try:
        record = load_json(record_path)
    except (json.JSONDecodeError, UnicodeDecodeError):
        return stop("the workflow record cannot be read")
    if not isinstance(record, dict):
        return stop("the workflow record is not an object")
    wf_dir = session_dir / "subagents" / "workflows" / record_path.stem
    if not (wf_dir / "journal.jsonl").exists():
        return stop("the workflow record has no journal")

    # Build
    build = None
    if build_dir and not legacy:
        build_path = pathlib.Path(build_dir) / "build.json"
        try:
            build = load_json(build_path) if build_path.exists() else {}
        except (json.JSONDecodeError, UnicodeDecodeError):
            build = {}
        if not isinstance(build, dict):
            build = {}
        facts["smoke"] = bool((build.get("build") or {}).get("smoke")) if isinstance(build.get("build"), dict) else False

    # Run kind. An eval build carries no kind, and is checked as before. A review build measures nothing, so the
    # launcher may start it under a provisional policy (decision D1 in docs/internal/eval-blind-review-plan.md). In
    # exchange it is judged as if the policy were final: every format difference a provisional policy would record
    # fails it instead. This is decided here, before the parent is read, because the parent rule reads it too.
    run_kind = None
    if build is not None and "kind" in build:
        if build.get("kind") == REVIEW_KIND:
            run_kind = REVIEW_KIND
            provisional = False
            facts["kind"] = REVIEW_KIND
            facts["judgedFinal"] = True
        else:
            rep.fail("args-and-script", "the build names a run kind this check does not know (%s)" % shown_word(json.dumps(build.get("kind"))))
    review = run_kind == REVIEW_KIND

    # Parent
    if legacy:
        rep.unrecorded("parent", "a legacy run was launched from a working session, so its parent is not checked")
    else:
        check_parent(rep, session_dir.parent / (session_dir.name + ".jsonl"), launch, private, provisional, facts)

    # Result
    result = record.get("result") if isinstance(record.get("result"), dict) else {}
    meta = result.get("meta") if isinstance(result.get("meta"), dict) else {}
    rows = result.get("rows") if isinstance(result.get("rows"), list) else []
    checks = result.get("checks") if isinstance(result.get("checks"), list) else []
    if meta.get("harnessVersion") != 2:
        rep.fail("result", "harness version %s, not 2" % shown_word(str(meta.get("harnessVersion"))))
    if meta.get("complete") is not True:
        problems = meta.get("problems")
        rep.fail("result", "the run did not report itself complete (%d problems)" % (len(problems) if isinstance(problems, list) else 0))
    # A run must report the kind its build names: a review script returns meta.kind "review", and an eval script none.
    if review and meta.get("kind") != REVIEW_KIND:
        rep.fail("result", "a review build's run does not report itself a review")
    elif not review and "kind" in meta:
        rep.fail("result", "the run reports a kind its build does not name")
    if review and build is not None:
        # The review report takes its input digests and build record from the raw rows, so they must be the ones the
        # build embedded in the script whose hash args-and-script checks. Otherwise an edited result could renumber a
        # scenario's facts and move a vote with every rule passing.
        if not same(meta.get("inputDigests"), build.get("inputDigests")):
            rep.fail("result", "the run's input digests are not the ones its build embedded")
        if not same(meta.get("build"), build.get("build")):
            rep.fail("result", "the run's build record is not the one its build embedded")
    prompt_hashes = meta.get("promptHashes") if isinstance(meta.get("promptHashes"), dict) else None
    if raw_path:
        # The raw file the launcher wrote must hold exactly the result the runtime recorded.
        facts["rawSha256"] = raw_sha256(raw_path)
        if (not same(load_json(raw_path), record.get("result"))) if review else load_json(raw_path) != record.get("result"):
            rep.fail("result", "the raw results file differs from the workflow record's result")
    if build is not None:
        want_rows = build.get("expectedRowKeys")
        got_rows = sorted((review_row_key if review else row_key)(r) for r in rows if isinstance(r, dict))
        if not isinstance(want_rows, list):
            rep.fail("result", "the build records no expected rows")
        elif got_rows != sorted(want_rows) or len(got_rows) != len(rows):
            rep.fail("result", "the run returned %d rows that are not the %d expected" % (len(rows), len(want_rows)))
        if review:
            # The checkers' rows, reconciled with their own list and their own expected keys (plan section 3.7).
            want_checks = build.get("expectedCheckKeys")
            if not isinstance(result.get("checks"), list):
                rep.fail("result", "the run returned no list of checks")
            elif not isinstance(want_checks, list):
                rep.fail("result", "the build records no expected checks")
            else:
                got_checks = sorted(review_row_key(r) for r in checks if isinstance(r, dict))
                if got_checks != sorted(want_checks) or len(got_checks) != len(checks):
                    rep.fail("result", "the run returned %d checks that are not the %d expected" % (len(checks), len(want_checks)))
    else:
        rep.unrecorded("result", "no build record, so the rows cannot be reconciled")

    # Journal
    started, results, result_counts = [], {}, {}
    journal = load_jsonl(wf_dir / "journal.jsonl")
    for rec in journal:
        if rec.get("type") == "__unreadable__":
            rep.fail("records", "the journal has an unreadable line")
        elif rec.get("type") == "started":
            if isinstance(rec.get("agentId"), str) and rec["agentId"]:
                started.append((rec.get("key"), rec["agentId"], rec.get("label")))
            else:
                rep.fail("roster", "the journal started an agent with no id")
    # One agent id is one transcript. Two starts under one id would let one transcript stand for two agents, so a
    # repeated id fails the run rather than being resolved to either label.
    id_counts = {}
    for _, agent_id, _ in started:
        id_counts[agent_id] = id_counts.get(agent_id, 0) + 1
    for n in sorted(n for n in id_counts.values() if n > 1):
        rep.fail("roster", "one agent id was started %d times" % n)
    # A result is matched to its agent by key and agent id together, so a result under a reused key cannot stand in
    # for an agent that never returned. Only the September runtime wrote results with no agent id, so only a legacy
    # check falls back to the key alone.
    agent_of_key = {}
    for key, agent_id, _ in started:
        agent_of_key.setdefault(key, agent_id)
    for rec in journal:
        if rec.get("type") != "result":
            continue
        agent_id = rec.get("agentId")
        if not rec.get("key"):
            rep.fail("roster", "the journal holds a result with no key")
            continue
        if agent_id is None:
            if not legacy:
                rep.fail("roster", "the journal holds a result that names no agent")
                continue
            agent_id = agent_of_key.get(rec["key"])
        k = (rec["key"], ident(agent_id))
        result_counts[k] = result_counts.get(k, 0) + 1
        results[k] = rec.get("result")
    for n in sorted(n for n in result_counts.values() if n > 1):
        rep.fail("roster", "one agent has %d results in the journal" % n)
    label_of = {agent_id: label for _, agent_id, label in started}
    key_of = {agent_id: key for key, agent_id, _ in started}
    started_ids = set(label_of)
    started_pairs = {(key, ident(agent_id)) for key, agent_id, _ in started}
    for (key, agent_id) in results:
        if agent_id not in started_ids:
            rep.fail("roster", "the journal holds a result for an agent it never started")
        elif (key, agent_id) not in started_pairs:
            # A second result under a fresh key would otherwise sit beside the one the check reconciles, unread.
            rep.fail("roster", "the journal holds a result under a key that never started its agent")
    # An agent anywhere else in the session ran outside the run, and nothing below would read it.
    elsewhere = [p for p in (session_dir / "subagents").rglob("agent-*.jsonl") if p.parent != wf_dir]
    if elsewhere:
        if legacy:
            facts["agentsOutsideTheRun"] = len(elsewhere)
        else:
            rep.fail("roster", "%d agent transcripts sit outside the workflow" % len(elsewhere))

    # Roster
    roster = None
    if build is not None:
        try:
            roster = {e["label"]: e for e in load_json(pathlib.Path(build_dir) / "roster.json")}
        except (OSError, ValueError, TypeError, KeyError):
            rep.fail("roster", "the build's roster cannot be read")
            roster = {}
        seen = {}
        for key, agent_id, label in started:
            seen[label] = seen.get(label, 0) + 1
            if label not in roster:
                # A label off the roster is runtime-supplied text, so the public report shows only its digest.
                rep.fail("roster", "an agent ran that the roster does not hold (%s)" % digest(str(label)))
            if results.get((key, agent_id)) is None:
                rep.fail("roster", "%s did not return" % (label if label in roster else "an agent off the roster"))
        for label in roster:
            if label not in seen:
                rep.fail("roster", "%s never ran" % label)
            elif seen[label] > 1:
                rep.fail("roster", "%s ran %d times" % (label, seen[label]))
    else:
        rep.unrecorded("roster", "no roster for this run")
    # An agent the journal started must have left a transcript, or every per-agent rule would pass it unread.
    for _, agent_id, label in started:
        if not (wf_dir / ("agent-" + agent_id + ".jsonl")).exists():
            rep.fail("roster", "%s started but left no transcript" % public_name(label, roster))

    # Args, script and policy
    if record.get("args") not in (None, {}):
        rep.fail("args-and-script", "the run had args")
    if build is not None:
        if sha256(record.get("script") or "") != build.get("scriptSha256"):
            rep.fail("args-and-script", "the recorded script differs from the built script")
        if build.get("policySha256") != policy_sha:
            rep.fail("args-and-script", "the run was built under a different launch policy than this check reads")
    else:
        rep.unrecorded("args-and-script", "no build record for this run")

    if prompt_hashes is None:
        missing("prompt", "the run reports no prompt hashes")
    expected_prompts = None
    if build is not None:
        want_keys = ("preflightPromptSha256",) + tuple(r["hashes"] for r in REVIEW_ROLES.values()) if review else \
            ("preflightPromptSha256", "writerPromptHashes", "judgeHeadHashes", "judgeArtifactMark")
        if all(k in build for k in want_keys):
            expected_prompts = build
        else:
            rep.fail("prompt", "the build records no expected prompts")

    family = launch["modelFamilies"]
    allowed = launch["attachments"]["allowed"]
    never = set(launch["attachments"]["neverAllowed"])
    key_sets = launch["attachments"]["keys"]
    # An attachment type the policy admits only when one field is exactly empty: session_context, which every agent
    # in the 2026-12-04 smoke run carried with an empty context. Any content in it, an email included, fails.
    must_be_empty = launch["attachments"]["mustBeEmpty"]
    # How many times each agent is relayed the launch sentence: none for a headless launch, once for the interactive
    # launch the October run had. The policy check above has already held it to 0 or 1.
    want_relays = launch["relayedRequests"]
    relay_count_ok = True
    record_types = set(launch["recordTypes"])
    offered_ok = launch["offeredTools"]
    forbidden = launch["forbiddenText"]
    success_text = launch["structuredReturn"]["successText"]
    by_role_models = {}
    prompt_groups = {}
    tool_groups = {}
    read_labels = []
    record_ids = {}
    # In a review run, each response id and each call id belongs to one transcript, as smoke-3's eleven responses and
    # seven calls do. A copied answer keeps the other seat's unless the copier renames it.
    response_owners, call_owners = {}, {}
    checked = 0

    for agent_path in sorted(wf_dir.glob("agent-*.jsonl")):
        agent_id = agent_path.stem[len("agent-"):]
        if not legacy and agent_id not in started_ids:
            rep.fail("roster", "a transcript sits in the workflow that the journal never started")
            continue
        meta_path = agent_path.with_name(agent_path.stem + ".meta.json")
        try:
            agent_meta = load_json(meta_path) if meta_path.exists() else {}
        except (ValueError, UnicodeDecodeError):
            agent_meta = {}
        if not isinstance(agent_meta, dict):
            agent_meta = {}
        recs = load_jsonl(agent_path)
        real_label = label_of.get(agent_id) or agent_meta.get("description")
        inferred = False
        if not real_label and legacy:
            # The September runtime recorded no labels. A legacy check names the agent by its id and infers its
            # role from the first words of its task, so the per-agent rules still read every transcript.
            real_label, inferred = "unlabelled-" + agent_id, True
        if not isinstance(real_label, str) or not real_label:
            rep.fail("roster", "an agent has no label")
            continue
        # The name every detail uses: the label when the roster holds it, otherwise only a digest of it, because a
        # label off the roster is runtime-supplied text. A legacy check has no roster, so it shows a label of the
        # harness's own shape, and names an unlabelled agent by a digest of its id, never by the id itself.
        label = "an unlabelled agent (%s)" % digest(agent_id) if inferred else public_name(real_label, roster)
        entry = roster.get(real_label) if roster else None
        role = entry.get("role") if entry else (role_of_task(first_task(recs, frames)) if inferred else role_of_label(real_label))
        # The policy entry the role is held to: its own, or the judge's for a reviewer. A role this kind of run does
        # not have, a reviewer in an eval run or a writer in a review run, is no role at all.
        cls = POLICY_CLASS.get(role, role)
        if role not in RUN_ROLES[run_kind] or cls not in launch["agentTypes"]:
            rep.fail("roster", "%s has no recognisable role" % label)
            continue
        if inferred:
            requested = agent_meta.get("model") if role == "judge" else None
            facts["inferredRoles"] = facts.get("inferredRoles", 0) + 1
        else:
            requested = entry.get("model") if entry else (seat_model_of_label(real_label) if role in ("judge",) + tuple(REVIEW_ROLES) else None)
        checked += 1
        read_labels.append(real_label)
        rep.current = label
        facts["agents"].append({"label": label if not inferred else "unlabelled", "role": role})
        private["agentIds"][real_label] = agent_id

        # Agent type and requested model
        want_type = launch["agentTypes"][cls]
        if agent_meta.get("agentType") != want_type:
            rep.fail("agent-type", "%s ran as %s, not %s" % (label, shown_word(agent_meta.get("agentType")), want_type))
        if agent_meta.get("model") is None:
            missing("agent-type", "%s records no requested model" % label)
        elif requested and agent_meta.get("model") != requested:
            rep.fail("agent-type", "%s requested %s, roster says %s" % (label, shown_word(agent_meta.get("model")), shown_word(requested)))

        relays, tasks, extras = [], [], []
        system_prompts = []
        offered, wire_offers = set(), []
        tool_defs, wire_defs = set(), set()
        # A reviewer's or a checker's answer schema differs by scenario, and a judge's by scenario and by panel, so it is
        # set aside from the group comparison and pinned to the one its build recorded instead. Every other agent's tool
        # definitions are compared whole. So are a judge's when the build is older than its recorded schemas, or there is
        # no build: that reading is stricter, so a build that lost the record passes nothing it would not have.
        pin_schema = role in REVIEW_ROLES if review else role == "judge" and build is not None and "judgeSchemas" in build
        schemas_offered = []
        calls, tool_results = [], []
        call_index, call_input, answer_models = {}, {}, {}
        last_text, last_text_model = None, None
        structured = []
        delta_uuids, announcements = set(), []
        response_models = set()
        foreign, unnamed = 0, 0
        descriptions = {}
        task_at, first_response, first_wire = None, None, None
        if review and agent_meta.get("description") != label_of.get(agent_id):
            # The journal names the agent and the transcript's own description must agree, or one seat's records could
            # stand under another seat's label. All eleven of smoke-3's agents agree.
            rep.fail("roster", "%s's transcript is described as another agent" % label)
        for i, rec in enumerate(recs):
            rtype = rec.get("type")
            if rtype == "__unreadable__":
                rep.fail("extra-messages", "%s has an unreadable transcript line" % label)
                continue
            if review:
                # The runtime stamps every record with its agent's id, as all of smoke-3's records are, so a record
                # copied from another transcript still names that agent. A record's own id appears once in the run.
                if rec.get("agentId") != agent_id:
                    foreign += 1
                if isinstance(rec.get("uuid"), str) and rec["uuid"]:
                    record_ids[rec["uuid"]] = record_ids.get(rec["uuid"], 0) + 1
                elif not str(rtype).startswith("api-request"):
                    # Every smoke-3 record but a wire request's carries an id, so a record without one was not written
                    # by the runtime as it stands.
                    unnamed += 1
                if rtype in ("user", "assistant") and message_of(rec).get("role") != rtype:
                    # Records are read by their type, so an assistant record whose message is the user's would carry a
                    # message the agent received past every rule that reads messages (Codex R4). Every record of
                    # smoke-2's and smoke-3's 22 transcripts has a message role equal to its type.
                    rep.fail("extra-messages", "%s has a record of type %s whose message has the role %s" % (label, rtype, shown_word(message_of(rec).get("role"))))
                if "message" in rec and rtype not in ("user", "assistant", "api-request-blob"):
                    # A message on a record that no rule reads as one would carry text past every rule that reads
                    # messages (Codex R5). No attachment, wire request or wire shape of smoke-2's and smoke-3's 22
                    # transcripts carries one. A blob's message is the wire request's environment section, and its
                    # text is not read (docs/internal/eval-blind-review-plan.md section 10, round 5).
                    rep.fail("extra-messages", "%s has a record of type %s that carries a message" % (label, shown_word(rtype)))
                if str(rtype).startswith("api-request") and first_wire is None:
                    first_wire = i
            if rtype not in record_types:
                rep.fail("extra-messages", "%s has a record of type %s" % (label, shown_word(rtype)))
            if has_key(rec, "advisorModel"):
                rep.fail("advisor", "%s carries an advisorModel field" % label)
            for b in blocks(rec):
                if "advisor" in str(b.get("type", "")) or b.get("name") == "advisor":
                    rep.fail("advisor", "%s has an advisor %s" % (label, shown_word(b.get("type"))))
                    if b.get("type") == "server_tool_use":
                        facts["advisorCalls"] = facts.get("advisorCalls", 0) + 1
                        facts.setdefault("advisorCallers", {})[label] = facts.get("advisorCallers", {}).get(label, 0) + 1
            if rtype == "user":
                texts, results_here, others = message_parts(rec)
                for o in others:
                    rep.fail("extra-messages", "%s received a %s block" % (label, shown_word(o.get("type"))))
                for r in results_here:
                    if ident(r.get("tool_use_id")) is None:
                        rep.fail("tools", "%s received a tool result that answers no call" % label)
                    elif review and ident(r.get("tool_use_id")) not in call_index:
                        # A result is tied to its call by id, so one recorded before its call, even before the task,
                        # would still count (Codex R5). Every tool result of smoke-2's and smoke-3's 22 transcripts
                        # comes after its call.
                        rep.fail("tools", "%s received a tool result before the call it answers" % label)
                    tool_results.append((ident(r.get("tool_use_id")), bool(r.get("is_error")), r.get("content")))
                for text in texts:
                    kind, head, body = split_frame(text, frames)
                    if kind not in (RELAY, TASK):
                        extras.append(text)
                        continue
                    rule = "launch-message" if kind == RELAY else "prompt"
                    headers = private["frameHeaders"].setdefault(kind, {})
                    headers[head] = headers.get(head, 0) + 1
                    want_head = frames["relayHeader" if kind == RELAY else "taskHeader"]
                    if head != want_head:
                        facts.setdefault("frameHeadersDiffering", {})[kind] = facts.get("frameHeadersDiffering", {}).get(kind, 0) + 1
                        if not provisional:
                            rep.fail(rule, "%s's %s frame has a different header (%s)" % (label, kind, digest(head)))
                    ok, inner = unindent_strict(body)
                    if not ok:
                        rep.fail(rule, "%s's %s frame has a line not indented by the runtime" % (label, kind))
                    (relays if kind == RELAY else tasks).append(inner)
                    if kind == TASK and task_at is None:
                        task_at = i
            elif rtype == "attachment":
                att = rec.get("attachment")
                if not isinstance(att, dict) or not isinstance(att.get("type"), str):
                    rep.fail("attachments", "%s has an attachment with no type" % label)
                    att = att if isinstance(att, dict) else {}
                atype = att.get("type")
                if isinstance(atype, str):
                    if atype in never:
                        rep.fail("attachments", "%s carries %s" % (label, atype))
                    elif atype not in allowed.get(cls, []):
                        rep.fail("attachments", "%s carries %s, which is not on the %s allowlist" % (label, shown_word(atype), cls))
                    elif atype not in key_sets:
                        rep.fail("attachments", "the policy lists no keys for %s" % atype)
                    else:
                        extra_keys = sorted(set(att) - set(key_sets[atype]))
                        if extra_keys:
                            rep.fail("attachments", "%s's %s attachment carries keys %s" % (label, atype, ", ".join(shown_word(k) for k in extra_keys)))
                        # Empty means the named field is an empty mapping and the record renders no text: rendered is
                        # absent, null, an empty list or an empty string. Both smoke runs rendered every session
                        # context null, while date, environment and model rendered text.
                        empty_field = must_be_empty.get(atype)
                        rendered = rec.get("rendered")
                        no_text = rendered is None or (isinstance(rendered, (list, str)) and len(rendered) == 0)
                        if empty_field is not None and not (isinstance(att.get(empty_field), dict) and att.get(empty_field) == {} and no_text):
                            rep.fail("attachments", "%s's %s attachment is not empty" % (label, atype))
                if atype == "prompt_snapshot":
                    snapshot_text = system_text(att.get("systemPrompt"))
                    if snapshot_text is None:
                        rep.fail("system-prompt", "%s has a snapshot whose system prompt cannot be read" % label)
                    else:
                        system_prompts.append(("snapshot", snapshot_text))
                    if "tools" in att:
                        offered.update(tool_names(att.get("tools")))
                        tool_defs.add(tool_definitions(att.get("tools"), pin_schema))
                        if pin_schema:
                            schemas_offered.extend(answer_schemas(att.get("tools"), "snapshot"))
                        if review:
                            note_definitions(rep, label, att.get("tools"), "snapshot", descriptions, pin_schema)
                if atype in ("deferred_tools_delta", "deferred_tools_record"):
                    # A deferred listing offers tools by name from several fields; any name outside the role's
                    # offer is a tool the agent could have loaded. The names go to the local report only.
                    names, unreadable = listed_names(att)
                    if unreadable:
                        rep.fail("attachments", "%s has a deferred listing entry with no readable name" % label)
                    off = sorted({n for n in names if n not in offered_ok.get(cls, [])})
                    if off:
                        rep.fail("attachments", "%s was offered %d tools through a deferred listing" % (label, len(off)))
                        private.setdefault("deferredOffers", {})[real_label] = off
                    if atype == "deferred_tools_delta" and isinstance(rec.get("uuid"), str):
                        delta_uuids.add(rec["uuid"])
                    if atype == "deferred_tools_record":
                        values = att.get("nameOnlyAnnouncements") or []
                        announcements.extend(values if isinstance(values, list) else [values])
                if atype == "structured_output":
                    structured.append((i, att))
                blob = json.dumps(att) + json.dumps(rec.get("rendered"))
                for word in forbidden:
                    if word in blob:
                        rep.fail("attachments", "%s has %r in its %s attachment" % (label, word, shown_word(atype)))
            elif rtype == "api-request-shape":
                shape = rec.get("shape")
                if not isinstance(shape, dict):
                    rep.fail("system-prompt", "%s has a wire request with no readable shape" % label)
                    continue
                # A wire request with no tools key offered none, which is how a request with no tools is sent.
                wire_offers.append(set(tool_names(shape.get("tools"))))
                offered.update(wire_offers[-1])
                tool_defs.add(tool_definitions(shape.get("tools"), pin_schema))
                if review:
                    wire_defs.add(tool_definitions(shape.get("tools")))
                    note_definitions(rep, label, shape.get("tools"), "wire", descriptions, pin_schema)
                if pin_schema:
                    schemas_offered.extend(answer_schemas(shape.get("tools"), "wire"))
                wire_text = system_text(shape.get("system"))
                if wire_text is None and shape.get("system") not in (None, "", []):
                    rep.fail("system-prompt", "%s has a wire request whose system prompt cannot be read" % label)
                elif not (wire_text or "").strip():
                    rep.fail("system-prompt", "%s has a wire request with no system prompt" % label)
                else:
                    system_prompts.append(("wire", wire_text))
            elif rtype == "assistant":
                if first_response is None:
                    first_response = i
                model = message_of(rec).get("model")
                if model is not None and model != "<synthetic>":
                    response_models.add(model if isinstance(model, str) else json.dumps(model, sort_keys=True))
                if review and ident(message_of(rec).get("id")) is not None:
                    response_owners.setdefault(ident(message_of(rec).get("id")), set()).add(agent_id)
                for b in blocks(rec):
                    # An advisor call is the advisor rule's failure, so it is kept out of the tools rule.
                    if b.get("type") in ("tool_use", "server_tool_use") and b.get("name") != "advisor":
                        cid = ident(b.get("id"))
                        if review and cid is not None:
                            call_owners.setdefault(cid, set()).add(agent_id)
                        if cid is None:
                            # With no id, no result or recorded answer can be tied to the call.
                            rep.fail("tools", "%s made a tool call with no id" % label)
                        calls.append((cid, b.get("name")))
                        call_index[cid] = i
                        call_input[cid] = b.get("input")
                        answer_models[cid] = model
                    elif b.get("type") == "text" and isinstance(b.get("text"), str) and b["text"].strip():
                        last_text, last_text_model = b["text"], model

        for a in announcements:
            # A deferred record names earlier announcements by their record ids. Each must be a listing this
            # transcript holds, which the scan above has read; one it does not hold is an offer nothing checked.
            if not isinstance(a, str) or a not in delta_uuids:
                rep.fail("attachments", "%s's deferred record points at an announcement its transcript does not hold" % label)

        if legacy and not tasks and not relays and extras:
            # Before the runtime framed its messages, the task arrived as a plain user message and nothing was
            # relayed. The first plain message is the task, and the launch message is not recorded either way.
            tasks, extras = [extras[0]], extras[1:]
            facts["unframed"] = facts.get("unframed", 0) + 1
            missing("launch-message", "%s's messages are unframed, so no relayed request can be told apart" % label)
        # Launch message
        elif relay_count_ok and len(relays) != want_relays:
            rep.fail("launch-message", "%s has %d relayed requests, not %d" % (label, len(relays), want_relays))
        for r in relays:
            d = digest(r.strip())
            facts["relayed"][d] = facts["relayed"].get(d, 0) + 1
            private["relayedTexts"][r.strip()] = private["relayedTexts"].get(r.strip(), 0) + 1
            if r.strip() != launch["launchSentence"]:
                rep.fail("launch-message", "%s was relayed a different request (%s)" % (label, d))

        # Prompt
        if review and task_at is not None and first_response is not None and first_response < task_at:
            # The task hash says what the agent was given, not when. A task recorded after the agent's first response
            # was not what that response answered (Codex R4). In every smoke-2 and smoke-3 transcript the task comes
            # first.
            rep.fail("prompt", "%s responded before it received its task" % label)
        if review and task_at is not None and first_wire is not None and first_wire < task_at:
            # A wire request recorded before the task did not carry it (Codex R5). In every smoke-2 and smoke-3
            # transcript the task is the first record, before every wire request.
            rep.fail("prompt", "%s sent a request to the model before it received its task" % label)
        if len(tasks) != 1:
            rep.fail("prompt", "%s has %d computed tasks, not 1" % (label, len(tasks)))
        else:
            task = tasks[0]
            if prompt_hashes is not None:
                want = prompt_hashes.get(real_label)
                if want is None:
                    rep.fail("prompt", "the run reports no prompt hash for %s" % label)
                elif sha256(task) != want:
                    rep.fail("prompt", "%s received a prompt that differs from the one the run reports" % label)
            if expected_prompts is not None and entry is not None:
                if role == "writer":
                    want = expected_prompts["writerPromptHashes"].get(real_label)
                    if want is None or sha256(task) != want:
                        rep.fail("prompt", "%s received a prompt that differs from the one the build computed" % label)
                elif role == "preflight":
                    if sha256(task) != expected_prompts["preflightPromptSha256"]:
                        rep.fail("prompt", "%s received a prompt that differs from the one the build computed" % label)
                elif role in REVIEW_ROLES:
                    # A reviewer's or a checker's whole prompt is fixed at build time, so the whole of it is held to
                    # the hash the build recorded for its role.
                    want = expected_prompts[REVIEW_ROLES[role]["hashes"]].get(real_label)
                    if want is None or sha256(task) != want:
                        rep.fail("prompt", "%s received a prompt that differs from the one the build computed" % label)
                else:
                    cut = task.find(expected_prompts["judgeArtifactMark"])
                    want = expected_prompts["judgeHeadHashes"].get(entry.get("scenario"))
                    if cut < 0 or want is None or sha256(task[:cut]) != want:
                        rep.fail("prompt", "%s received a rubric and scenario that differ from the ones the build computed" % label)

        # Extra messages
        for e in extras:
            rep.fail("extra-messages", "%s received a message (%s)" % (label, digest(e)))
            private["extraTexts"].append([label, e])

        # System prompt: every snapshot and every recorded wire request, not only the last.
        sentence = agents_def[want_type]["prompt"]
        if not system_prompts:
            missing("system-prompt", "%s has no recorded system prompt" % label)
        for source, text in system_prompts:
            if sentence not in text:
                rep.fail("system-prompt", "%s's %s system prompt lacks its role sentence" % (label, source))
            for word in forbidden:
                if word in text:
                    rep.fail("system-prompt", "%s's %s system prompt holds %r" % (label, source, word))
        if system_prompts:
            # The distinct prompts an agent saw, in a fixed order, so a request recorded twice changes nothing.
            signature = sha256(json.dumps(sorted({(s, sha256(t)) for s, t in system_prompts})))
            prompt_groups.setdefault((role, requested), {}).setdefault(signature, []).append(label)

        # Tools: what the agent was offered, and what it called.
        if "advisor" in offered:
            rep.fail("advisor", "%s was offered the advisor" % label)
        offered.discard("advisor")
        if not wire_offers:
            missing("tools", "%s recorded no wire request, so the tools it was offered are unknown" % label)
        for wire in wire_offers:
            for name in offered_ok.get(cls, []):
                if name not in wire:
                    rep.fail("tools", "%s was not offered %s" % (label, name))
        for name in sorted((n for n in offered if n not in offered_ok.get(cls, [])), key=str):
            rep.fail("tools", "%s was offered %s" % (label, shown_tool(name)))
        if tool_defs:
            tool_groups.setdefault(role, {}).setdefault(sha256(json.dumps(sorted(tool_defs))), []).append(label)
        if pin_schema and entry is not None:
            # Every answer schema the agent was offered, in a snapshot or on the wire, is the one the build computed for
            # it: for a reviewer or a checker, its scenario's for its role, and for a judge, the one under its own label.
            # A wire request that offered the return records its schema, so none is a gap. An agent off the roster has
            # nothing to pin to, and has already failed the roster rule.
            schema_key, schema_of = (REVIEW_ROLES[role]["schemas"], entry.get("scenario")) if review else ("judgeSchemas", real_label)
            schemas = build.get(schema_key) if build is not None and isinstance(build.get(schema_key), dict) else {}
            want_schema = schemas.get(schema_of)
            if not isinstance(want_schema, dict):
                rep.fail("tools", "the build records no answer schema for %s" % label)
            elif not schemas_offered:
                missing("tools", "%s's records show no answer schema" % label)
            elif any(s is None for s in schemas_offered):
                rep.fail("tools", "%s was offered the answer tool in a record that holds no schema for it" % label)
            elif any(not same(s, want_schema) for s in schemas_offered):
                rep.fail("tools", "%s was offered an answer schema other than its %s's" % (label, "scenario" if review else "panel"))
        if review and len(wire_defs) > 1:
            # The group comparison reads each agent's definitions as a set, which loses their order. In a review run
            # every wire request of one agent must offer the same definitions, so no request before an answer differs.
            rep.fail("tools", "%s's wire requests offered %d different sets of tool definitions" % (label, len(wire_defs)))
        call_ids = {cid for cid, _ in calls}
        for rid, _, _ in tool_results:
            if rid not in call_ids:
                rep.fail("tools", "%s received a tool result for a call it never made" % label)
        accepted = None
        if role == "writer":
            if calls:
                rep.fail("tools", "writer %s called %s" % (label, ", ".join(sorted({shown_tool(n) for _, n in calls}))))
            if tool_results:
                rep.fail("tools", "writer %s received %d tool results" % (label, len(tool_results)))
        else:
            others = sorted({shown_tool(n) for _, n in calls if n != "StructuredOutput"})
            if others:
                rep.fail("tools", "%s called %s" % (label, ", ".join(others)))
            so_ids = [cid for cid, n in calls if n == "StructuredOutput"]
            outcome = {}
            for rid, is_error, _ in tool_results:
                outcome.setdefault(rid, []).append(is_error)
            if not so_ids:
                rep.fail("tools", "%s never returned a structured answer" % label)
            else:
                for cid in so_ids:
                    if len(outcome.get(cid, [])) != 1:
                        rep.fail("tools", "%s's structured return got %d results, not 1" % (label, len(outcome.get(cid, []))))
                ok_ids = [cid for cid in so_ids if outcome.get(cid) == [False]]
                if len(ok_ids) != 1:
                    rep.fail("tools", "%s made %d accepted structured returns, not 1" % (label, len(ok_ids)))
                elif ok_ids[0] != so_ids[-1]:
                    rep.fail("tools", "%s called the structured return again after it was accepted" % label)
                else:
                    accepted = ok_ids[0]
            if accepted is not None:
                # The runtime records the accepted answer once, as a structured_output attachment written after the
                # call, naming it, and holding exactly its input. That record is what ties the answer to the call.
                if not structured:
                    missing("tools", "%s has no recorded structured answer" % label)
                elif len(structured) > 1:
                    rep.fail("tools", "%s has %d recorded structured answers, not 1" % (label, len(structured)))
                else:
                    at, att = structured[0]
                    if ident(att.get("toolUseID")) != accepted or at < call_index[accepted]:
                        rep.fail("tools", "%s's recorded structured answer is not the record of its accepted call" % label)
                    elif (not same(att.get("data"), call_input.get(accepted))) if review else att.get("data") != call_input.get(accepted):
                        rep.fail("tools", "%s's recorded structured answer differs from the call it records" % label)
                acks = [result_text(c) for rid, _, c in tool_results if rid == accepted]
                if acks and acks[0] != success_text:
                    differs(rep, facts, provisional, "tools", "an accepted structured return was acknowledged with other text (%s)" % digest(acks[0]))
            elif structured:
                rep.fail("tools", "%s has a recorded structured answer and no accepted call" % label)

        # The journal's return for this agent must be the answer its transcript shows: a writer's last text, or the
        # input of a judge's accepted structured return. Otherwise the transcript read here is not what the run used.
        returned_key = (key_of.get(agent_id), agent_id)
        if returned_key in results:
            if role == "writer":
                answer, shown_answer = last_text, last_text is not None
            else:
                answer, shown_answer = call_input.get(accepted), accepted is not None
            if role == "writer" and not shown_answer:
                rep.fail("roster", "%s returned an answer and its transcript shows none" % label)
            elif shown_answer and (not same(results[returned_key], answer) if review else results[returned_key] != answer):
                # A review run compares as JSON, so a return of 1 where the transcript shows true is another answer.
                rep.fail("roster", "%s returned an answer its transcript does not show" % label)
        if foreign:
            rep.fail("roster", "%s's transcript holds %d records that do not name it as their agent" % (label, foreign))
        if unnamed:
            rep.fail("roster", "%s's transcript holds %d records with no record id" % (label, unnamed))
        if review and any(len(v) > 1 for v in descriptions.values()):
            # The group comparison reads definitions as a set across records, so a wire request and a snapshot that
            # describe one tool two ways would compare alike across reviewers. Smoke-3 shows one description per tool.
            rep.fail("tools", "%s was offered a tool under more than one description" % label)

        # Models
        if not response_models:
            missing("models", "%s recorded no response model" % label)
        group = role if role not in ("judge",) + tuple(REVIEW_ROLES) else role + "-" + (shown_word(requested) if requested else "?")
        if role == "writer":
            want_family = family["sonnet"]
        elif role == "preflight":
            want_family = family["haiku"]
        elif requested is None:
            # No requested model: the agent-type rule has already failed it, or a legacy run never recorded one.
            want_family = None
        else:
            # A requested model with no family would skip the family comparison, so it fails instead.
            want_family = family.get(requested) if isinstance(requested, str) else None
            if want_family is None:
                rep.fail("models", "%s was requested on %s, which has no model family" % (label, shown_word(requested)))
        for m in response_models:
            by_role_models.setdefault(group, {}).setdefault(m, []).append(label)
            if not MODEL_NAME.match(m):
                rep.fail("models", "%s ran on %s" % (label, shown_model(m)))
            elif want_family and not m.startswith(want_family):
                rep.fail("models", "%s ran on %s, outside %s" % (label, m, want_family))
        # The response that carries the answer must name its model, so no answer comes from an unnamed one.
        answer_model = answer_models.get(accepted) if role != "writer" else last_text_model
        if role != "writer" and accepted is None:
            pass  # the tools rule has already failed this agent
        elif not answer_model or answer_model == "<synthetic>":
            missing("models", "%s's answer names no model" % label)

    rep.current = None
    if roster is not None and sorted(read_labels) != sorted(roster):
        rep.fail("roster", "the transcripts read are not the roster: %d read, %d rostered" % (len(read_labels), len(roster)))
    repeated = sum(1 for n in record_ids.values() if n > 1)
    if repeated:
        rep.fail("roster", "%d record ids appear in more than one place across the transcripts" % repeated)
    for what, owners in (("response", response_owners), ("call", call_owners)):
        shared = sum(1 for v in owners.values() if len(v) > 1)
        if shared:
            rep.fail("roster", "%d %s ids appear in more than one transcript" % (shared, what))
    # Agents of one role on one model share one system prompt; a second version means something reached only some.
    # The failure is charged to every agent in the group, since the check cannot tell which version is the odd one.
    for (role, model), signatures in sorted(prompt_groups.items(), key=lambda kv: str(kv[0])):
        facts.setdefault("systemPrompts", {})["%s/%s" % (role, shown_word(model) if model else "-")] = len(signatures)
        if len(signatures) > 1:
            for labels in signatures.values():
                for lab in labels:
                    rep.current = lab
                    rep.fail("system-prompt", "%s agents on %s ran with %d different system prompts" % (role, shown_word(model) if model else "their model", len(signatures)))
    rep.current = None
    # Agents of one role are offered one set of tool definitions. Both smoke runs offered every judge, on either
    # model, the same StructuredOutput definition, so a description only some agents got fails all of them. So does a
    # schema, except one pinned above to what the build recorded for that agent.
    for role, signatures in sorted(tool_groups.items()):
        if len(signatures) > 1:
            for labels in signatures.values():
                for lab in labels:
                    rep.current = lab
                    rep.fail("tools", "%s agents were offered %d different tool definitions" % (role, len(signatures)))
    rep.current = None
    for group, models in sorted(by_role_models.items()):
        facts["models"][group] = sorted(shown_model(m) for m in models)
        if len(models) > 1:
            for labels in models.values():
                for lab in labels:
                    rep.current = lab
                    rep.fail("models", "%s ran %d model versions: %s" % (group, len(models), ", ".join(sorted(shown_model(m) for m in models))))
    rep.current = None

    if review and roster is not None:
        check_review_votes(rep, roster, {"rows": rows, "checks": checks}, {label: results.get((key, agent_id)) for key, agent_id, label in started}, build)

    if checked == 0:
        # Every per-agent rule would otherwise pass on nothing read, which is the failure this check exists to stop.
        for rule in PER_AGENT_RULES:
            rep.fail(rule, "no agent transcript was read")
    return rep, facts


def check_review_votes(rep, roster, lists, returned, build):
    """Each reviewer's vote is its own, and so is each checker's. A row key names a scenario and a seat, so rows whose
    answers were swapped between two seats, or copied from one seat to another, keep every key. So every rostered
    reviewer or checker must have exactly one row in its role's list, holding only the four fields, naming its model,
    and holding the answer its journal returned. The roster's agents of each role must be the ones the build computed
    prompts for, and must hold exactly the rows the build expects for that role. The result rule holds each list to
    that same set of keys, so every row belongs to a rostered agent of its role, and an agent dropped from the roster
    cannot leave a row behind. Values are compared as JSON, so a seat of "1" is not the seat 1 and a flag of 1 is not
    true. The roster labels are the build's, so they may be printed. lists maps each role's list name to its rows."""
    seat_models = {}
    for role, spec in sorted(REVIEW_ROLES.items()):
        rows = lists.get(spec["list"]) or []
        members = {lab: e for lab, e in roster.items() if isinstance(e, dict) and e.get("role") == role}
        want = build.get(spec["hashes"]) if isinstance(build, dict) else None
        if isinstance(want, dict) and sorted(members) != sorted(want):
            # A build with no prompt hashes has already failed the prompt rule.
            rep.fail("roster", "the roster's %ss are not the %d the build computed prompts for" % (role, len(want)))
        want_rows = build.get(spec["keys"]) if isinstance(build, dict) else None
        if isinstance(want_rows, list) and sorted(review_row_key(e) for e in members.values()) != sorted(str(k) for k in want_rows):
            # A build with no expected rows has already failed the result rule.
            rep.fail("roster", "the roster's %ss do not hold the %d rows the build expects" % (role, len(want_rows)))
        for lab, e in sorted(members.items()):
            seat, scen, model = e.get("seat"), e.get("scenario"), e.get("model")
            if not (isinstance(seat, int) and not isinstance(seat, bool) and isinstance(scen, str) and isinstance(model, str)):
                rep.fail("roster", "%s's roster entry does not give its seat as a number and its scenario and model as text" % lab)
                continue
            # The label carries the role, the seat, the model and the scenario, and the runtime started the agent
            # under it, so it must say what the roster entry says.
            if lab != "%s%s/%s:%s" % (spec["prefix"], seat, model, scen):
                rep.fail("roster", "%s does not name its own seat, model and scenario" % lab)
            seat_models.setdefault(json.dumps(seat), set()).add(json.dumps(model))
            matches = [r for r in rows if isinstance(r, dict) and same(r.get("scenario"), scen) and same(r.get("seat"), seat)]
            if len(matches) != 1:
                rep.fail("result", "%s has %d rows in %s, not 1" % (lab, len(matches), spec["list"]))
                continue
            row = matches[0]
            if set(row) != {"scenario", "seat", "model", "answer"}:
                rep.fail("result", "%s's row carries other fields" % lab)
            elif not same(row.get("model"), model):
                rep.fail("result", "%s's row names another model" % lab)
            elif returned.get(lab) is not None and not same(row.get("answer"), returned[lab]):
                # An agent that never returned has already failed the roster rule.
                rep.fail("result", "%s's row holds an answer other than the one it returned" % lab)
    # A seat is one model across every scenario and both roles, as JUDGE_SEATS fixes it, so no seat's vote moves
    # between models.
    for seat, models in sorted(seat_models.items()):
        if len(models) > 1:
            rep.fail("roster", "seat %s is held by %d models" % (shown_word(seat), len(models)))


def payload(rep, facts, include_private=False):
    out = {
        "verdict": "pass" if rep.ok() else "fail",
        "rules": {k: {"status": rep.status[k], "agents": len(rep.agents[k]), "details": rep.details[k]} for k, _ in RULES},
        "facts": {k: v for k, v in facts.items() if k != "private"},
        "policySha256": facts.get("policySha256"),
        "policyProvisional": facts.get("policyProvisional", True),
        "smoke": facts.get("smoke"),
        "rawSha256": facts.get("rawSha256"),
    }
    # A review run's report says so at the top, where analyze.mjs reads it. An eval run's report keeps its keys.
    if facts.get("kind"):
        out["kind"] = facts["kind"]
    if include_private:
        out["private"] = facts.get("private")
    return out


def render(rep, facts):
    out = []
    out.append("eval run check: %d agents" % len(facts["agents"]))
    if facts.get("policyProvisional", True):
        out.append("note: the launch policy is provisional until a reviewed smoke run sets it")
    if facts.get("judgedFinal"):
        out.append("note: this is a review run, judged as if the launch policy were final")
    for key, desc in RULES:
        n = len(rep.agents[key])
        counted = " (%d of %d agents)" % (n, len(facts["agents"])) if n else ""
        out.append("  %-13s %-16s %s%s" % (rep.status[key], key, desc, counted))
        for d in rep.details[key][:8]:
            out.append("        " + d)
        if len(rep.details[key]) > 8:
            out.append("        ... and %d more" % (len(rep.details[key]) - 8))
    out.append("models by role: " + json.dumps(facts["models"]))
    out.append("relayed requests: " + json.dumps(facts["relayed"])[:400])
    out.append("VERDICT: %s" % ("PASS, every rule holds" if rep.ok() else "FAIL, the run is void under ADR 0096"))
    return "\n".join(out)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("session_dir")
    ap.add_argument("--build", dest="build_dir")
    ap.add_argument("--workflow", dest="workflow_id")
    ap.add_argument("--legacy", action="store_true")
    ap.add_argument("--json", dest="json_out")
    ap.add_argument("--local-json", dest="local_json_out")
    ap.add_argument("--raw", dest="raw_path")
    a = ap.parse_args(argv)
    if not a.legacy and not a.build_dir:
        ap.error("--build is required unless --legacy is given")
    rep, facts = check_run(a.session_dir, a.build_dir, a.workflow_id, a.legacy, raw_path=a.raw_path)
    print(render(rep, facts))
    if a.json_out:
        pathlib.Path(a.json_out).write_text(json.dumps(payload(rep, facts), indent=2) + "\n", encoding="utf-8")
    if a.local_json_out:
        pathlib.Path(a.local_json_out).write_text(json.dumps(payload(rep, facts, True), indent=2) + "\n", encoding="utf-8")
    return 0 if rep.ok() else 1


if __name__ == "__main__":
    sys.exit(main())

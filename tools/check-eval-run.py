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
    return None


def seat_model_of_label(label):
    m = re.match(r"^judge\d+/([a-z]+):", label)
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


def tool_names(tools):
    return [t.get("name") if isinstance(t, dict) else str(t) for t in (tools or [])]


def system_text(system):
    """A system prompt as one string, whether it is recorded as a string, as strings or as API text blocks. Any
    other shape, an object included, reads as empty, so it cannot pass as a prompt that holds the role sentence."""
    if isinstance(system, str):
        return system
    if isinstance(system, list):
        parts = [b if isinstance(b, str) else b.get("text") if isinstance(b, dict) else None for b in system]
        return "\n".join(p for p in parts if isinstance(p, str))
    return ""


def result_text(content):
    """A tool result's content as one string. Text blocks are joined; any other block makes the whole content its
    JSON, so it can never equal an expected acknowledgement by accident."""
    if isinstance(content, str):
        return content
    if isinstance(content, list) and all(isinstance(b, dict) and b.get("type") == "text" for b in content):
        return "\n".join(b.get("text", "") for b in content)
    return json.dumps(content)


def ident(value):
    """A tool call or result id as a dict key. The runtime writes strings; anything else is kept comparable."""
    return value if isinstance(value, str) or value is None else json.dumps(value, sort_keys=True)


# A runtime-supplied string reaches a published report only when it has the shape of the plain name it should be.
# Anything else is shown as a digest, so a path, an address or a sentence planted in a model, label or type field
# never reaches evals/results/.
MODEL_NAME = re.compile(r"^claude-(opus|sonnet|haiku)(-\d+){1,3}(-\d{8})?$")
TOOL_NAME = re.compile(r"^[A-Za-z][A-Za-z0-9_]{0,59}$")
WORD = re.compile(r"^[A-Za-z][A-Za-z0-9_-]{0,47}$")
# The shapes eval-lib.mjs gives a label: preflight, gen<n>:<arm>:<scenario>, judge<n>/<model>:<session><gen>:<scenario>.
# A legacy check has no roster to hold labels against, so it shows a recorded label only when it has one of them.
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


def policy_problems(launch):
    """(rule, problem) pairs for a policy shape that one typo could turn into a silent pass: a misspelled section, a
    role key that matches no role, or a must-be-empty entry that names nothing. Each fails its rule for the run."""
    out = []
    roles = set(launch["agentTypes"])
    att = launch["attachments"]
    allowed = att.get("allowed")
    keys = att.get("keys") if isinstance(att.get("keys"), dict) else {}
    mbe = att.get("mustBeEmpty")
    if set(att) != ATTACHMENT_SECTIONS:
        out.append(("attachments", "the policy's attachments section does not hold exactly %s" % ", ".join(sorted(ATTACHMENT_SECTIONS))))
    if not isinstance(allowed, dict) or set(allowed) != roles or not all(isinstance(v, list) for v in allowed.values()):
        out.append(("attachments", "the policy's attachment allowlists are not exactly one list per role"))
        allowed = allowed if isinstance(allowed, dict) else {}
    offered = launch["offeredTools"]
    if not isinstance(offered, dict) or set(offered) != roles or not all(isinstance(v, list) and all(isinstance(n, str) for n in v) for v in offered.values()):
        out.append(("tools", "the policy's offered tools are not exactly one list of names per role"))
    if not isinstance(mbe, dict) or not all(isinstance(v, str) and v in keys.get(k, []) for k, v in mbe.items()):
        out.append(("attachments", "the policy's must-be-empty entries do not each name a field of their type"))
        mbe = {}
    for t in CONTENT_NEVER_ALLOWED:
        if any(t in v for v in allowed.values() if isinstance(v, list)) and t not in mbe:
            out.append(("attachments", "the policy allows %s without naming its field that must be empty" % t))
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


def check_parent(rep, path, launch, private, provisional, facts):
    """The launching session: the one place a run's own instructions come from. It must have received only the
    launch sentence, the one result of its one Workflow call, the run's completion notice and the runtime's tools
    reminders, carried no attachment the policy never allows, and made exactly that one Workflow call, on the run
    script, with no args."""
    if not path.exists():
        rep.fail("parent", "the launching session's transcript is missing")
        return
    parent = launch["parent"]
    never = set(launch["attachments"]["neverAllowed"])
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
            # allows, such as instruction files, fails: the first 2026-12-04 attempt carried them.
            att = rec.get("attachment") if isinstance(rec.get("attachment"), dict) else {}
            atype = att.get("type")
            attachment_types.add(shown_word(atype))
            if atype in never:
                rep.fail("parent", "the launching session carried %s" % atype)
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
        want = [s.replace("{taskId}", task_id or "").replace("{callId}", call_id or "") for s in parent["notificationMustContain"]]
        # Each required field, and each tag it opens, appears once, so a second, conflicting status or task id
        # inside one notice cannot sit beside the expected one.
        tags = {parent["notificationPrefix"]} | {"<%s>" % tag for w in want for tag in re.findall(r"<([A-Za-z-]+)>", w)}
        once = all(t.count(w) == 1 for w in want) and all(t.count(tag) == 1 for tag in tags)
        if not t.rstrip().endswith(parent["notificationSuffix"]) or not once:
            differs(rep, facts, provisional, "parent", "a notification is not this run's completion notice (%s)" % digest(t))
            private.setdefault("parentMessages", []).append(t)
    if notices != 1:
        differs(rep, facts, provisional, "parent", "the launching session received %d completion notices, not 1" % notices)
    facts["parentToolsReminders"] = reminders


def check_run(session_dir, build_dir=None, workflow_id=None, legacy=False, launch=None, agents_def=None, raw_path=None,
              policy_sha=None):
    session_dir = pathlib.Path(session_dir)
    if launch is None:
        launch = load_json(LAUNCH_FILE)
    if policy_sha is None:
        policy_sha = hashlib.sha256(lf_bytes(LAUNCH_FILE)).hexdigest()
    agents_def = agents_def or load_json(AGENTS_FILE)
    provisional = policy_provisional(launch)
    frames = launch["frames"]
    rep = Report()
    private = {"agentIds": {}, "relayedTexts": {}, "extraTexts": [], "frameHeaders": {}}
    facts = {"agents": [], "models": {}, "relayed": {}, "private": private, "policySha256": policy_sha,
             "policyProvisional": provisional}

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

    # Parent
    if legacy:
        rep.unrecorded("parent", "a legacy run was launched from a working session, so its parent is not checked")
    else:
        check_parent(rep, session_dir.parent / (session_dir.name + ".jsonl"), launch, private, provisional, facts)

    # Result
    result = record.get("result") if isinstance(record.get("result"), dict) else {}
    meta = result.get("meta") if isinstance(result.get("meta"), dict) else {}
    rows = result.get("rows") if isinstance(result.get("rows"), list) else []
    if meta.get("harnessVersion") != 2:
        rep.fail("result", "harness version %s, not 2" % shown_word(str(meta.get("harnessVersion"))))
    if meta.get("complete") is not True:
        problems = meta.get("problems")
        rep.fail("result", "the run did not report itself complete (%d problems)" % (len(problems) if isinstance(problems, list) else 0))
    prompt_hashes = meta.get("promptHashes") if isinstance(meta.get("promptHashes"), dict) else None
    if raw_path:
        # The raw file the launcher wrote must hold exactly the result the runtime recorded.
        facts["rawSha256"] = raw_sha256(raw_path)
        if load_json(raw_path) != record.get("result"):
            rep.fail("result", "the raw results file differs from the workflow record's result")
    if build is not None:
        want_rows = build.get("expectedRowKeys")
        got_rows = sorted(row_key(r) for r in rows if isinstance(r, dict))
        if not isinstance(want_rows, list):
            rep.fail("result", "the build records no expected rows")
        elif got_rows != sorted(want_rows) or len(got_rows) != len(rows):
            rep.fail("result", "the run returned %d rows that are not the %d expected" % (len(rows), len(want_rows)))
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
        if all(k in build for k in ("preflightPromptSha256", "writerPromptHashes", "judgeHeadHashes", "judgeArtifactMark")):
            expected_prompts = build
        else:
            rep.fail("prompt", "the build records no expected prompts")

    family = launch["modelFamilies"]
    allowed = launch["attachments"]["allowed"]
    never = set(launch["attachments"]["neverAllowed"])
    key_sets = launch["attachments"]["keys"]
    # An attachment type the policy admits only when one field is exactly empty: session_context, which every agent
    # in the 2026-12-04 smoke run carried with an empty context. Any content in it, an email included, fails. A
    # policy shape that one typo could make silent fails here, before any transcript is read.
    for rule, problem in policy_problems(launch):
        rep.fail(rule, problem)
    must_be_empty = launch["attachments"].get("mustBeEmpty")
    must_be_empty = must_be_empty if isinstance(must_be_empty, dict) else {}
    # How many times each agent is relayed the launch sentence. A headless launch relays it to no agent; an
    # interactive one relayed it once. Anything but 0 or 1, or no value, fails every agent.
    want_relays = launch.get("relayedRequests")
    relay_count_ok = isinstance(want_relays, int) and not isinstance(want_relays, bool) and want_relays in (0, 1)
    if not relay_count_ok:
        rep.fail("launch-message", "the launch policy sets no relayed-request count of 0 or 1")
    record_types = set(launch["recordTypes"])
    offered_ok = launch["offeredTools"]
    forbidden = launch.get("forbiddenText", [])
    success_text = launch["structuredReturn"]["successText"]
    by_role_models = {}
    prompt_groups = {}
    read_labels = []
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
        if role not in launch["agentTypes"]:
            rep.fail("roster", "%s has no recognisable role" % label)
            continue
        if inferred:
            requested = agent_meta.get("model") if role == "judge" else None
            facts["inferredRoles"] = facts.get("inferredRoles", 0) + 1
        else:
            requested = entry.get("model") if entry else (seat_model_of_label(real_label) if role == "judge" else None)
        checked += 1
        read_labels.append(real_label)
        rep.current = label
        facts["agents"].append({"label": label if not inferred else "unlabelled", "role": role})
        private["agentIds"][real_label] = agent_id

        # Agent type and requested model
        want_type = launch["agentTypes"][role]
        if agent_meta.get("agentType") != want_type:
            rep.fail("agent-type", "%s ran as %s, not %s" % (label, shown_word(agent_meta.get("agentType")), want_type))
        if agent_meta.get("model") is None:
            missing("agent-type", "%s records no requested model" % label)
        elif requested and agent_meta.get("model") != requested:
            rep.fail("agent-type", "%s requested %s, roster says %s" % (label, shown_word(agent_meta.get("model")), shown_word(requested)))

        relays, tasks, extras = [], [], []
        system_prompts = []
        offered, wire_offers = set(), []
        calls, tool_results = [], []
        call_index, call_input, answer_models = {}, {}, {}
        last_text, last_text_model = None, None
        structured = []
        delta_uuids, announcements = set(), []
        response_models = set()
        for i, rec in enumerate(recs):
            rtype = rec.get("type")
            if rtype == "__unreadable__":
                rep.fail("extra-messages", "%s has an unreadable transcript line" % label)
                continue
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
                    if r.get("tool_use_id") is None:
                        rep.fail("tools", "%s received a tool result that answers no call" % label)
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
            elif rtype == "attachment":
                att = rec.get("attachment")
                if not isinstance(att, dict) or not isinstance(att.get("type"), str):
                    rep.fail("attachments", "%s has an attachment with no type" % label)
                    att = att if isinstance(att, dict) else {}
                atype = att.get("type")
                if isinstance(atype, str):
                    if atype in never:
                        rep.fail("attachments", "%s carries %s" % (label, atype))
                    elif atype not in allowed.get(role, []):
                        rep.fail("attachments", "%s carries %s, which is not on the %s allowlist" % (label, shown_word(atype), role))
                    elif atype not in key_sets:
                        rep.fail("attachments", "the policy lists no keys for %s" % atype)
                    else:
                        extra_keys = sorted(set(att) - set(key_sets[atype]))
                        if extra_keys:
                            rep.fail("attachments", "%s's %s attachment carries keys %s" % (label, atype, ", ".join(shown_word(k) for k in extra_keys)))
                        # Empty means the named field is an empty mapping and the record renders nothing. In the smoke
                        # run every session context rendered null, while date, environment and model rendered text.
                        empty_field = must_be_empty.get(atype)
                        if empty_field is not None and not (isinstance(att.get(empty_field), dict) and att.get(empty_field) == {} and rec.get("rendered") is None):
                            rep.fail("attachments", "%s's %s attachment is not empty" % (label, atype))
                if atype == "prompt_snapshot":
                    system_prompts.append(("snapshot", system_text(att.get("systemPrompt"))))
                    if "tools" in att:
                        offered.update(tool_names(att.get("tools")))
                if atype in ("deferred_tools_delta", "deferred_tools_record"):
                    # A deferred listing offers tools by name from several fields; any name outside the role's
                    # offer is a tool the agent could have loaded. The names go to the local report only.
                    names, unreadable = listed_names(att)
                    if unreadable:
                        rep.fail("attachments", "%s has a deferred listing entry with no readable name" % label)
                    off = sorted({n for n in names if n not in offered_ok.get(role, [])})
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
                if shape.get("system") and system_text(shape.get("system")).strip():
                    system_prompts.append(("wire", system_text(shape.get("system"))))
                else:
                    rep.fail("system-prompt", "%s has a wire request with no system prompt" % label)
            elif rtype == "assistant":
                model = message_of(rec).get("model")
                if model is not None and model != "<synthetic>":
                    response_models.add(model if isinstance(model, str) else json.dumps(model, sort_keys=True))
                for b in blocks(rec):
                    # An advisor call is the advisor rule's failure, so it is kept out of the tools rule.
                    if b.get("type") in ("tool_use", "server_tool_use") and b.get("name") != "advisor":
                        cid = ident(b.get("id"))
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
            for name in offered_ok.get(role, []):
                if name not in wire:
                    rep.fail("tools", "%s was not offered %s" % (label, name))
        for name in sorted((n for n in offered if n not in offered_ok.get(role, [])), key=str):
            rep.fail("tools", "%s was offered %s" % (label, shown_tool(name)))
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
                    elif att.get("data") != call_input.get(accepted):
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
            elif shown_answer and results[returned_key] != answer:
                rep.fail("roster", "%s returned an answer its transcript does not show" % label)

        # Models
        if not response_models:
            missing("models", "%s recorded no response model" % label)
        group = role if role != "judge" else "judge-" + (shown_word(requested) if requested else "?")
        want_family = family.get(requested or "") if requested else None
        if role == "writer":
            want_family = family["sonnet"]
        if role == "preflight":
            want_family = family["haiku"]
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
    for group, models in sorted(by_role_models.items()):
        facts["models"][group] = sorted(shown_model(m) for m in models)
        if len(models) > 1:
            for labels in models.values():
                for lab in labels:
                    rep.current = lab
                    rep.fail("models", "%s ran %d model versions: %s" % (group, len(models), ", ".join(sorted(shown_model(m) for m in models))))
    rep.current = None

    if checked == 0:
        # Every per-agent rule would otherwise pass on nothing read, which is the failure this check exists to stop.
        for rule in PER_AGENT_RULES:
            rep.fail(rule, "no agent transcript was read")
    return rep, facts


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
    if include_private:
        out["private"] = facts.get("private")
    return out


def render(rep, facts):
    out = []
    out.append("eval run check: %d agents" % len(facts["agents"]))
    if facts.get("policyProvisional", True):
        out.append("note: the launch policy is provisional until a reviewed smoke run sets it")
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

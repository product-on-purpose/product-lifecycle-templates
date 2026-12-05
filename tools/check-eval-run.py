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
    ("parent", "The launching session got only the launch sentence and made one Workflow call, on the run script, with no args"),
    ("result", "The run returned harness version 2, reported itself complete, and returned exactly the expected rows"),
    ("roster", "Every rostered agent ran once and returned, and no other agent ran"),
    ("args-and-script", "The run had no args, its script is the built script byte for byte, and the build used this launch policy"),
    ("launch-message", "Each agent's relayed request is the launch sentence, exactly once, in a well-formed frame"),
    ("prompt", "Each agent's computed task is the prompt the build computed for it, exactly once, in a well-formed frame"),
    ("extra-messages", "No agent received any other message, content block or record type"),
    ("attachments", "Each agent's attachments are on its role's allowlist, carry only known keys, name no tool, and hold no forbidden text"),
    ("agent-type", "Each agent ran as its role's agent type, on the model the roster requested"),
    ("system-prompt", "Each recorded system prompt holds its role's sentence and no forbidden text, and one role on one model got one prompt"),
    ("advisor", "No record carries an advisor field, call, result or offer"),
    ("tools", "Writers were offered and called no tool; judges and the preflight were offered only the structured return and used it once"),
    ("models", "Each response ran on its role's model family, each role ran one model version, and each answer names its model"),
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
    for line in pathlib.Path(path).read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            out.append(json.loads(line))
        except json.JSONDecodeError:
            out.append({"type": "__unreadable__"})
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


def message_parts(rec):
    """A user record's text messages, tool results and any other content blocks."""
    content = (rec.get("message") or {}).get("content")
    if isinstance(content, str):
        return [content], [], []
    texts, results, others = [], [], []
    if isinstance(content, list):
        for b in content:
            if not isinstance(b, dict):
                others.append({"type": type(b).__name__})
            elif b.get("type") == "text":
                texts.append(b.get("text", ""))
            elif b.get("type") == "tool_result":
                results.append(b)
            else:
                others.append(b)
    return texts, results, others


def blocks(rec):
    content = (rec.get("message") or {}).get("content")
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
    """A system prompt as one string, whether it is recorded as strings or as API text blocks."""
    if isinstance(system, list):
        return "\n".join(b.get("text", "") if isinstance(b, dict) else str(b) for b in system)
    return str(system)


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

    def ok(self):
        return all(v == PASS for v in self.status.values())


def check_parent(rep, path, launch, private):
    """The launching session: the one place a run's own instructions come from. It must have received only the
    launch sentence, then runtime notifications, and made exactly one Workflow call on the run script, no args."""
    if not path.exists():
        rep.fail("parent", "the launching session's transcript is missing")
        return
    parent = launch["parent"]
    texts, calls = [], []
    for rec in load_jsonl(path):
        if rec.get("type") == "__unreadable__":
            rep.fail("parent", "the launching session's transcript has an unreadable line")
        if rec.get("type") == "user":
            t, _, others = message_parts(rec)
            texts.extend(t)
            for o in others:
                rep.fail("parent", "the launching session received a %s block" % str(o.get("type"))[:40])
        elif rec.get("type") == "assistant":
            for b in blocks(rec):
                if b.get("type") in ("tool_use", "server_tool_use"):
                    calls.append(b)
    if not texts or texts[0].strip() != launch["launchSentence"]:
        rep.fail("parent", "the launching session's first message is not the launch sentence (%s)" % digest(texts[0] if texts else ""))
    for t in texts[1:]:
        if not t.lstrip().startswith(parent["notificationPrefix"]):
            rep.fail("parent", "the launching session received another message (%s)" % digest(t))
            private.setdefault("parentMessages", []).append(t)
    for c in calls:
        if c.get("name") not in parent["tools"]:
            rep.fail("parent", "the launching session called %s" % str(c.get("name"))[:60])
    workflow_calls = [c for c in calls if c.get("name") == "Workflow"]
    if len(workflow_calls) != 1:
        rep.fail("parent", "the launching session made %d Workflow calls, not 1" % len(workflow_calls))
    for c in workflow_calls:
        inp = c.get("input") if isinstance(c.get("input"), dict) else {}
        script_path = str(inp.get("scriptPath") or "")
        if re.split(r"[\\/]", script_path)[-1] != launch["scriptName"]:
            rep.fail("parent", "the Workflow call did not name %s as its scriptPath" % launch["scriptName"])
        for key in sorted(set(inp) - {"scriptPath", "args", "description", "title"}):
            rep.fail("parent", "the Workflow call passed %s" % key)
        if inp.get("args") not in (None, {}):
            rep.fail("parent", "the Workflow call passed args")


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

    # Records
    records = sorted((session_dir / "workflows").glob("wf_*.json"))
    if workflow_id:
        chosen = [r for r in records if r.stem == workflow_id]
        if not chosen:
            rep.fail("records", "no workflow record by that id")
            return rep, facts
        if len(records) != 1:
            rep.fail("records", "the session holds %d workflow records, not one" % len(records))
    else:
        if len(records) != 1:
            rep.fail("records", "the session holds %d workflow records; name one with --workflow" % len(records))
            return rep, facts
        chosen = records
    record_path = chosen[0]
    try:
        record = load_json(record_path)
    except (json.JSONDecodeError, UnicodeDecodeError):
        rep.fail("records", "the workflow record cannot be read")
        return rep, facts
    wf_dir = session_dir / "subagents" / "workflows" / record_path.stem
    if not (wf_dir / "journal.jsonl").exists():
        rep.fail("records", "the workflow record has no journal")
        return rep, facts

    # Build
    build = None
    if build_dir and not legacy:
        build_path = pathlib.Path(build_dir) / "build.json"
        build = load_json(build_path) if build_path.exists() else {}
        facts["smoke"] = bool((build.get("build") or {}).get("smoke"))

    # Parent
    if legacy:
        rep.unrecorded("parent", "a legacy run was launched from a working session, so its parent is not checked")
    else:
        check_parent(rep, session_dir.parent / (session_dir.name + ".jsonl"), launch, private)

    # Result
    result = record.get("result") or {}
    meta = result.get("meta") or {}
    if meta.get("harnessVersion") != 2:
        rep.fail("result", "harness version %r, not 2" % meta.get("harnessVersion"))
    if meta.get("complete") is not True:
        rep.fail("result", "the run did not report itself complete (%d problems)" % len(meta.get("problems") or []))
    prompt_hashes = meta.get("promptHashes") if isinstance(meta.get("promptHashes"), dict) else None
    if raw_path:
        # The raw file the launcher wrote must hold exactly the result the runtime recorded.
        facts["rawSha256"] = raw_sha256(raw_path)
        if load_json(raw_path) != result:
            rep.fail("result", "the raw results file differs from the workflow record's result")
    if build is not None:
        want_rows = build.get("expectedRowKeys")
        got_rows = sorted(row_key(r) for r in (result.get("rows") or []) if isinstance(r, dict))
        if not isinstance(want_rows, list):
            rep.fail("result", "the build records no expected rows")
        elif got_rows != sorted(want_rows) or len(got_rows) != len(result.get("rows") or []):
            rep.fail("result", "the run returned %d rows that are not the %d expected" % (len(result.get("rows") or []), len(want_rows)))
    else:
        rep.unrecorded("result", "no build record, so the rows cannot be reconciled")

    # Journal
    started, results = [], {}
    journal = load_jsonl(wf_dir / "journal.jsonl")
    for rec in journal:
        if rec.get("type") == "__unreadable__":
            rep.fail("records", "the journal has an unreadable line")
        elif rec.get("type") == "started" and rec.get("agentId"):
            started.append((rec.get("key"), rec["agentId"], rec.get("label")))
    # A result is matched to its agent by key and agent id together, so a result under a reused key cannot stand in
    # for an agent that never returned. An older runtime wrote no agent id on results; the key alone then decides.
    agent_of_key = {}
    for key, agent_id, _ in started:
        agent_of_key.setdefault(key, agent_id)
    for rec in journal:
        if rec.get("type") == "result" and rec.get("key"):
            results[(rec["key"], rec.get("agentId") or agent_of_key.get(rec["key"]))] = rec.get("result")
    label_of = {agent_id: label for _, agent_id, label in started}
    started_ids = set(label_of)
    for (key, agent_id) in results:
        if agent_id not in started_ids:
            rep.fail("roster", "the journal holds a result for an agent it never started")
    # An agent the journal started must have left a transcript, or every per-agent rule would pass it unread.
    for _, agent_id, label in started:
        if not (wf_dir / ("agent-" + agent_id + ".jsonl")).exists():
            rep.fail("roster", "%s started but left no transcript" % (label or "an unlabelled agent"))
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
        roster = {e["label"]: e for e in load_json(pathlib.Path(build_dir) / "roster.json")}
        seen = {}
        for key, agent_id, label in started:
            seen[label] = seen.get(label, 0) + 1
            if label not in roster:
                rep.fail("roster", "an agent ran that the roster does not hold: %r" % str(label)[:80])
            if results.get((key, agent_id)) is None:
                rep.fail("roster", "%s did not return" % label)
        for label in roster:
            if label not in seen:
                rep.fail("roster", "%s never ran" % label)
            elif seen[label] > 1:
                rep.fail("roster", "%s ran %d times" % (label, seen[label]))
    else:
        rep.unrecorded("roster", "no roster for this run")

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
    record_types = set(launch["recordTypes"])
    offered_ok = launch["offeredTools"]
    forbidden = launch.get("forbiddenText", [])
    by_role_models = {}
    prompt_groups = {}
    checked = 0

    for agent_path in sorted(wf_dir.glob("agent-*.jsonl")):
        agent_id = agent_path.stem[len("agent-"):]
        if not legacy and agent_id not in started_ids:
            rep.fail("roster", "a transcript sits in the workflow that the journal never started")
            continue
        meta_path = agent_path.with_name(agent_path.stem + ".meta.json")
        agent_meta = load_json(meta_path) if meta_path.exists() else {}
        recs = load_jsonl(agent_path)
        label = label_of.get(agent_id) or agent_meta.get("description")
        inferred = False
        if not label and legacy:
            # The September runtime recorded no labels. A legacy check names the agent by its id and infers its
            # role from the first words of its task, so the per-agent rules still read every transcript.
            label, inferred = "unlabelled-" + agent_id, True
        if not label:
            rep.fail("roster", "an agent has no label")
            continue
        entry = roster.get(label) if roster else None
        role = entry["role"] if entry else (role_of_task(first_task(recs, frames)) if inferred else role_of_label(label))
        if role is None:
            rep.fail("roster", "%s has no recognisable role" % str(label)[:80])
            continue
        if inferred:
            requested = agent_meta.get("model") if role == "judge" else None
            facts["inferredRoles"] = facts.get("inferredRoles", 0) + 1
        else:
            requested = entry["model"] if entry else (seat_model_of_label(label) if role == "judge" else None)
        checked += 1
        rep.current = label
        facts["agents"].append({"label": label if not inferred else "unlabelled", "role": role})
        private["agentIds"][label] = agent_id

        # Agent type and requested model
        want_type = launch["agentTypes"][role]
        if agent_meta.get("agentType") != want_type:
            rep.fail("agent-type", "%s ran as %r, not %r" % (label, agent_meta.get("agentType"), want_type))
        if agent_meta.get("model") is None:
            missing("agent-type", "%s records no requested model" % label)
        elif requested and agent_meta.get("model") != requested:
            rep.fail("agent-type", "%s requested %r, roster says %r" % (label, agent_meta.get("model"), requested))

        relays, tasks, extras = [], [], []
        system_prompts = []
        offered = set()
        shapes = 0
        calls, tool_results = [], []
        answer_models = {}
        last_text_model = None
        structured_ids = []
        response_models = set()
        for rec in recs:
            rtype = rec.get("type")
            if rtype == "__unreadable__":
                rep.fail("extra-messages", "%s has an unreadable transcript line" % label)
                continue
            if rtype not in record_types:
                rep.fail("extra-messages", "%s has a record of type %r" % (label, str(rtype)[:40]))
            if has_key(rec, "advisorModel"):
                rep.fail("advisor", "%s carries an advisorModel field" % label)
            for b in blocks(rec):
                if "advisor" in str(b.get("type", "")) or b.get("name") == "advisor":
                    rep.fail("advisor", "%s has an advisor %s" % (label, b.get("type")))
                    if b.get("type") == "server_tool_use":
                        facts["advisorCalls"] = facts.get("advisorCalls", 0) + 1
                        facts.setdefault("advisorCallers", {})[label] = facts.get("advisorCallers", {}).get(label, 0) + 1
            if rtype == "user":
                texts, results_here, others = message_parts(rec)
                for o in others:
                    rep.fail("extra-messages", "%s received a %s block" % (label, str(o.get("type"))[:40]))
                for r in results_here:
                    tool_results.append((r.get("tool_use_id"), bool(r.get("is_error"))))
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
                        rep.fail("attachments", "%s carries %s, which is not on the %s allowlist" % (label, atype[:40], role))
                    elif atype not in key_sets:
                        rep.fail("attachments", "the policy lists no keys for %s" % atype)
                    else:
                        extra_keys = sorted(set(att) - set(key_sets[atype]))
                        if extra_keys:
                            rep.fail("attachments", "%s's %s attachment carries keys %s" % (label, atype, ", ".join(k[:40] for k in extra_keys)))
                if atype == "prompt_snapshot":
                    system_prompts.append(("snapshot", system_text(att.get("systemPrompt"))))
                    if "tools" in att:
                        offered.update(tool_names(att.get("tools")))
                if atype in ("deferred_tools_delta", "deferred_tools_record"):
                    names = [n for k in ("addedNames", "surfacedNames", "readdedNames", "names") for n in (att.get(k) or [])]
                    if names:
                        rep.fail("attachments", "%s was offered tools through a deferred listing" % label)
                if atype == "structured_output" and att.get("toolUseID"):
                    structured_ids.append(att.get("toolUseID"))
                blob = json.dumps(att) + json.dumps(rec.get("rendered"))
                for word in forbidden:
                    if word in blob:
                        rep.fail("attachments", "%s has %r in its %s attachment" % (label, word, atype))
            elif rtype == "api-request-shape":
                shape = rec.get("shape") if isinstance(rec.get("shape"), dict) else {}
                shapes += 1
                offered.update(tool_names(shape.get("tools")))
                if "system" in shape:
                    system_prompts.append(("wire", system_text(shape.get("system"))))
            elif rtype == "assistant":
                model = (rec.get("message") or {}).get("model")
                if model and model != "<synthetic>":
                    response_models.add(model)
                for b in blocks(rec):
                    # An advisor call is the advisor rule's failure, so it is kept out of the tools rule.
                    if b.get("type") in ("tool_use", "server_tool_use") and b.get("name") != "advisor":
                        calls.append((b.get("id"), b.get("name")))
                        answer_models[b.get("id")] = model
                    elif b.get("type") == "text" and b.get("text", "").strip():
                        last_text_model = model

        if legacy and not tasks and not relays and extras:
            # Before the runtime framed its messages, the task arrived as a plain user message and nothing was
            # relayed. The first plain message is the task, and the launch message is not recorded either way.
            tasks, extras = [extras[0]], extras[1:]
            facts["unframed"] = facts.get("unframed", 0) + 1
            missing("launch-message", "%s's messages are unframed, so no relayed request can be told apart" % label)
        # Launch message
        elif len(relays) != 1:
            rep.fail("launch-message", "%s has %d relayed requests, not 1" % (label, len(relays)))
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
                want = prompt_hashes.get(label)
                if want is None:
                    rep.fail("prompt", "the run reports no prompt hash for %s" % label)
                elif sha256(task) != want:
                    rep.fail("prompt", "%s received a prompt that differs from the one the run reports" % label)
            if expected_prompts is not None and entry is not None:
                if role == "writer":
                    want = expected_prompts["writerPromptHashes"].get(label)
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
            signature = sha256(json.dumps([[s, sha256(t)] for s, t in system_prompts]))
            prompt_groups.setdefault((role, requested), set()).add(signature)

        # Tools: what the agent was offered, and what it called.
        if "advisor" in offered:
            rep.fail("advisor", "%s was offered the advisor" % label)
        offered.discard("advisor")
        if not shapes:
            missing("tools", "%s recorded no wire request, so the tools it was offered are unknown" % label)
        for name in sorted(n for n in offered if n not in offered_ok.get(role, [])):
            rep.fail("tools", "%s was offered %s" % (label, str(name)[:60]))
        call_ids = {cid for cid, _ in calls}
        for rid, _ in tool_results:
            if rid not in call_ids:
                rep.fail("tools", "%s received a tool result for a call it never made" % label)
        accepted = None
        if role == "writer":
            if calls:
                rep.fail("tools", "writer %s called %s" % (label, ", ".join(sorted({str(n)[:40] for _, n in calls}))))
            if tool_results:
                rep.fail("tools", "writer %s received %d tool results" % (label, len(tool_results)))
        else:
            others = sorted({str(n)[:40] for _, n in calls if n != "StructuredOutput"})
            if others:
                rep.fail("tools", "%s called %s" % (label, ", ".join(others)))
            so_ids = [cid for cid, n in calls if n == "StructuredOutput"]
            outcome = {}
            for rid, is_error in tool_results:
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
                for sid in structured_ids:
                    if sid != accepted:
                        rep.fail("tools", "%s's recorded structured answer belongs to another call" % label)

        # Models
        if not response_models:
            missing("models", "%s recorded no response model" % label)
        group = role if role != "judge" else "judge-" + (requested or "?")
        want_family = family.get(requested or "") if requested else None
        if role == "writer":
            want_family = family["sonnet"]
        if role == "preflight":
            want_family = family["haiku"]
        for m in response_models:
            by_role_models.setdefault(group, set()).add(m)
            if want_family and not m.startswith(want_family):
                rep.fail("models", "%s ran on %s, outside %s" % (label, m, want_family))
        # The response that carries the answer must name its model, so no answer comes from an unnamed one.
        answer_model = answer_models.get(accepted) if role != "writer" else last_text_model
        if role != "writer" and accepted is None:
            pass  # the tools rule has already failed this agent
        elif not answer_model or answer_model == "<synthetic>":
            missing("models", "%s's answer names no model" % label)

    rep.current = None
    # Agents of one role on one model share one system prompt; a second version means something reached only some.
    for (role, model), signatures in sorted(prompt_groups.items(), key=lambda kv: str(kv[0])):
        facts.setdefault("systemPrompts", {})["%s/%s" % (role, model or "-")] = len(signatures)
        if len(signatures) > 1:
            rep.fail("system-prompt", "%s agents on %s ran with %d different system prompts" % (role, model or "their model", len(signatures)))
    for group, models in sorted(by_role_models.items()):
        facts["models"][group] = sorted(models)
        if len(models) > 1:
            rep.fail("models", "%s ran %d model versions: %s" % (group, len(models), ", ".join(sorted(models))))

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

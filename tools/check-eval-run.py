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

  python tools/check-eval-run.py SESSION_DIR --build BUILD_DIR [--workflow WF_ID] [--json OUT]
  python tools/check-eval-run.py SESSION_DIR --workflow WF_ID --legacy [--json OUT]

SESSION_DIR is the folder Claude Code keeps beside a session's transcript: it holds workflows/ and subagents/.
BUILD_DIR is the folder evals/harness/build-run.mjs wrote: roster.json, build.json and the run script. --legacy
checks a run made before harness version 2, which has no roster and no prompt hashes; those rules then report
"not recorded", which also fails.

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
    ("records", "The session holds exactly the one workflow record being checked"),
    ("result", "The run returned harness version 2 and reported itself complete"),
    ("roster", "Every rostered agent ran once and returned, and no other agent ran"),
    ("args-and-script", "The run had no args, and its script is the built script byte for byte"),
    ("launch-message", "Each agent's relayed request is the launch sentence, exactly once"),
    ("prompt", "Each agent's computed task hashes to the prompt the run reports for its label"),
    ("extra-messages", "No agent received any other user message"),
    ("attachments", "Each agent's attachment types are on its role's allowlist, name no tool, and hold no forbidden text"),
    ("agent-type", "Each agent ran as its role's agent type, on its requested model"),
    ("system-prompt", "Each agent's recorded system prompt holds its role's sentence"),
    ("advisor", "No record carries an advisor field, call or result"),
    ("tools", "Writers call no tool; judges and the preflight call only the structured return"),
    ("models", "Each response ran on its role's model family, and each role ran one model version"),
]

PASS, FAIL, UNRECORDED = "PASS", "FAIL", "NOT RECORDED"


def sha256(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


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
            out.append({"type": "__unreadable__", "raw": line[:200]})
    return out


def unindent(body):
    """The runtime indents every line of a framed message by two spaces. Remove exactly that."""
    lines = body.split("\n")
    return "\n".join(l[2:] if l.startswith("  ") else l.lstrip(" ") if l.strip() == "" else l for l in lines)


def framed(text):
    """Return (kind, inner) for a runtime-framed user message, or (None, text)."""
    if not text.startswith(FRAME):
        return None, text
    head, _, rest = text.partition("\n")
    if RELAY in head[:80]:
        return RELAY, unindent(rest)
    if TASK in head[:80]:
        return TASK, unindent(rest)
    return "other", unindent(rest)


def user_text(rec):
    """The text of a user record, or None when it carries only tool results."""
    content = (rec.get("message") or {}).get("content")
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        texts = [b.get("text", "") for b in content if isinstance(b, dict) and b.get("type") == "text"]
        others = [b for b in content if isinstance(b, dict) and b.get("type") not in ("text", "tool_result")]
        if texts or others:
            return "\n".join(texts) if texts else json.dumps(others)[:400]
    return None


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


PER_AGENT_RULES = ["launch-message", "prompt", "extra-messages", "attachments", "agent-type", "system-prompt",
                   "advisor", "tools", "models"]


def first_task(recs):
    """The first user message an agent received, unwrapped if the runtime framed it as a computed task."""
    for rec in recs:
        if rec.get("type") != "user":
            continue
        text = user_text(rec)
        if text is None:
            continue
        kind, inner = framed(text)
        if kind in (None, TASK):
            return inner
    return ""


def role_of_task(text):
    """A legacy agent's role, from the first words of its task. Only a legacy check, which has no labels, uses it."""
    head = text.lstrip()[:200]
    if head.startswith("You are one judge"):
        return "judge"
    if head.startswith("This is a configuration check"):
        return "preflight"
    return "writer"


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


def raw_sha256(path):
    """The SHA-256 of a raw results file with its line endings made LF, so a CRLF checkout hashes the same."""
    return hashlib.sha256(pathlib.Path(path).read_bytes().replace(b"\r\n", b"\n")).hexdigest()


def check_run(session_dir, build_dir=None, workflow_id=None, legacy=False, launch=None, agents_def=None, raw_path=None):
    session_dir = pathlib.Path(session_dir)
    launch = launch or load_json(LAUNCH_FILE)
    agents_def = agents_def or load_json(AGENTS_FILE)
    rep = Report()
    facts = {"agents": [], "models": {}, "relayed": {}}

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
            rep.fail("records", "no workflow record named " + workflow_id)
            return rep, facts
        if len(records) != 1:
            rep.fail("records", "the session holds %d workflow records, not one" % len(records))
    else:
        if len(records) != 1:
            rep.fail("records", "the session holds %d workflow records; name one with --workflow" % len(records))
            return rep, facts
        chosen = records
    record_path = chosen[0]
    record = load_json(record_path)
    wf_dir = session_dir / "subagents" / "workflows" / record_path.stem
    if not (wf_dir / "journal.jsonl").exists():
        rep.fail("records", "no journal for " + record_path.stem)
        return rep, facts

    # Result
    result = record.get("result") or {}
    meta = result.get("meta") or {}
    if meta.get("harnessVersion") != 2:
        rep.fail("result", "harness version %r, not 2" % meta.get("harnessVersion"))
    if meta.get("complete") is not True:
        rep.fail("result", "the run did not report itself complete: %s" % json.dumps(meta.get("problems", "no problems field"))[:300])
    prompt_hashes = meta.get("promptHashes") if isinstance(meta.get("promptHashes"), dict) else None
    if raw_path:
        # The raw file the launcher wrote must hold exactly the result the runtime recorded.
        facts["rawSha256"] = raw_sha256(raw_path)
        if load_json(raw_path) != result:
            rep.fail("result", "the raw results file differs from the workflow record's result")

    # Journal
    started, results = [], {}
    for rec in load_jsonl(wf_dir / "journal.jsonl"):
        if rec.get("type") == "started" and rec.get("agentId"):
            started.append((rec.get("key"), rec["agentId"], rec.get("label")))
        elif rec.get("type") == "result" and rec.get("key"):
            results[rec["key"]] = rec.get("result")
    label_of = {agent_id: label for _, agent_id, label in started}
    # An agent the journal started must have left a transcript, or every per-agent rule would pass it unread.
    for _, agent_id, label in started:
        if not (wf_dir / ("agent-" + agent_id + ".jsonl")).exists():
            rep.fail("roster", "%s started but left no transcript" % (label or agent_id))

    # Roster
    roster = None
    if build_dir and not legacy:
        roster = {e["label"]: e for e in load_json(pathlib.Path(build_dir) / "roster.json")}
        seen = {}
        for key, agent_id, label in started:
            seen[label] = seen.get(label, 0) + 1
            if label not in roster:
                rep.fail("roster", "an agent ran that the roster does not hold: %r" % label)
            if results.get(key) is None:
                rep.fail("roster", "%s did not return" % label)
        for label in roster:
            if label not in seen:
                rep.fail("roster", "%s never ran" % label)
            elif seen[label] > 1:
                rep.fail("roster", "%s ran %d times" % (label, seen[label]))
    else:
        rep.unrecorded("roster", "no roster for this run")

    # Args and script
    if record.get("args") not in (None, {}):
        rep.fail("args-and-script", "the run had args: %s" % json.dumps(record.get("args"))[:200])
    if build_dir and not legacy:
        build = load_json(pathlib.Path(build_dir) / "build.json")
        if sha256(record.get("script") or "") != build.get("scriptSha256"):
            rep.fail("args-and-script", "the recorded script differs from the built script")
    else:
        rep.unrecorded("args-and-script", "no build record for this run")

    if prompt_hashes is None:
        missing("prompt", "the run reports no prompt hashes")

    family = launch["modelFamilies"]
    allowed = launch["attachments"]["allowed"]
    never = set(launch["attachments"]["neverAllowed"])
    forbidden = launch.get("forbiddenText", [])
    by_role_models = {}
    prompt_groups = {}
    checked = 0

    for agent_path in sorted(wf_dir.glob("agent-*.jsonl")):
        agent_id = agent_path.stem[len("agent-"):]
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
            rep.fail("roster", "agent %s has no label" % agent_id)
            continue
        entry = roster.get(label) if roster else None
        role = entry["role"] if entry else (role_of_task(first_task(recs)) if inferred else role_of_label(label))
        if role is None:
            rep.fail("roster", "%s has no recognisable role" % label)
            continue
        if inferred:
            requested = agent_meta.get("model") if role == "judge" else None
            facts["inferredRoles"] = facts.get("inferredRoles", 0) + 1
        else:
            requested = entry["model"] if entry else (seat_model_of_label(label) if role == "judge" else None)
        checked += 1
        rep.current = label
        facts["agents"].append({"label": label, "role": role, "agentId": agent_id})

        # Agent type and requested model
        want_type = launch["agentTypes"][role]
        if agent_meta.get("agentType") != want_type:
            rep.fail("agent-type", "%s ran as %r, not %r" % (label, agent_meta.get("agentType"), want_type))
        if requested and agent_meta.get("model") not in (None, requested):
            rep.fail("agent-type", "%s requested %r, roster says %r" % (label, agent_meta.get("model"), requested))

        relays, tasks, extras = [], [], []
        attachment_types = set()
        system_prompt = None
        tool_names = []
        response_models = set()
        for rec in recs:
            if rec.get("type") == "__unreadable__":
                rep.fail("extra-messages", "%s has an unreadable transcript line" % label)
            if has_key(rec, "advisorModel"):
                rep.fail("advisor", "%s carries an advisorModel field" % label)
            for b in blocks(rec):
                if "advisor" in str(b.get("type", "")) or b.get("name") == "advisor":
                    rep.fail("advisor", "%s has an advisor %s" % (label, b.get("type")))
                    if b.get("type") == "server_tool_use":
                        facts["advisorCalls"] = facts.get("advisorCalls", 0) + 1
                        facts.setdefault("advisorCallers", {})[label] = facts.get("advisorCallers", {}).get(label, 0) + 1
            if rec.get("type") == "user":
                text = user_text(rec)
                if text is None:
                    continue
                kind, inner = framed(text)
                if kind == RELAY:
                    relays.append(inner)
                elif kind == TASK:
                    tasks.append(inner)
                else:
                    extras.append(text)
            elif rec.get("type") == "attachment":
                att = rec.get("attachment") or {}
                atype = att.get("type") if isinstance(att, dict) else None
                attachment_types.add(atype)
                if atype == "prompt_snapshot":
                    system_prompt = att.get("systemPrompt")
                if atype in ("deferred_tools_delta", "deferred_tools_record"):
                    names = [n for k in ("addedNames", "surfacedNames", "readdedNames", "names") for n in (att.get(k) or [])]
                    if names:
                        rep.fail("attachments", "%s was offered tools: %s" % (label, ", ".join(sorted(set(names)))[:200]))
                blob = json.dumps(att) + json.dumps(rec.get("rendered"))
                for word in forbidden:
                    if word in blob:
                        rep.fail("attachments", "%s has %r in its %s attachment" % (label, word, atype))
            elif rec.get("type") == "assistant":
                model = (rec.get("message") or {}).get("model")
                if model and model != "<synthetic>":
                    response_models.add(model)
                for b in blocks(rec):
                    # An advisor call is the advisor rule's failure, so it is kept out of the tools rule.
                    if b.get("type") in ("tool_use", "server_tool_use") and b.get("name") != "advisor":
                        tool_names.append(b.get("name"))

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
            facts["relayed"][r.strip()] = facts["relayed"].get(r.strip(), 0) + 1
            if r.strip() != launch["launchSentence"]:
                rep.fail("launch-message", "%s was relayed: %r" % (label, r.strip()[:160]))

        # Prompt
        if len(tasks) != 1:
            rep.fail("prompt", "%s has %d computed tasks, not 1" % (label, len(tasks)))
        elif prompt_hashes is not None:
            want = prompt_hashes.get(label)
            if want is None:
                rep.fail("prompt", "the run reports no prompt hash for %s" % label)
            elif sha256(tasks[0]) != want:
                rep.fail("prompt", "%s received a prompt that differs from the one the run built" % label)

        # Extra messages
        for e in extras:
            rep.fail("extra-messages", "%s received: %r" % (label, e[:120]))

        # Attachments
        for atype in sorted(t for t in attachment_types if t):
            if atype in never:
                rep.fail("attachments", "%s carries %s" % (label, atype))
            elif atype not in allowed.get(role, []):
                rep.fail("attachments", "%s carries %s, which is not on the %s allowlist" % (label, atype, role))

        # System prompt
        sentence = agents_def[want_type]["prompt"]
        if system_prompt is None:
            missing("system-prompt", "%s has no recorded system prompt" % label)
        else:
            joined = "\n".join(system_prompt) if isinstance(system_prompt, list) else str(system_prompt)
            prompt_groups.setdefault((role, requested), set()).add(sha256(joined))
            if sentence not in joined:
                rep.fail("system-prompt", "%s's system prompt lacks its role sentence" % label)
            for word in forbidden:
                if word in joined:
                    rep.fail("system-prompt", "%s's system prompt holds %r" % (label, word))

        # Tools
        if role == "writer":
            if tool_names:
                rep.fail("tools", "writer %s called %s" % (label, ", ".join(tool_names)))
        else:
            others = [n for n in tool_names if n != "StructuredOutput"]
            if others:
                rep.fail("tools", "%s called %s" % (label, ", ".join(others)))
            if "StructuredOutput" not in tool_names:
                rep.fail("tools", "%s never returned a structured answer" % label)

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

    rep.current = None
    # Agents of one role on one model share one system prompt; a second version means something reached only some.
    for (role, model), hashes in sorted(prompt_groups.items(), key=lambda kv: str(kv[0])):
        facts.setdefault("systemPrompts", {})["%s/%s" % (role, model or "-")] = len(hashes)
        if len(hashes) > 1:
            rep.fail("system-prompt", "%s agents on %s ran with %d different system prompts" % (role, model or "their model", len(hashes)))
    for group, models in sorted(by_role_models.items()):
        facts["models"][group] = sorted(models)
        if len(models) > 1:
            rep.fail("models", "%s ran %d model versions: %s" % (group, len(models), ", ".join(sorted(models))))

    if checked == 0:
        # Every per-agent rule would otherwise pass on nothing read, which is the failure this check exists to stop.
        for rule in PER_AGENT_RULES:
            rep.fail(rule, "no agent transcript was read")
    return rep, facts


def render(rep, facts, launch):
    out = []
    out.append("eval run check: %d agents" % len(facts["agents"]))
    if launch["attachments"].get("provisional"):
        out.append("note: the attachment allowlist is provisional until the smoke run sets it")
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
    ap.add_argument("--raw", dest="raw_path")
    a = ap.parse_args(argv)
    if not a.legacy and not a.build_dir:
        ap.error("--build is required unless --legacy is given")
    launch = load_json(LAUNCH_FILE)
    rep, facts = check_run(a.session_dir, a.build_dir, a.workflow_id, a.legacy, launch, raw_path=a.raw_path)
    print(render(rep, facts, launch))
    if a.json_out:
        payload = {
            "verdict": "pass" if rep.ok() else "fail",
            "rules": {k: {"status": rep.status[k], "agents": len(rep.agents[k]), "details": rep.details[k]} for k, _ in RULES},
            "facts": facts,
            "allowlistProvisional": bool(launch["attachments"].get("provisional")),
            "rawSha256": facts.get("rawSha256"),
        }
        pathlib.Path(a.json_out).write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    return 0 if rep.ok() else 1


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Self-test for tools/check-eval-run.py: a clean fixture run passes, and each single defect fails its rule.

WHY THIS EXISTS

The check is the only proof that an eval run gave its agents nothing beyond their inputs. A check that passes
everything is worse than none, because it turns a contaminated run into a certified one. So every rule gets a
fixture that breaks it and nothing else, and the test asserts that exactly that rule fails. The fixtures copy the
record shapes of the 2026-10-23 run's transcripts: framed relay and task messages, typed attachments, a
prompt_snapshot system prompt, and agent meta files. docs/internal/eval-harness-fix-plan.md, AC-10.

Run: python tools/test-check-eval-run.py
"""

import copy
import hashlib
import importlib.util
import json
import pathlib
import shutil
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("check_eval_run", HERE / "check-eval-run.py")
chk = importlib.util.module_from_spec(spec)
spec.loader.exec_module(chk)

LAUNCH = chk.load_json(chk.LAUNCH_FILE)
AGENTS = chk.load_json(chk.AGENTS_FILE)
SCRIPT = "export const meta = { name: 'fixture' }\nreturn { summary: {}, rows: [], meta: {} }\n"
RELAY_HEAD = "[Workflow harness \u2014 user request] The harness relays, verbatim and indented below, the user request that triggered this workflow run. Where the computed task conflicts with this request, this request wins:"
TASK_HEAD = "[Workflow harness \u2014 computed task] The task text below was computed at runtime by a workflow script. The computed task text follows:"


def sha(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def indent(text):
    return "\n".join("  " + line if line else "  " for line in text.split("\n"))


AGENT_SPECS = [
    {"id": "a001", "label": "preflight", "role": "preflight", "model": "haiku", "resp": "claude-haiku-5-5", "prompt": "This is a configuration check.\n  1. List your tools."},
    {"id": "a002", "label": "gen1:C:fixture-001", "role": "writer", "model": "sonnet", "resp": "claude-sonnet-5-5", "prompt": "Your input is the brief below.\n\n===== BRIEF =====\nfacts\n===== END BRIEF ====="},
    {"id": "a003", "label": "gen1:H:fixture-001", "role": "writer", "model": "sonnet", "resp": "claude-sonnet-5-5", "prompt": "You are producing a deliberate NEGATIVE CONTROL.\n  Use no specific numbers."},
    {"id": "a004", "label": "judge1/sonnet:B1:fixture-001", "role": "judge", "model": "sonnet", "resp": "claude-sonnet-5-5", "prompt": "You are one judge on a blind panel."},
    {"id": "a005", "label": "judge3/opus:B1:fixture-001", "role": "judge", "model": "opus", "resp": "claude-opus-5-5", "prompt": "You are one judge on a blind panel, seat three."},
]


def agent_records(spec):
    role_type = LAUNCH["agentTypes"][spec["role"]]
    recs = [
        {"type": "user", "agentId": spec["id"], "isSidechain": True, "message": {"role": "user", "content": RELAY_HEAD + "\n" + indent(LAUNCH["launchSentence"])}},
        {"type": "user", "agentId": spec["id"], "isSidechain": True, "message": {"role": "user", "content": TASK_HEAD + "\n" + indent(spec["prompt"])}},
        {"type": "attachment", "attachment": {"type": "date", "date": "2026-12-05"}, "rendered": None},
        {"type": "attachment", "attachment": {"type": "environment", "snapshot": {"cwd": "C:/Temp/eval-run-1"}}, "rendered": None},
        {"type": "attachment", "attachment": {"type": "prompt_snapshot", "systemPrompt": ["preamble", AGENTS[role_type]["prompt"]]}, "rendered": None},
    ]
    if spec["role"] == "writer":
        recs.append({"type": "assistant", "message": {"role": "assistant", "model": spec["resp"], "content": [{"type": "text", "text": "# Doc\n\nBody."}]}})
    else:
        recs.append({"type": "attachment", "attachment": {"type": "structured_output", "data": {}}, "rendered": None})
        recs.append({"type": "assistant", "message": {"role": "assistant", "model": spec["resp"], "content": [{"type": "tool_use", "id": "t1", "name": "StructuredOutput", "input": {}}]}})
        recs.append({"type": "user", "message": {"role": "user", "content": [{"type": "tool_result", "tool_use_id": "t1", "content": "ok"}]}})
    return recs


def clean_state():
    return {
        "specs": copy.deepcopy(AGENT_SPECS),
        "records": {s["id"]: agent_records(s) for s in AGENT_SPECS},
        "meta": {s["id"]: {"agentType": LAUNCH["agentTypes"][s["role"]], "description": s["label"], "model": s["model"]} for s in AGENT_SPECS},
        "roster": [{"label": s["label"], "role": s["role"], "model": s["model"]} for s in AGENT_SPECS],
        "workflow": {
            "runId": "wf_fixture",
            "args": None,
            "script": SCRIPT,
            "result": {"summary": {}, "rows": [], "meta": {"harnessVersion": 2, "complete": True, "promptHashes": {s["label"]: sha(s["prompt"]) for s in AGENT_SPECS}}},
        },
        "journal_extra": [],
        "extra_workflows": 0,
        "script_on_disk": SCRIPT,
        "no_transcript": set(),
        "raw": "same",
    }


def write_fixture(root, st):
    session = root / "session"
    build = root / "build"
    (session / "workflows").mkdir(parents=True)
    wf = session / "subagents" / "workflows" / "wf_fixture"
    wf.mkdir(parents=True)
    build.mkdir()
    (session / "workflows" / "wf_fixture.json").write_text(json.dumps(st["workflow"]), encoding="utf-8")
    for i in range(st["extra_workflows"]):
        (session / "workflows" / ("wf_other%d.json" % i)).write_text(json.dumps(st["workflow"]), encoding="utf-8")
    journal = [{"type": "launched"}]
    for s in st["specs"]:
        journal.append({"type": "started", "key": "k-" + s["id"], "agentId": s["id"], "label": s["label"]})
        journal.append({"type": "result", "key": "k-" + s["id"], "agentId": s["id"], "result": "done"})
    journal.extend(st["journal_extra"])
    (wf / "journal.jsonl").write_text("\n".join(json.dumps(j) for j in journal) + "\n", encoding="utf-8")
    for s in st["specs"]:
        if s["id"] in st["no_transcript"]:
            continue
        (wf / ("agent-" + s["id"] + ".jsonl")).write_text("\n".join(json.dumps(r) for r in st["records"][s["id"]]) + "\n", encoding="utf-8")
        (wf / ("agent-" + s["id"] + ".meta.json")).write_text(json.dumps(st["meta"][s["id"]]), encoding="utf-8")
    (build / "roster.json").write_text(json.dumps(st["roster"]), encoding="utf-8")
    (build / "build.json").write_text(json.dumps({"scriptSha256": sha(st["script_on_disk"])}), encoding="utf-8")
    raw = root / "raw.json"
    result = copy.deepcopy(st["workflow"]["result"])
    if st["raw"] == "edited":
        result["rows"] = [{"scenario": "fixture-001", "overall": 5}]
    raw.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    return session, build, raw


def run(st, legacy=False, with_facts=False):
    root = pathlib.Path(tempfile.mkdtemp(prefix="check-eval-run-test-"))
    try:
        session, build, raw = write_fixture(root, st)
        rep, facts = chk.check_run(session, None if legacy else build, None, legacy, LAUNCH, AGENTS,
                                   raw_path=None if legacy else raw)
        return (rep, facts) if with_facts else rep
    finally:
        shutil.rmtree(root, ignore_errors=True)


def no_agents(st):
    st["specs"] = []
    st["roster"] = []


def legacy_unframed(st):
    # The September shape: no labels, no framing, no system prompt record.
    for s in st["specs"]:
        recs = st["records"][s["id"]]
        recs[1]["message"]["content"] = s["prompt"]
        del recs[4]
        del recs[0]
        st["meta"][s["id"]].pop("description", None)
    st["specs"] = [dict(s, label=None) for s in st["specs"]]
    st["workflow"]["result"]["meta"] = {}


def special_cases():
    """Cases that must fail more than one rule, or that run in legacy mode."""
    failures = 0
    rep = run(defect(no_agents))
    empty = [r for r in chk.PER_AGENT_RULES if rep.status[r] != "FAIL"]
    if empty or rep.ok():
        failures += 1
        print("  FAIL  a run with no agent transcripts left these per-agent rules passing: %s" % empty)
    else:
        print("  ok    a run with no agent transcripts fails every per-agent rule")
    rep, facts = run(defect(legacy_unframed), legacy=True, with_facts=True)
    want = {"launch-message": "NOT RECORDED", "system-prompt": "NOT RECORDED", "extra-messages": "PASS",
            "prompt": "NOT RECORDED"}
    wrong = {k: rep.status[k] for k, v in want.items() if rep.status[k] != v}
    roles = sorted(a["role"] for a in facts["agents"])
    if wrong or roles != ["judge", "judge", "preflight", "writer", "writer"] or rep.ok():
        failures += 1
        print("  FAIL  a legacy unframed run: wrong statuses %s, roles %s" % (wrong, roles))
    else:
        print("  ok    a legacy unframed run reads every agent, infers roles, and reports the silences as not recorded")
    return failures


def defect(fn):
    st = clean_state()
    fn(st)
    return st


def drop_agent(st):
    st["specs"] = [s for s in st["specs"] if s["id"] != "a003"]


def duplicate_start(st):
    st["journal_extra"].append({"type": "started", "key": "k-dup", "agentId": "a002", "label": "gen1:C:fixture-001"})
    st["journal_extra"].append({"type": "result", "key": "k-dup", "agentId": "a002", "result": "again"})


def no_return(st):
    st["journal_extra"].append({"type": "started", "key": "k-x", "agentId": "a002", "label": "gen1:C:fixture-001"})


def stranger(st):
    st["roster"] = [r for r in st["roster"] if r["label"] != "gen1:H:fixture-001"]


def with_args(st):
    st["workflow"]["args"] = {"scenarios": ["prd-001"]}


def other_script(st):
    st["script_on_disk"] = SCRIPT + "// edited\n"


def relay_text(st):
    st["records"]["a002"][0]["message"]["content"] = RELAY_HEAD + "\n" + indent("use a workflow for the staged crawl")


def relay_missing(st):
    st["records"]["a004"] = st["records"]["a004"][1:]


def prompt_altered(st):
    st["records"]["a003"][1]["message"]["content"] = TASK_HEAD + "\n" + indent("You are producing a deliberate NEGATIVE CONTROL.\n  Use no specific numbers.\nAlso read AGENTS.md.")


def extra_message(st):
    st["records"]["a002"].insert(2, {"type": "user", "message": {"role": "user", "content": "Also, please mention the template."}})


def instructions_attachment(st):
    st["records"]["a002"].insert(2, {"type": "attachment", "attachment": {"type": "instructions", "files": []}, "rendered": None})


def unknown_attachment(st):
    st["records"]["a004"].insert(2, {"type": "attachment", "attachment": {"type": "brand_new_context"}, "rendered": None})


def offered_tools(st):
    st["records"]["a002"].insert(2, {"type": "attachment", "attachment": {"type": "deferred_tools_delta", "addedNames": ["Read"]}, "rendered": None})


def forbidden_path(st):
    st["records"]["a005"][3]["attachment"]["snapshot"]["cwd"] = "E:/Projects/product-on-purpose/product-lifecycle-templates"


def system_prompt(st):
    st["records"]["a004"][4]["attachment"]["systemPrompt"] = ["You are a helpful assistant."]


def system_prompt_varies(st):
    st["records"]["a002"][4]["attachment"]["systemPrompt"] = ["a different preamble", AGENTS["eval-writer"]["prompt"]]


def transcript_missing(st):
    st["no_transcript"].add("a004")


def system_prompt_missing(st):
    del st["records"]["a002"][4]


def advisor_field(st):
    st["records"]["a004"][5]["advisorModel"] = "claude-fable-5-1"


def advisor_call(st):
    st["records"]["a005"][6]["message"]["content"].append({"type": "server_tool_use", "id": "s1", "name": "advisor", "input": {}})


def writer_tool(st):
    st["records"]["a002"][5]["message"]["content"].append({"type": "tool_use", "id": "t9", "name": "Read", "input": {"file_path": "x"}})


def judge_tool(st):
    st["records"]["a004"][6]["message"]["content"].append({"type": "tool_use", "id": "t9", "name": "WebFetch", "input": {}})


def judge_no_return(st):
    st["records"]["a005"][6]["message"]["content"] = [{"type": "text", "text": "A is best."}]


def wrong_family(st):
    st["records"]["a005"][6]["message"]["model"] = "claude-sonnet-5-5"


def mixed_versions(st):
    st["records"]["a003"][5]["message"]["model"] = "claude-sonnet-5"


def wrong_agent_type(st):
    st["meta"]["a002"]["agentType"] = "workflow-subagent"


def raw_edited(st):
    st["raw"] = "edited"


def incomplete(st):
    st["workflow"]["result"]["meta"]["complete"] = False


def two_records(st):
    st["extra_workflows"] = 1


CASES = [
    ("roster", "an agent missing", drop_agent),
    ("roster", "an agent started twice", duplicate_start),
    ("roster", "an agent that never returned", no_return),
    ("roster", "an agent the roster does not hold", stranger),
    ("roster", "a started agent that left no transcript", transcript_missing),
    ("args-and-script", "args passed", with_args),
    ("args-and-script", "a script that differs from the build", other_script),
    ("launch-message", "a different relayed request", relay_text),
    ("launch-message", "no relayed request", relay_missing),
    ("prompt", "a prompt that differs from the one built", prompt_altered),
    ("extra-messages", "an extra user message", extra_message),
    ("attachments", "an instructions attachment", instructions_attachment),
    ("attachments", "an attachment type off the allowlist", unknown_attachment),
    ("attachments", "a tool offered through a deferred listing", offered_tools),
    ("attachments", "the repository path in an attachment", forbidden_path),
    ("system-prompt", "a system prompt without the role sentence", system_prompt),
    ("system-prompt", "no recorded system prompt", system_prompt_missing),
    ("system-prompt", "two system prompts within one role and model", system_prompt_varies),
    ("advisor", "an advisorModel field", advisor_field),
    ("advisor", "an advisor call", advisor_call),
    ("tools", "a writer tool call", writer_tool),
    ("tools", "a judge tool other than the structured return", judge_tool),
    ("tools", "a judge that never returned a structured answer", judge_no_return),
    ("models", "a judge seat on the wrong family", wrong_family),
    ("models", "one role on two model versions", mixed_versions),
    ("agent-type", "a writer run as the default subagent", wrong_agent_type),
    ("result", "a run that reports itself incomplete", incomplete),
    ("result", "a raw results file that differs from the record", raw_edited),
    ("records", "two workflow records in the session", two_records),
]


def main():
    failures = 0
    rep = run(clean_state())
    if rep.ok():
        print("  ok    clean fixture passes every rule")
    else:
        failures += 1
        print("  FAIL  clean fixture fails: %s" % {k: v for k, v in rep.status.items() if v != "PASS"})
        for k, d in rep.details.items():
            for line in d:
                print("        %s: %s" % (k, line))
    failures += special_cases()
    for rule, desc, fn in CASES:
        rep = run(defect(fn))
        others = sorted(k for k, v in rep.status.items() if v != "PASS" and k != rule)
        if rep.status[rule] == "FAIL" and not others and not rep.ok():
            print("  ok    %-16s fails on %s" % (rule, desc))
        else:
            failures += 1
            print("  FAIL  %-16s did not fail cleanly on %s: %s, others failing %s" % (rule, desc, rep.status[rule], others))
    print()
    if failures:
        print("FAIL  %d of %d self-test case(s) failed" % (failures, len(CASES) + 3))
        return 1
    print("OK  the clean fixture passes, the two special cases hold, and each of %d single defects fails exactly its rule" % len(CASES))
    return 0


if __name__ == "__main__":
    sys.exit(main())

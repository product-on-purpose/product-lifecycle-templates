---
title: "Efficacy evals"
---

# Efficacy evals

**The attempt to replace this library's argued quality claim with a measured one.**

Every check in `tools/` proves something about **form**: that a bundle has its files, that its citations
resolve, that its numbers match the tree. None of them tests **function**. A bundle can pass all eleven
gate checks and still produce a worse document than a competent practitioner would write freehand. That
question is what lives here.

## Read this before reading a number

[`docs/internal/eval-protocol.md`](../docs/internal/eval-protocol.md) states what the eval measures, what
it refuses to claim, and eight ways the number could be wrong. It was written **before** the first number
existed, deliberately, so the protocol could not be tuned to a result it had already seen.

The short version of the honest scope: this measures whether **an LLM** drafts a better document with the
bundle than without it, scored by **blinded LLM judges**. It says nothing about human authors and nothing
about business outcomes. A sentence like "templates make your documents better" is not a claim this
evidence supports.

## The four arms, and why the last two exist

The treatment arm gets the template and guide. The control arm gets a strong generic instruction and none
of this library. **The hollow arm gets the template filled with fluent, generic, low-information filler.**
**The matched treatment arm gets the template, the guide, and the identical generic instruction the control
gets.**

The matched arm was added on 2026-08-08 because the pilot did not have one, and without it the pilot's
headline number could not be attributed to anything. The two arms differed in whether they had a template
**and** in whether they had been given any general writing advice, so a gap between them could be caused
by either. Matching that instruction is now enforced byte-for-byte by
[`tools/check-eval-arm-parity.py`](../tools/check-eval-arm-parity.py) in CI, because two hand-maintained
copies of one paragraph is the shape that has drifted every previous time this repository has held one
fact in two places.

If judges score the hollow arm anywhere near the treatment arm, the instrument is measuring shape rather
than substance, and **no number may be published** until the rubric and probes are tightened. Running that
check, and publishing its result even when unflattering, is more persuasive than any headline gap, because
it is the evidence that the authors attacked their own number first.

## Inventory

- [`scenarios/`](scenarios/) - the input briefs. Each is authored from the document type's description
  alone, by an agent instructed not to open this library's templates, so a brief cannot be shaped like the
  thing it is meant to test. Each carries retrieval probes, and deliberate distractor facts unless a review run
  removed them. A probe score is the share of a scenario's own probes that a document answers
- [`rubrics/`](rubrics/) - per-type scoring criteria, split into **rubric criteria** derived from the
  bundle's own guide and **held-out criteria** that appear in neither the template nor the guide. The split
  is the circularity control: a large rubric gap beside a null held-out gap means the template is teaching
  its own rubric rather than teaching the document
- [`harness/`](harness/) - the runner, both versioned arm prompts, the build step, the launcher, and the
  interval analysis. The prompts are public so that anyone who thinks either arm was favoured can say which
  sentence favoured it. Since harness version 2 ([ADR 0096](../docs/internal/decisions/0096-the-eval-harness-controls-every-agents-inputs.md)),
  [`build-run.mjs`](harness/build-run.mjs) embeds each role's inputs in the run script,
  [`eval-agents.json`](harness/eval-agents.json) defines the two tool-less agent types, and
  [`run-eval.mjs`](harness/run-eval.mjs) launches a run and checks it with
  [`tools/check-eval-run.py`](../tools/check-eval-run.py).
  [`analyze.mjs`](harness/analyze.mjs) sits outside the runner because workflow scripts may not call
  `Math.random`, and it resamples **scenarios** rather than rows: three judges scoring one document are
  not three independent observations
- [`results/`](results/) - raw runs, kept. Nulls and negatives are published here alongside anything good.
  **A superseded result is annotated, never deleted**: the [pilot](results/2026-08-08_pilot.md) carries a
  banner withdrawing its headline finding and points at the
  [matched re-run](results/2026-08-08_matched-rerun.md) that withdrew it
- [`reviews/`](reviews/) - blind review runs, which check the scenarios' keys rather than measure a template. The
  launcher publishes a review run's raw rows, check report and provenance record here only when its check passes.
  From the repository root, `node evals/harness/review-report.mjs NAME` turns them into key changes under the rules
  in [the blind review plan](../docs/internal/eval-blind-review-plan.md), section 5. It refuses a run whose input
  files have changed since its ballot was built, so the plan's section 10 records each run's outcome
- [`usage-log/`](usage-log/) - **empty, and honestly so.** EV-3 feedback records written by
  [`plt-grade-doc`](../skills/plt-grade-doc/), or by `plt-grade-engineering-doc`, which is generated from it, after it grades a real document for a real person: type,
  date, scores and five answers, **never the document**. Separate from `results/` on purpose, and a
  usefulness average from it is not an efficacy number. The first file here is the roadmap's M3 exit
  criterion
- [`skill-triggers/`](skill-triggers/README.md) - **not an efficacy eval.** It checks whether a fresh agent loads
  the right skill for 53 short requests, which is what a skill description change can break. It runs at a release
  that changes a description, and none of its numbers says anything about document quality

## Running it

```
node evals/harness/run-eval.mjs --out 2027-01-15_smoke --smoke
node evals/harness/run-eval.mjs --out 2027-01-15_two-scenario --scenarios prd-001,prd-002
```

Run it from a plain terminal, from a clean checkout. The launcher builds the run script and starts a headless Claude
Code session in an empty folder. The advisor, user settings, instruction files, auto-memory, MCP servers and skills
are switched off. The session has the Workflow tool, plus Read, which Workflow needs to load the script and the
session must not call. The launcher then waits for the run. The wait is eight hours by default, and `--timeout-minutes` can set a
shorter one. It then runs the transcript check on the staged rows. Once it has reserved the run's name, it writes a
provenance record even when the launch fails, and a check report whenever the check runs. A bad option stops it
before the reservation, with nothing written. It publishes the raw rows beside them only when the session reports
success, the check passes, and the rows hold none of this machine's known paths and ids, agent ids included;
otherwise they stay in `_local/eval-runs/`. The scan looks for those known strings, in the rows' text and in every
string they parse to, and for the value of a removed email variable. It does not look for any other email address.
When no session folder exists, there is nothing to check, and the provenance record names the reason. It also
records how the session says it ended: its result subtype, named only when it is on the CLI's own list, its error
flag and its turn count, without the session's own text. A run whose check fails is void, and
`analyze.mjs` refuses it, as it refuses a smoke run and a run the launcher voided. A smoke run writes into the gitignored
`_local/eval-runs/`, because it tests the launcher and measures nothing. A measured run uses the 900-word cap and an
even number of drafts per arm, and the launcher refuses anything else.

Two things come before any measured run. **First, a smoke run that passes.** The first, on 2026-12-04, set three
values in the launch policy in [`harness/launch.json`](harness/launch.json): a headless session relays no launch
sentence, an agent's session context must be empty (every agent in that run carried one, and the check admits an
agent without one), and the launching session gets a runtime reminder naming the tools its agents used. A second smoke run under that policy passed on 2026-12-05. The policy stays
provisional until it says `"provisional": false`, and while it is, the launcher refuses every run but a smoke run
or a review run. On
2026-12-05 the maintainer decided to keep it provisional until the four problems below are fixed. **Second, the
four known problems** that
[the fix plan](../docs/internal/eval-harness-fix-plan.md) names K1 to K4: scenario keys, gate calculations, the
probe measure and the blind author. K1, the scenario keys, is fixed. Each of the others blocks a sixth run.

**The blind review run, for K1.** Changing a scenario key changes the scoring instrument, and protocol section 6
lets only a blind author do that. A review run gives the job to isolated reviewers:
`node evals/harness/run-eval.mjs --review --out NAME` builds and launches one. Each reviewer runs as a judge
does, with no tools, and receives a catalog entry, a writer brief, the probe questions and the brief's facts. A
separate checker per seat and scenario, under the same isolation, sees each key beside its brief and says whether
the brief fully supports it. Their answers come back in a list of their own, `checks`, beside the reviewers'
`rows`. The check judges a review run as if the launch policy were final, and the launcher publishes both lists to
`evals/reviews/`. Then `node evals/harness/review-report.mjs NAME` admits the run only when its launch record,
its check and its raw digest all pass, and applies the rules fixed in
[the blind review plan](../docs/internal/eval-blind-review-plan.md), section 5. Rule R8 removes a probe when two
of its three checkers find its key not fully supported. **One review run has launched,
[`2026-12-07_k1-review`](reviews/), and it was admitted.** It passed all 14 rules of the check on its first attempt.
Its rules remove 10 of the 30 probes and 4 distractors, and each of the three K1 disputes reaches an outcome under a
rule. The plan's section 10 records the outcome probe by probe. **The removals were applied on 2026-12-26, which
closes K1.** The scenarios now hold two to five probes, and `prd-001` and `incident-postmortem-001` hold no
distractor. The six files as the ballot read them are kept in
[`harness/fixtures/k1-ballot/`](harness/fixtures/k1-ballot/), and a test holds today's files to them.
The maintainer accepted the plan's five decisions on 2026-12-06, and two more Codex reviews preceded the launch.
The web-enabled
`blind-probe-author` is still not isolated (K4b), so it must not author or change any scoring instrument.

The old instruction, a hand-typed `Workflow` call on `output-eval.workflow.mjs`, no longer works. The source
harness refuses to run unbuilt, because a run started from a working session hands every agent that session's
context, which is what voided the 2026-09-03 and 2026-10-23 runs' isolation.

It is deliberately **not** wired into CI. A judged eval is expensive and non-deterministic, and a
non-deterministic check that blocks a merge teaches people to re-run until it passes. Regression use comes
later, against a recorded baseline and an interval rather than a point estimate.

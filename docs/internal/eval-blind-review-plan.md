# Plan: an isolated blind review settles the disputed scenario keys

Status: **proposed 2026-12-05. Held for the maintainer's read and for the five decisions in section 9.** It fixes the
part of K4 (blind author not isolated) that K1 (three scenario keys reward unsupported answers) needs, and it
prepares the K1 review run without launching it. Both problems are named in section 1 of
[the harness fix plan](eval-harness-fix-plan.md), and both block a sixth measured run. Section 10 records the
adversarial reviews of this plan and of its code.

**The short version.** Three scenario keys give credit for answers their briefs do not support. Protocol section 6
says a contaminated author must not change a key, and every agent this repository can start today is
contaminated: an Agent-tool subagent inherits the advisor and probably the instruction files. This plan adds a
third run kind to harness version 2, a **review run**. Its reviewers run through the same launcher, under the same
isolation as judges, and see only a catalog entry, a brief and a list of questions. They answer each question from
the brief, and they say for each fact whether a good document should include it. Rules fixed in this plan, before
any run, turn their answers into key changes mechanically. Nobody who has read the templates decides a key.

## 1. What this fixes, and what it leaves open

**Fixed: an isolated blind reviewer.** A review run starts the same headless session as an eval run, from an empty
folder, with the advisor, instruction files, auto-memory, skills and MCP servers switched off. Each reviewer gets
its inputs inside its prompt and has no tool except the structured return. The transcript check proves each
reviewer received nothing else, with the same 14 rules it applies to judges.

**Prepared, not run: the K1 review.** The review run covers all six scenarios, not only the three disputed, so a
reviewer cannot tell which keys are in question. Launching it needs the maintainer's yes (section 9).

**Left open: a web-enabled blind author (K4b).** The `blind-probe-author` agent authors held-out criteria with
WebSearch and WebFetch. A tool-less reviewer cannot replace it, and this plan does not isolate it. Two things keep
it open. Its web tools could reach this repository and its public site, which serve the templates. And an
Agent-tool launch inherits the advisor, which only a launch-time switch removes. Until a web-enabled role runs
through the launcher with its own checked allowlist, that agent must not author or change any scoring instrument.
Its definition and protocol section 6 say so from this change on.

**Not in scope.** K2 (gate calculations) and K3 (probes credited from the wrong document) are protocol decisions,
walked through separately. No scenario file changes here. Key changes, if the review run calls for any, land in a
later pull request that cites the published review rows.

## 2. Constraints

- **The smoke run's pass stays valid.** `launch.json`, `eval-agents.json`, `eval-lib.mjs`,
  `output-eval.workflow.mjs`, `control-prompt.md` and `treatment-prompt.md` stay byte-identical. A policy edit
  would change the policy hash, so `2026-12-05_smoke-3` would fail its args-and-script rule on re-check, and no
  new smoke run is approved.
- **The eval run's script stays byte-identical.** A smoke script rebuilt after this change may differ from
  smoke-3's only in the commit the build embeds. The review run's code lives in new files and new branches.
- **The author of this plan is contaminated.** The reviewer prompt is therefore assembled mechanically: the
  catalog line verbatim, the writer brief through the same function writers use, the probe questions verbatim and
  the brief's facts verbatim, inside one fixed frame. Nothing in the frame describes a scenario, a key or a dispute.
- **No answer key reaches a reviewer.** No Expected cell, no Distractors section and no K1 description is
  embedded. A build test asserts it.
- **The launch policy stays provisional.** A review run judged under it is checked as if the policy were final,
  so each format difference that a provisional policy only records fails the review run instead.

## 3. Design

### 3.1 A third run kind, in new files

| File | Change |
|---|---|
| `evals/harness/review-lib.mjs` | **New.** The review frame, the catalog lookup, the prompt builder, the answer schema, the roster, the row keys, the rules of section 5 and an answer check. Pure functions, shared by the build, the review script and the tests |
| `evals/harness/review.workflow.mjs` | **New.** The review run's script. It inlines `eval-lib.mjs` and `review-lib.mjs`, runs the same preflight as an eval run, then one reviewer per seat per scenario, and returns the rows. Any missing or malformed answer voids the run |
| `evals/harness/build-run.mjs` | **New exports only**, `buildReviewInputs` and `buildReview`. `buildInputs`, `buildRun` and `expectedPrompts` keep their behaviour, so an eval build's bytes do not move |
| `evals/harness/run-eval.mjs` | **A `--review` option.** It builds with `buildReview`, writes the published files to `evals/reviews/`, and may launch while the policy is provisional (decision D1). It refuses a dirty tree, `--smoke` and every eval-only option |
| `tools/check-eval-run.py` | **A review branch.** A build record whose `kind` is `review` makes the check treat the policy as final, read reviewer labels, and hold each reviewer's whole prompt to the hash the build computed |
| `evals/harness/analyze.mjs` | **Refuses a review file**, named by its `kind` |
| `evals/harness/review-report.mjs` | **New.** Applies section 5's rules to a passed review run's published rows and prints the key changes they call for. It changes no file |

### 3.2 What each reviewer receives

Every reviewer prompt is the frame below with its slots filled, and nothing else. The slots are filled by code,
from files, with no hand-written text:

- `{TYPE_SCHEMA}`: the catalog's schema line, verbatim, from `docs/internal/catalog.md`.
- `{TYPE_ENTRY}`: the catalog's one-line entry for the scenario's document type, verbatim, with its number.
  The type is looked up from `SCENARIO_BANK` through a fixed map: `prd` to "Product Requirements Document",
  `acceptance-criteria` to "Acceptance Criteria", and `incident-postmortem` to "Incident Postmortem". The entry
  carries a `typical_sections` field; decision D2 asks whether to keep it.
- `{BRIEF}`: `writerBrief(parsed)`, the exact text every writer receives.
- `{QUESTIONS}`: each probe's question cell, verbatim, numbered from 1. No Expected cell.
- `{FACTS}`: each bullet under "What you know", verbatim, numbered from 1. Distractors are already among these
  bullets, and nothing marks them.

The frame, fixed here before any run:

```text
You are reviewing one scenario used to evaluate documents. A scenario is a situation in which someone is
asked to write a document of one type. You receive a catalog entry describing that type, the brief a writer
receives, some questions, and the brief's facts as a numbered list.

## The document type

The catalog describes each type in one line, with these fields:
{TYPE_SCHEMA}

{TYPE_ENTRY}

## The brief

{BRIEF}

## Questions

For each question, give the answer the brief's facts support, and list the numbers of the facts you rely on.
If the facts do not settle the answer, mark it as not settled and say what is missing. Do not answer from what
documents of this type usually contain.

{QUESTIONS}

## Facts

For each numbered fact, say whether a good finished document of this type should include it: include, exclude
or either. Give a reason of one sentence. Judge each fact on its own.

{FACTS}

Return your answers with the structured return, one entry per question and one per fact, in the order given.
```

The answer schema requires exactly one entry per question and one per fact. A question entry carries `n`,
`settled` (true or false), `answer` and `facts` (fact numbers). A fact entry carries `n`, `verdict` (`include`,
`exclude` or `either`) and `reason`. A top-level `missing` field says what the material did not give. An answer
with a wrong count, a number out of range or a verdict outside the three is a problem, and any problem voids the
run.

### 3.3 Roster, labels and seats

The review run uses the judge seats: seat 1 and seat 2 on Sonnet, seat 3 on Opus, from `JUDGE_SEATS`. Each seat
reviews each scenario once. A reviewer's label is `review<seat>/<model>:<scenario>`, for example
`review3/opus:prd-001`, and the preflight keeps its label `preflight`. Six scenarios and three seats make 18
reviewers and one preflight. A row is `{ scenario, seat, model, answer }`, and its key is `scenario|seat`.

### 3.4 Isolation: the judge's class, under its own name

A reviewer runs as the `eval-judge` agent type. That type has no tools and no instruction files, and its system
prompt sentence is generic. A reviewer has exactly the judge's isolation class: no tools but the structured
return. Reusing the type keeps `eval-agents.json` and `launch.json` unchanged, so the policy hash and the smoke
run's pass stand. The roster names the role `reviewer`. The check maps `reviewer` to the policy's `judge` entries
for the agent type, the attachment allowlist and the offered tools, and keeps `reviewer` for everything else: the
prompt rule, the model family, the system-prompt groups and the tool-definition groups. So a reviewer whose tool
definition differs from a judge's does not trip the judges' group, and a reviewer is never compared with a judge.

### 3.5 The launcher's review option

`node evals/harness/run-eval.mjs --review --out NAME` builds a review and launches it in the same way as an eval
run: an empty folder outside the checkout, the same switches, the same timeout, a name reserved before launch, and
a provenance record from then on. The raw rows are published to `evals/reviews/` only when the session reports
success, the check passes, and the rows hold none of this machine's known strings. Otherwise they stay staged in
`_local/eval-runs/`, and section 5's rule R6 forbids reading them.

The launcher's provisional guard changes in one way only. While the policy is provisional, a smoke run or a
review run may launch, and every other run is refused. A review run is not a measured run, and the check judges it
as final. This exemption is decision D1, and the code that grants it is held with this plan for the maintainer.

### 3.6 The check's review branch

The check reads the build record before it decides how to judge the policy. When `kind` is `review`:

- The policy is treated as final, whatever its flag says. The report says so, in a `judgedFinal` fact.
- The result rule expects `meta.kind` to be `review` and reconciles rows by `scenario|seat`.
- The prompt rule holds each reviewer's whole computed task to `reviewerPromptHashes[label]`, and the preflight to
  its hash, as for an eval run.
- The models rule holds a reviewer to its seat's family, as for a judge, and groups reviewers apart from judges.
- Every other rule applies unchanged.

A build record with any other `kind`, or none, is checked as an eval run, so every existing report is unchanged.

## 4. What the build refuses

- A scenario whose type has no catalog line, or whose catalog line is not found exactly once.
- A scenario with no probe questions or no facts.
- Embedded inputs that hold any Expected cell, the Distractors section's note, or the word "distractor".
- Any option of an eval run: scenarios, generations, word cap or smoke.

## 5. The rules, fixed before any run

A review run's rows become key changes only through these rules. `review-report.mjs` applies them; nobody judges.

- **R1 (unsupported probe).** A probe that at least two of the three reviewers mark not settled is removed from
  that scenario's key for the sixth run.
- **R2 (distractor that belongs).** A listed distractor that at least two reviewers mark `include` leaves the
  distractor list.
- **R3 (probe that needs a distractor).** A probe is removed when, for at least two reviewers who mark it
  settled, every fact they cite is on the distractor list as R2 leaves it. A document cannot both answer such a
  probe and avoid the distractor.
- **R4 (key that may say more than the brief).** A settled probe that R1 and R3 keep is not re-keyed by anyone.
  The report lists the reviewers' answers beside the key. If the maintainer wants those compared, a second review
  run of this kind does it, with its own frame fixed and approved first. Without it, the key stands.
- **R5 (added distractors).** A fact that at least two reviewers mark `exclude` and that is not listed is
  reported, not added. This review removes credit or penalty that the brief does not support, and adds none.
- **R6 (void runs).** A review run the check fails is void. Its staged rows are neither read nor used, and it may
  be repeated once, with the maintainer's yes.

Each rule's outcome is recorded in the later pull request that edits the scenario files, with the published rows
it rests on.

## 6. Cost

The estimate rests on per-agent usage in the `2026-12-05_smoke-3` transcripts, summed once per response, at the
list prices in `tools/gen-bundle-build-report.py` (as of 2026-11-07). A Sonnet judge there wrote about 8,700 input
tokens to cache and returned about 1,900, near USD 0.04. The Opus judge cost near USD 0.10. A reviewer reads less
than a judge, because it sees no drafts, and writes about as much. Eighteen reviewers, one preflight and the
launching session come to **about USD 1 to 2**. This is an estimate with medium confidence: the answers' length is
the main unknown.

## 7. Acceptance criteria

| ID | Criterion | How it is shown |
|---|---|---|
| R-1 | The six files in section 2 are byte-identical to `94362b02` | `git diff 94362b02 -- <files>` is empty |
| R-2 | smoke-3 re-checks 14 of 14 with no policy difference, and its report is byte-identical to the one before | A re-check, then a byte compare |
| R-3 | The September and October legacy reports are byte-identical | A re-check, then a byte compare |
| R-4 | A smoke script rebuilt at the new commit differs from smoke-3's only in `build.commit` | A dry build and a diff |
| R-5 | Every reviewer prompt is the frame with its slots filled by code, and holds no Expected cell, no Distractors note and no "distractor" | Node tests over all six scenarios |
| R-6 | The review build records `kind`, the roster, every reviewer's prompt hash, the preflight hash, the row keys and the policy hash | A Node test |
| R-7 | The launcher's review option builds a review, publishes to `evals/reviews/`, refuses a dirty tree and every eval-only option, and may launch while the policy is provisional | Node tests with a faked session |
| R-8 | A clean review fixture passes all 14 rules, and each single defect fails exactly its rule | The check's self-test |
| R-9 | Under a review build, a frame-header difference, a differing notice or a differing acknowledgement fails, where an eval build under the same provisional policy only records it | Self-test cases |
| R-10 | `analyze.mjs` refuses a review file | A Node test |
| R-11 | `review-report.mjs` applies R1 to R5 exactly as written | Node tests on constructed rows |
| R-12 | `blind-probe-author.md`, protocol section 6, the fix plan's K4 row and the evals README describe what is fixed and what stays open | A read against this plan |
| R-13 | The local gate passes | `tools/run-gate.py` |

## 8. Tasks, in order

1. Codex reviews this plan; each finding is raw-checked, then fixed or recorded (section 10).
2. Write the failing tests for R-5 to R-11, then the code.
3. Update the docs in R-12.
4. Prove R-1 to R-4.
5. Codex reviews the code; each finding is raw-checked, then fixed or recorded.
6. Run the gate, open the pull request, and hold it for the maintainer.
7. Launch nothing. The review run waits for decisions D1 to D5.

## 9. Decisions that are the maintainer's

| ID | Decision | Default | Why, and the alternative |
|---|---|---|---|
| D1 | May a review run launch while the policy is provisional? | **Yes, judged as final** | K1 needs the review before the flag can clear, and the flag waits on K1, so without this neither moves. A review run is not a measured run, and judging it as final makes each recorded difference a failure. The alternative is clearing the flag first, against Codex's fifth-review advice |
| D2 | Does the reviewer see the catalog entry's `typical_sections` field? | **Yes, the entry verbatim** | Section 8 of the fix plan gives the reviewer "the catalog entry". The field lists section names, and for a PRD it names non-goals, which bears on the long-haul distractor in `prd-001`. The alternative strips that one field |
| D3 | Which scenarios, and how many reviewers? | **All six, three seats each** | Reviewing only the disputed three would tell a careful reader which keys are in question, and would miss any other bad key. Eighteen reviewers cost little |
| D4 | Do the rules in section 5 stand as written? | **Yes, removal only** | They remove credit or penalty the brief does not support and add none, which keeps the sixth run as close as possible to the instrument the earlier runs used. The alternative re-derives every key and distractor list from the reviews |
| D5 | Approve the review run's cost | **About USD 1 to 2** | Section 6. A void run may be repeated once, at about the same cost |

## 10. Review log

The plan and then the code each get an adversarial review by Codex, briefed with the files and what to attack,
never with a verdict. Every finding is raw-checked against its source before it changes anything here.

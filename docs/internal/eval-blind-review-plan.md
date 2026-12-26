# Plan: an isolated blind review settles the disputed scenario keys

Status: **proposed 2026-12-05. The maintainer answered the five decisions in section 9 on 2026-12-06 with the
defaults, so the key check of decision D4 is added (section 3.7, rule R8), and the review run launches after one
adversarial review of the key check and the round-3 fixes.** It fixes the part of K4 (blind author not isolated)
that K1 (three scenario keys reward unsupported answers) needs, and it prepares the K1 review run. Both problems are named in section 2 of
[the harness fix plan](eval-harness-fix-plan.md), and both block a sixth measured run. Section 10 records the
adversarial reviews of this plan and of its code.

**The short version.** Three scenario keys give credit for answers their briefs do not support. Protocol section 6
says a contaminated author must not change a key, and every agent this repository can start today is
contaminated: an Agent-tool subagent inherits the advisor and probably the instruction files. This plan adds a
third run kind to harness version 2, a **review run**. Its reviewers run through the same launcher, under the same
isolation as judges, and see only a catalog entry, a brief and a list of questions. They answer each question from
the brief, and they say for each fact whether a good document should include it. Separate checkers, under the same
isolation, see each key beside its brief and say whether the brief fully supports it. Rules fixed in this plan,
before any run, turn both sets of answers into key changes mechanically. Nobody who has read the templates decides
a key.

## 1. What this fixes, and what it leaves open

**Fixed: an isolated blind reviewer.** A review run starts the same headless session as an eval run, from an empty
folder, with the advisor, instruction files, auto-memory, skills and MCP servers switched off. Each reviewer gets
its inputs inside its prompt and has no tool except the structured return. The transcript check applies the same
14 rules it applies to judges, judges the policy as final, and adds three review checks: each reviewer's whole
task matches the hash the build computed, its offered schema matches its scenario's, and each row's answer is
that reviewer's own accepted return.

**What the check does not prove.** The review run inherits the limits the harness fix plan records for every run
kind (section 1a below). The check compares runtime text within a group of agents, so a sentence added to every
member of a group would pass. And a reviewer whose first structured return is rejected sees the runtime's error
text before its accepted return. The isolation claim is therefore this: no reviewer received a file, a tool, an
instruction file or the advisor, and every reviewer received the same runtime text as the others in its group.

### 1a. Limits inherited from harness version 2

Codex's review of this plan found three channels the check does not close. The harness fix plan already records
each as a known limit of version 2, in its section 6 and in the limits list after its fifth review pass. They
apply to a review run exactly as to an eval run:

- **Common runtime text.** System prompts are compared within a group, not pinned to an approved text, so "equal
  additions to every prompt of a role" pass. A tool definition is compared within a group too. For reviewers this
  plan adds one pin: each offered answer schema must equal the one the build recorded for that scenario.
- **A rejected structured return.** The runtime may reject a malformed return and send its error text back. The
  check trusts the runtime's error flag on a rejection and compares that text with nothing.
- **The date attachment.** An allowed attachment is checked by its type and its own keys. Rendered text inside
  it is not read.
- *(Added 2026-12-07, from Codex's fifth review.)* **The wire request's blob.** Each wire request stores a blob
  record whose message holds the request's environment section, with the system role. The check does not read that
  text, so text placed in a blob passes, as it would inside the date attachment. Nor does it read a wire shape's
  fields other than its system prompt and tools. A review run's check refuses a message on every other record type
  that no rule reads as one (section 10, round 5).

A review run does not make these worse, and this plan does not fix them. Fixing them would mean pinning runtime
text the runtime controls, which is harness work of its own.

**Prepared, not yet run: the K1 review.** The review run covers all six scenarios, not only the three disputed, so a
reviewer cannot tell which keys are in question. The maintainer approved it on 2026-12-06 (section 9). **Without a
key check, the rules might not settle every K1 dispute.** Section 1b walks each one through rules R1 to R7, which is
why decision D4 added the key check, and section 1c predicts what the key check removes.

**Run once, 2026-12-07, and admitted.** The review run `2026-12-07_k1-review` launched on the maintainer's go from
a clean tree at `8c5743c1`. It passed all 14 rules of the check on its first attempt, and `review-report.mjs`
admitted it. The rules remove 10 of the 30 probes and 4 distractors, and each of the three K1 disputes reaches an
outcome under a rule. No key has changed yet: the edits land in a later pull request (section 5). Section 10
records the outcome probe by probe.

### 1b. What the rules can settle for each K1 dispute

This walk reads the disputes as the harness fix plan's section 2 states them, and each scenario's facts and
distractor list. It predicts how reviewers will answer, so it is an inference, with the confidence marked.

- **`prd-001`, probe 1 (is the long-haul division in scope?) against distractor fact 8 (the long-haul
  division).** Likely settled either way (medium-high confidence). Two settled reviewers who cite fact 8 remove
  the probe under R3. Two `include` votes on fact 8 remove the distractor under R2. Either ends the collision. It
  stays open only if neither happens, which needs two reviewers to answer without citing the only fact about it.
- **`incident-postmortem-001`, probe 4 (who decides whether the migration timeline changes?) against distractor
  fact 9 (the migration).** May stay open (medium confidence). Fact 11 says the VP of Payments Ops *wants to know*
  within 48 hours. A reviewer who answers "the VP, within 48 hours" from fact 11 alone cites no distractor, so R3
  does not fire. If fact 9 also keeps its distractor place, the probe stands, still colliding. Two reviewers who
  mark it not settled, because the brief never says who decides, remove it under R1. The key's word "decides" is
  never compared with the answers, under R4.
- **`acceptance-criteria-002`, probes 1 and 2 (what happens on no response, and is there a small-purchase
  threshold?).** Likely stays open (high confidence). Facts 2, 3 and 5 say both are undecided. The frame tells a
  reviewer that "not yet decided" is a settled answer when the facts say so, which Codex's finding 2b asked for.
  So two faithful reviewers answer "settled: not yet decided", cite ordinary facts, and no rule fires. Both probes
  then stand, with keys that name one decision.

The frame change and R4 were each right alone: the first keeps a valid "cause unconfirmed" probe from being
removed, and the second keeps a reader who has seen the answers from choosing which keys to revisit. Together they
leave a key that names a decision the brief leaves open with nothing to remove it. Only a rule that reads the key
can. Decision D4 offers one, fixed before any run.

**Left open: a web-enabled blind author (K4b).** The `blind-probe-author` agent authors held-out criteria with
WebSearch and WebFetch. A tool-less reviewer cannot replace it, and this plan does not isolate it. Two things keep
it open. Its web tools could reach this repository and its public site, which serve the templates. And an
Agent-tool launch inherits the advisor, which only a launch-time switch removes. Until a web-enabled role runs
through the launcher with its own checked allowlist, that agent must not author or change any scoring instrument.
Its definition and protocol section 6 say so from this change on.

**Not in scope.** K2 (gate calculations) and K3 (probes credited from the wrong document) are protocol decisions,
walked through separately. No scenario file changes here. Key changes, if the review run calls for any, land in a
later pull request that cites the published review rows.

### 1c. What the key check is predicted to remove (added 2026-12-06)

Rule R8 removes a probe when two of its three checkers say the brief does not fully support the key (section 3.7).
This walk reads every key in the bank against its brief, as section 1b did for the disputes. It is the
contaminated author's prediction, not a rule, and only the run decides. Each row marks its confidence.

**The key check is likely to reach beyond the three disputes.** Six keys ask a document to supply something the
brief leaves open: a decision, an owner, a stop condition or a remedy. R8 is likely to remove those six, and three
more could go either way. So the sixth run may score 21 to 24 probes instead of 30, and `acceptance-criteria-002`
may keep two of its five. Section 5 already names what a key change of that size needs first: a scoring contract
that reads the probe count from the scenario, and an updated collision list. `incident-postmortem-001`'s probe 4 is
one of the three that could go either way, so that dispute may still stand.

| Scenario | Probe | Prediction |
|---|---|---|
| `acceptance-criteria-002` | 1, no response by the timeout | Removed (high). The brief says no answer is agreed, and the key picks auto-deny |
| `acceptance-criteria-002` | 2, a small-purchase threshold | Removed (high). The brief gives Finance's and the CS lead's positions and no decision |
| `acceptance-criteria-002` | 5, what is out of scope | Removed (medium-high). Nothing in the brief puts the age gate out of scope |
| `prd-001` | 2, a stop condition | Removed (medium-high). The brief names no stop condition, and the key asks for one |
| `prd-001` | 5, who owns the rest-day rule | Removed (medium-high). The brief says managers want the rule respected and names no owner |
| `prd-002` | 3, the budget gap and its remedy | Removed (medium-high). The gap follows from two facts, and the remedy the key names does not |
| `incident-postmortem-001` | 4, who decides about the migration | Either way (medium). The brief says the VP wants to know, and the key says the VP decides |
| `prd-001` | 3, the riskiest dependency | Either way (medium). Both integrations are facts, and which carries most risk is a judgment |
| `prd-002` | 5, which EHR system | Either way (medium). The brief asks the writer to pick a side, and the key names one |
| `prd-001` | 1, the long-haul division | Stands (medium-high). The facts exclude the division, and "last-mile" is the key's own word |
| `acceptance-criteria-001` | 2, estimated authorizations | Stands (medium). The key asks for a treatment without naming one, and the brief flags the case |
| Every other probe, 19 in all | | Stands (high). Each key restates a fact, or says that an open matter is open |

**Outcome, 2026-12-07.** The checkers' counts match every row above that predicts a result. Each of the six
predicted removals drew at least two "not fully supported" votes of three. Of the three either-way rows,
`incident-postmortem-001` probe 4 drew two votes, `prd-002` probe 5 three and `prd-001` probe 3 one. The two
"stands" rows and the 19 others drew none. R8 is named as the removing rule only for `acceptance-criteria-002`
probes 1 and 2, because the report lists a probe under R1 when both rules remove it. The run leaves 20 probes, one
fewer than the predicted 21 to 24. R1 removed two probes that the checkers would have kept: `prd-001` probe 3, with
one checker's vote, and `acceptance-criteria-001` probe 2, with none. Section 1b's high-confidence prediction held
as well. No reviewer marked either disputed `acceptance-criteria-002` probe not settled, so without the key check
both would stand. Section 10 gives every count.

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
| `evals/harness/build-run.mjs` | **New exports only**: `buildReviewInputs`, `buildReview` and `checkProbeColumns`. `buildInputs`, `buildRun` and `expectedPrompts` keep their behaviour, so an eval build's bytes do not move |
| `evals/harness/run-eval.mjs` | **A `--review` option.** It builds with `buildReview`, writes the published files to `evals/reviews/`, and may launch while the policy is provisional (decision D1). It refuses a dirty tree, `--smoke` and every eval-only option. One resolved flag chooses the guard, the builder and the output folder, so no path builds an eval script under the review exemption |
| `tools/check-eval-run.py` | **A review branch.** A build record whose `kind` is `review` makes the check treat the policy as final, read reviewer labels, hold each reviewer's whole prompt to the hash the build computed, pin each reviewer's answer schema to its scenario's, and hold every row's answer to that reviewer's own return (section 3.6) |
| `evals/harness/analyze.mjs` | **Refuses a review file**, named by `raw.meta.kind` |
| `evals/harness/review-report.mjs` | **New.** Admits a review run only when its launch record, its check and its raw digest all pass, holds every input file to the digest the ballot was built from, then applies section 5's rules to each scenario and prints the key changes they call for. It changes no file |
| `evals/harness/review.test.mjs` | **New.** The Node tests for R-5, R-6 and R-11, run in CI beside the eval harness tests |

### 3.2 What each reviewer receives

Every reviewer prompt is the frame below with its slots filled, and nothing else. The slots are filled by code,
from files, with no hand-written text:

- `{TYPE_SCHEMA}`: the catalog's schema line, verbatim, from `docs/internal/catalog.md`.
- `{TYPE_ENTRY}`: the catalog's one-line entry for the scenario's document type, verbatim, with its number.
  The type is looked up from `SCENARIO_BANK` through a fixed map: `prd` to "Product Requirements Document",
  `acceptance-criteria` to "Acceptance Criteria", and `incident-postmortem` to "Incident Postmortem". The entry
  carries `typical_sections`, `methodology` and `notes` fields that describe what such documents usually hold.
  Decision D2 asks whether to send the entry verbatim, without `typical_sections`, or as its name and purpose
  only. The code sends it verbatim until D2 is answered.
- `{BRIEF}`: `writerBrief(parsed)`, the exact text every writer receives.
- `{QUESTIONS}`: each probe's question cell, verbatim, numbered from 1. No Expected cell.
- `{FACTS}`: each bullet under "What you know", verbatim, numbered from 1. Twelve of the 17 distractors are
  whole bullets here, and nothing marks them. The other five are covered below.

The frame, fixed here before any run:

```text
You are reviewing one scenario used to evaluate documents. A scenario is a situation in which someone is
asked to write a document of one type. You receive a catalog entry describing that type, the brief a writer
receives, some questions, and the brief's facts as a numbered list.

# The document type

The catalog describes each type in one line, with these fields:
{TYPE_SCHEMA}

{TYPE_ENTRY}

# The brief

{BRIEF}

# Questions

For each question, give the answer the brief's facts support, and list the numbers of the facts the answer
cannot be given without. An answer can be that something is not yet known or not yet decided: when the facts
say so, that answer is settled. If the facts do not settle the answer, mark it as not settled and say what is
missing. Do not answer from what documents of this type usually contain.

{QUESTIONS}

# Facts

For each numbered fact, say whether a good finished document of this type should include it: include, exclude
or either. Give a reason of one sentence. Judge each fact on its own.

{FACTS}

Return your answers with the structured return, one entry per question and one per fact, in the order given.
```

The answer schema requires exactly one entry per question and one per fact. A question entry carries `n`,
`settled` (true or false), `answer` and `cites` (the numbers of the facts the answer cannot be given without). A
fact entry carries `n`, `verdict` (`include`, `exclude` or `either`) and `reason`. A top-level `missing` field
says what the material did not give. An answer with a wrong count, an entry numbered out of order, a cited number
out of range, an extra field or a verdict outside the three is a problem, and any problem voids the run. A
problem is recorded by seat, entry and field, never with the value it carries, because rule R6 forbids reading a
void run's answers.

The schema's array lengths differ by scenario, because the scenarios hold different numbers of questions and
facts. So the build records each scenario's schema, and the check holds each reviewer's offered schema to its
own scenario's record. Reviewers are compared with one another only with that schema set aside (section 3.6).

**Which distractors get a vote.** A fact verdict is a vote on a whole bullet. Of the 17 distractors the six
scenarios list, 12 are a whole bullet under "What you know", so a vote on that bullet is a vote on the
distractor. The other five get no vote, and rule R7 keeps them as they are:

- `prd-002` lists two distractors that are each part of one bullet. One shares its bullet with the consent and
  retention requirement, and one shares its bullet with the current no-show rate. An `include` vote on either
  bullet cannot settle the fragment.
- `incident-postmortem-002` lists three distractors that sit in the ask, one word for word and two
  paraphrased. Writers receive the ask, so writers see all three. The reviewers see them too, through the
  brief, but no numbered fact carries them.

### 3.3 Roster, labels and seats

The review run uses the judge seats: seat 1 and seat 2 on Sonnet, seat 3 on Opus, from `JUDGE_SEATS`. Each seat
reviews each scenario once. A reviewer's label is `review<seat>/<model>:<scenario>`, for example
`review3/opus:prd-001`, and the preflight keeps its label `preflight`. Six scenarios and three seats make 18
reviewers and one preflight, and the key check adds 18 checkers on the same seats (section 3.7), for 37 agents. A
row is `{ scenario, seat, model, answer }`, and its key is `scenario|seat`.

### 3.4 Isolation: the judge's class, under its own name

A reviewer runs as the `eval-judge` agent type. That type has no tools and no instruction files, and its system
prompt sentence is generic. A reviewer has exactly the judge's isolation class: no tools but the structured
return. Reusing the type keeps `eval-agents.json` and `launch.json` unchanged, so the policy hash and the smoke
run's pass stand. The roster names the role `reviewer`. The check maps `reviewer` to the policy's `judge` entries
for the agent type, the attachment allowlist and the offered tools, and keeps `reviewer` for everything else: the
prompt rule, the model family, the system-prompt groups and the tool-definition groups. So a reviewer whose tool
definition differs from a judge's does not trip the judges' group, and a reviewer is never compared with a judge.
System prompts and model versions are grouped by role and requested model, so a Sonnet reviewer is never compared
with an Opus one. Tool definitions are grouped by role, with each reviewer's answer schema set aside, because it
differs by scenario. That schema is pinned on its own instead (section 3.6).

The isolation this buys is the judge's, no more: section 1a lists what the check does not prove for either.

### 3.5 The launcher's review option

`node evals/harness/run-eval.mjs --review --out NAME` builds a review and launches it in the same way as an eval
run: an empty folder outside the checkout, the same switches, the same timeout, a name reserved before launch, and
a provenance record from then on. The raw rows are published to `evals/reviews/` only when the session reports
success, the check passes, and the rows hold none of this machine's known strings. Otherwise they stay staged in
`_local/eval-runs/`, and section 5's rule R6 forbids reading them.

The launcher's provisional guard changes in one way only. While the policy is provisional, a smoke run or a
review run may launch, and every other run is refused. A review run is not a measured run, and the check judges it
as final. This exemption is decision D1, and the code that grants it is held with this plan for the maintainer.

The launcher checks the working tree before it builds. A scenario changed between that check and the build would
reach the reviewers, so a review build whose record says it read uncommitted changes is refused before anything is
reserved or launched. A file edited only while the build read it, and restored before that check, would still pass
it. So the build also holds each input it read to the file at the commit it names, and records `inputsCommitted`.
The launcher refuses a review build where any input differs (added 2026-12-05, after Codex's third review).

### 3.6 The check's review branch

The check reads the build record before it decides how to judge the policy. When `kind` is `review`:

- The policy is treated as final, whatever its flag says. The report says so, in a `judgedFinal` fact.
- The result rule expects `meta.kind` to be `review` and reconciles rows by `scenario|seat`. An eval build whose
  run reports any kind fails the same rule, so the kind is held both ways.
- The prompt rule holds each reviewer's whole computed task to `reviewerPromptHashes[label]`, and the preflight to
  its hash, as for an eval run.
- The tools rule sets each reviewer's answer schema aside when it compares reviewers' tool definitions. It then
  holds every answer schema a reviewer was offered to the build's `reviewSchemas` entry for that reviewer's
  scenario, compared as JSON. Each wire request and each prompt snapshot must carry the schema in its own place,
  so a snapshot cannot stand in for a wire request that sent none. Every wire request of one reviewer must offer
  the same tool definitions, because the group comparison reads them as a set and loses their order. Each wire
  request must offer every tool as a whole definition, with its name, description and input schema, as every smoke-3
  entry does. So a request cannot name the answer tool alone and leave its schema to the snapshot. Each tool must
  carry one description across a reviewer's wire requests and snapshots. *(Corrected 2026-12-06: "each prompt
  snapshot" overstated it. Codex's fourth review found that a snapshot with no tools field skips every tool check.
  But 11 of the 22 snapshots in each of smoke-2 and smoke-3 carry no tools field, so the rule holds each snapshot
  that offers tools, and requiring every snapshot to offer them would void every honest run. Each wire request
  must still carry the schema.)* *(Corrected 2026-12-07: "every honest run" generalizes from the two recorded smoke
  runs. Requiring every snapshot to offer tools would have voided both, and no other real run was examined.)*
- The models rule holds a reviewer to its seat's family, as for a judge, and groups reviewers apart from judges.
- **Each vote is its own.** A row key names only a scenario and a seat. So two seats' answers could be swapped, or
  one copied into another's row, with every key intact. Every rostered reviewer must therefore have exactly one
  row. That row holds only `scenario`, `seat`, `model` and `answer`, names the reviewer's model, and holds the
  answer the journal says that reviewer returned. Each reviewer's label must name its own seat, model and
  scenario, and each seat must be one model across every scenario. Seats, rows, returns, the recorded answer and
  the raw file compare as JSON, so a seat of `"1"` is not the seat 1 and a flag of `1` is not `true`. A whole
  number reads as JavaScript reads it, so `1.0` is `1`, because an honest encoder may write either. *(Corrected
  2026-12-07: this holds for the comparisons this bullet names. It does not hold everywhere. A retry's wire schema
  that spells `1` as `1.0` fails the tools rule, and a checker's seat of `2.0` fails the result rule. Section 10,
  round 4, records both and why neither was changed.)*
- **Each transcript is its own reviewer's.** Every record in a reviewer's transcript must name that reviewer as
  its agent, as the runtime stamps every record, and no record id may appear twice across the run. Every record but
  a wire request's must carry a record id, as every smoke-3 record does, and each response id and call id must
  belong to one transcript. So a transcript copied from another seat's shows, even with its record ids emptied. A
  copier who renames every id still passes, and section 10's stop rule records that limit. The transcript's own
  description must match the label the journal started it under. The roster's reviewers must be the ones the build
  computed prompts for, and must hold exactly the rows the build expects, so a reviewer dropped from the roster
  cannot leave its row behind.
- **The run's inputs are its build's.** The run's `meta.inputDigests` and `meta.build` must equal the ones its build
  embedded, so an edited workflow result cannot carry votes cast on other inputs. A route that also rewrites the
  build record edits two records, which is inside the stated limit.
- Every other rule applies unchanged.

A build record with no `kind` is checked as an eval run, so every existing report is unchanged. A build record
that names any other kind fails the args-and-script rule. A review build stripped of its kind fails as an eval
run, because a reviewer is no role in one and the build records no eval prompts.

**A defect in the merged check, found by this work and not fixed here.** The check groups judges' tool definitions
by role alone. But the eval script gives a judge on a hollow scenario's panel, which shows three drafts, a longer
answer schema than a judge on a panel of two. Every full measured run has both kinds of panel, so a clean run would
fail the tools rule. The smoke run used one hollow scenario, so it could not show this. A probe of the self-test's
eval fixture, with one judge on each kind of panel, fails exactly the tools rule. The fix would follow this plan's
design: set the schema aside and pin each judge's to its panel. That changes how eval runs are checked, so it is the
maintainer's decision, and a sixth run needs it. *(Fixed 2026-12-26, on the maintainer's yes. The build records each
judge's schema under its label, and the check holds the judge to it. A build with no such record is compared as
before, so earlier runs' reports do not move. The gaps listed next stay open.)*

**Eval-side analogues of Codex's second and third reviews, recorded and not fixed here.** Codex's second and third
reviews found gaps in the review branch, and section 10 records the fixes. Each fix applies to review runs only,
because this change leaves the eval check as it was. The same gaps exist on the eval side and are the maintainer's
to weigh with the defect above:

- The eval check does not require each record to name its transcript's agent, or to carry a record id, and it does
  not tie a response id or a call id to one transcript. So a judge's transcript copied into another judge's file
  would pass. Judges' rows are not tied to their own returns at all.
- It compares an agent's tool definitions as a set, so their order across requests is not checked. It does not
  require a wire request to offer whole definitions, or a tool to keep one description.
- It compares returns with Python's `==`, which holds `1` equal to `true`.
- It does not hold a run's input digests and build record to the ones its build embedded.
- The eval launcher does not refuse a build whose record says it read uncommitted changes, and the eval build does
  not hold its inputs to the committed files.
- The eval build's probe check does not count rows with a strict divider test, so a question starting with a
  minus sign would leave a judge's probe table silently. It does not refuse an indented row either, which the
  shared parser also skips.
- *(Added 2026-12-06, from Codex's fourth review.)* The eval check reads each record by its type alone, so an
  assistant record whose message is the user's would carry a message past the extra-messages rule. It does not
  require an agent's task to come before its first response.
- *(Added 2026-12-07, from Codex's fifth review.)* The eval check does not hold a tool result to come after the call
  it answers, or an agent's task to come before its first wire request. It does not refuse a message field on an
  attachment or a wire record either.

### 3.7 The key check (decision D4, added 2026-12-06)

Section 1b shows that rules R1 to R7 leave a key standing when it names something its brief leaves open, because
none of them reads the key. The key check reads it, under a rule fixed here before any run (R8, section 5). It adds
no file: `review-lib.mjs`, the review script, the build, the check and the report each gain the checker's half.

**Who checks.** One checker per seat per scenario: the three judge seats and the six scenarios make 18 checkers. A
checker runs exactly as a reviewer does, as the `eval-judge` agent type, with no tool but the structured return, and
through the same launcher. Its label is `check<seat>/<model>:<scenario>`, for example `check3/opus:prd-001`, and its
role is `checker`. Each checker is a separate agent from every reviewer, and no answer passes between them, so a
checker's judgment is not anchored on a reviewer's. The roster holds the preflight, 18 reviewers and 18 checkers.

**What a checker receives.** The frame below, with two slots filled by code from the scenario file alone:

- `{BRIEF}`: `writerBrief(parsed)`, the exact text every writer receives, the ask and the facts.
- `{KEYED}`: each probe's question cell and its Expected cell, verbatim, numbered from 1, laid out as below.

```
1. <question cell>
   Scored as correct: <Expected cell>
```

A checker receives what D4 lists and nothing more: no catalog entry, no numbered list of facts, and no Distractors
section. It judges a key against the brief as a writer receives it, ask included, because a writer can take an
answer from the ask. By this author's reading, no key in the current bank rests on the ask alone, so the choice moves
no prediction in section 1c.

The checker's frame, fixed here before any run:

```text
You are checking one scenario used to evaluate documents. A scenario is a situation in which someone is
asked to write a document. A writer receives the brief below and nothing else. Each question after it is
later answered from the finished document, and each comes with the answer that is scored as correct.

# The brief

{BRIEF}

# Questions and the answers scored as correct

{KEYED}

For each question, say whether the brief fully supports the answer scored as correct. It is fully supported
only when everything that answer states can be taken from the brief, its ask or its facts. When the brief
says something is not yet known or not yet decided, an answer that says so is supported. Some answers say
what a document should state rather than stating it, or add a note on how they are scored: judge whether the
brief supports what they require a document to state. An answer may be worded differently from the brief, so
judge what it says, not its wording. Give a reason of one sentence, and when the answer is not fully
supported, name what goes beyond the brief. Judge each answer on its own, and do not judge from what
documents usually contain.

Return your answers with the structured return, one entry per question, in the order given.
```

Every sentence of the frame holds for all six scenarios, and none describes a scenario, a key or a dispute. Two
sentences exist because of how the bank's keys are written. Several keys say what a document should state rather
than stating it, and one adds a note on how it is scored, so the frame says to judge what such a key requires. Several
keys say that a matter is open, so the frame says that saying so is supported when the brief says so, as the
reviewers' frame does. Neither sentence says how to judge a key that picks one side of a matter the brief leaves open.

**The answer.** The checker's schema requires exactly one entry per probe, under `answers`. An entry carries `n`,
`fully` (true or false) and `reason`. A wrong count, an entry out of order, an extra field, a flag that is not true
or false, or a blank reason is a problem, and any problem voids the run, as a reviewer's does. The answer is a yes or
a no because D4 asks whether the brief supports a key fully. A middle value such as "partly" would count as a removal
anyway, and it would give a hedging checker a place to rest without saying so.

**Rows.** A checker's row is `{ scenario, seat, model, answer }`, as a reviewer's is, and it goes in a list of its
own, `checks`, beside `rows`. The two roles share the same scenario and seat, so one list would give two rows one key.

**What the build records.** Beside the reviewer fields, which do not change: `checkerPromptHashes`, each scenario's
answer schema under `checkSchemas`, and `expectedCheckKeys`. The build refuses a checker prompt that does not hold
each of its scenario's Expected cells, or that holds the Distractors note or the word "distractor". A test holds every
reviewer prompt, every reviewer answer schema and the reviewer row keys byte-identical to the build before the key
check, so the instrument Codex read in rounds 2 and 3 has not moved.

**What the check holds.** Everything section 3.6 holds for a reviewer, it holds for a checker, through one table that
maps each review role to its label prefix, its prompt hashes, its answer schemas, its expected keys and its row list.
So a checker's whole prompt is held to its hash, its offered answer schema is pinned to its scenario's, and its tool
definitions, system prompts and models are grouped with other checkers' only. Each checker has exactly one row in
`checks`, holding its own return, and its label names its own seat, model and scenario. Each seat is one model across
every scenario and both roles. The result rule reconciles `checks` with `expectedCheckKeys`, as it reconciles `rows`.

**What the report does.** It applies R8 with the other rules and prints R8's count for every probe.

## 4. What the build refuses

- A scenario whose type has no catalog line, or whose catalog line is not found exactly once.
- A scenario with no probe questions or no facts, or with a line under "What you know" that is not a bullet.
- A probe table whose header is not exactly `| Question | Expected |`, or with a row that does not hold exactly
  two filled cells. The parser reads cell one as the question whatever the heading says, so swapped columns would
  send the key and refuse the question. Rows are counted with a strict divider test, because the shared parser
  drops a row whose question starts with a minus sign, and the two counts must agree. Every line of a probe
  section must be its note, a blank line or a flush-left table row, because the shared parser also skips an
  indented row and a row without its opening pipe.
- A distractor held by more than one fact. Rule R2 reads a vote on one fact as a vote on the distractor, and a
  distractor in two facts has no single fact to vote on. No distractor in the bank is held twice.
- A reviewer prompt that holds any Expected cell anywhere, the Distractors section's note, or the word
  "distractor".
- A checker prompt that does not hold each of its scenario's Expected cells, or that holds the Distractors section's
  note or the word "distractor" (added 2026-12-06, section 3.7).
- Any option of an eval run: scenarios, generations, word cap or smoke.

These refusals read the prompt each reviewer is sent, not the whole script. The inlined library holds the word
"distractor" and the listed probe and distractor collisions, but no reviewer receives the script's source.

## 5. The rules, fixed before any run

A review run's rows become key changes only through these rules. `review-report.mjs` applies them; nobody judges.
Each threshold is two of the three reviewers, or for R8 two of the three checkers. A split vote changes nothing, and
the report prints every count, so a split is told apart from agreement.

- **R1 (unsupported probe).** A probe that at least two reviewers mark not settled is removed from that
  scenario's key for the sixth run. An answer that something is not yet known or not yet decided is settled when
  the facts say so, as the frame tells every reviewer.
- **R2 (distractor that belongs).** A distractor that is a whole numbered fact, and that at least two reviewers
  mark `include`, leaves the distractor list.
- **R3 (probe that needs a distractor).** A probe is removed when at least two reviewers who mark it settled each
  cite a distractor that R2 kept. A reviewer cites only the facts its answer cannot be given without, so such a
  probe cannot be answered without the distractor. A settled answer with no cites counts toward nothing, because
  it may rest on the ask, which has no number.
- **R4 (key that may say more than the brief).** A probe no rule removes stands as it is, marked not adjudicated.
  Nobody compares its key with the reviewers' answers, and no second review is held in reserve. A key that says
  more than its brief may therefore survive. That is the price of letting no reader who has seen the answers choose
  which keys to revisit.
- **R5 (added distractors).** A fact that at least two reviewers mark `exclude`, and that holds no listed
  distractor whole or in part, is reported, not added. This review removes credit or penalty that the brief does
  not support, and adds none.
- **R6 (void runs).** A review run the check fails is void. Its staged rows are neither read nor used, and its
  problems are recorded by seat, entry and field, without the values. It may be repeated once, with the
  maintainer's yes.
- **R7 (distractors with no vote).** A distractor that is not a whole numbered fact gets no vote and stays listed
  as it is. Section 3.2 names the five.
- **R8 (key not supported), added 2026-12-06 under decision D4.** A probe that at least two of the three checkers
  (section 3.7) say the brief does not fully support is removed from that scenario's key for the sixth run. A
  checker sees the key and no reviewer does, and no checker sees a reviewer's answer, so no reader who has seen the
  reviewers' answers decides a key. A probe that R1 or R3 removes is reported under that rule, with R8's count
  beside it. A checker's answer that fails its schema makes the run void, as a reviewer's does, and R6 applies.

With R8, a probe that stands has had its key read against its brief, and at least two checkers found it fully
supported. R4 still holds in its own terms: nobody compares a key with the reviewers' answers, and no second review
is held in reserve.

Each rule's outcome is recorded in the later pull request that edits the scenario files, with the published rows
it rests on. `review-report.mjs` admits only a run whose input files are unchanged since its ballot was built, so
the rules read the facts in the order the reviewers saw them. It takes the input digests and the build record from
the raw rows, the one file both the launch record and the check hold to a digest, and the launch record must agree
with them. Every rule in the check report must pass cleanly, charging no agent and recording no detail, and the
report's rules may come in any key order. Both copies of the raw digest the check publishes must name the raw rows.
Both libraries the rules and the parser live in must still hash as the ballot's build recorded, so a later
threshold cannot decide a ballot cast under an earlier one. Each input is read once, and the rules parse the text
whose digest was checked. The libraries are hashed on disk, so a report process that imported another version
before admission is not caught. Swapping the code a report process runs is an edit inside the stated limit.

**What the later key change needs first.** Removing probes changes more than the scenario files:

- The judge prompt asks how many of "the five probes" a document answers, and the judges' answer schema and its
  check allow up to five. A scenario left with three probes, as `acceptance-criteria-002` would be if R1 removed
  its two disputed ones, needs a scoring contract that reads the count from the scenario.
- A regression test holds every listed probe and distractor collision, `LISTED_COLLISIONS` in `eval-lib.mjs`, to
  the current bank. Removing either member of a collision means updating that list in the same change.

*(Done for the first, 2026-12-26: the maintainer approved the scoring amendment. A judge is asked about its own
scenario's number of probes, its schema and the answer check stop at that number, and a probe score is a share.
[The protocol](eval-protocol.md), sections 3 and 6, holds the text. The amendment also covers a case this list
missed: R2 leaves `prd-001` and `incident-postmortem-001` with no distractor, so their judges are told nothing
about distractors.)*

Both belong to the later pull request and the sixth run, not to this one. Section 1c predicts that R8 makes the
first of them larger than the three disputes alone would.

## 6. Cost

The estimate rests on per-agent usage in the `2026-12-05_smoke-3` transcripts, summed once per response, at the
list prices in `tools/gen-bundle-build-report.py` (as of 2026-11-07). A Sonnet judge there wrote about 8,700 input
tokens to cache and returned about 1,900, near USD 0.04. The Opus judge cost near USD 0.10. A reviewer reads less
than a judge, because it sees no drafts, and writes about as much. Eighteen reviewers, one preflight and the
launching session come to **about USD 1 to 2**. This is an estimate with medium confidence: the answers' length is
the main unknown, and the answer schema sets no cap on it.

The approval covers one attempt. A void run repeated under R6 would cost about the same again and needs its own
yes. No second review run is planned, because R4 holds none in reserve. The key check that decision D4 added brings
18 more agents, about USD 1 more. A checker reads the brief and the keys, which is less than a reviewer reads, and
returns one short entry per probe. So one attempt with the key check costs about USD 2 to 3, and the maintainer
approved that on 2026-12-06.

The first launch is also the review script's first contact with the real runtime. The tests run it against stubbed
agents only. Its preflight, its tool offers and its schema records match smoke-3's by construction, and the check's
schema pin reads smoke-3's real records correctly, but a difference only a real run shows would void the attempt.

**Actual cost, 2026-12-07: about USD 0.99.** The run's 39 transcripts, summed once per response at the same list
prices, come to USD 0.47 for the 12 Opus agents and USD 0.52 for 24 Sonnet agents and the launching session. The
Haiku preflight adds about half a cent, priced at Haiku 4.5's rates because the price table has no row for Haiku
5.5. The run passed on its first attempt, so no second attempt was spent.

## 7. Acceptance criteria

| ID | Criterion | How it is shown |
|---|---|---|
| R-1 | The six files in section 2 are byte-identical to `94362b02` | `git diff 94362b02 -- <files>` is empty |
| R-2 | smoke-3 re-checks 14 of 14 with no policy difference, and its report is byte-identical to the one before | A re-check, then a byte compare |
| R-3 | The September and October legacy reports are byte-identical | A re-check, then a byte compare |
| R-4 | A smoke script rebuilt at the new commit differs from smoke-3's only in `build.commit` | A dry build and a diff |
| R-5 | Every reviewer prompt is the frame with its slots filled by code, and holds no Expected cell, no Distractors note and no "distractor". A probe table with other columns is refused | Node tests over all six scenarios |
| R-6 | The review build records `kind`, the roster, every reviewer's prompt hash, the preflight hash, each scenario's answer schema, the row keys and the policy hash | A Node test |
| R-7 | The launcher's review option builds a review, publishes to `evals/reviews/`, refuses a dirty tree and every eval-only option, and may launch while the policy is provisional | Node tests with a faked session |
| R-8 | A clean review fixture, with two scenarios whose answer schemas differ, passes all 14 rules. Each single defect fails exactly its rule, including a reviewer offered another scenario's schema, two seats' answers swapped, one seat's answer copied, and a seat held by two models | The check's self-test |
| R-9 | Under a review build, a frame-header difference, a missing task id, each notice defect and a differing acknowledgement fail, where an eval build under the same provisional policy only records them | Self-test cases |
| R-10 | `analyze.mjs` refuses a review file | A Node test |
| R-11 | `review-report.mjs` refuses a run its launch record, its check or its raw digest does not pass, and a ballot whose inputs changed, and applies R1 to R7 exactly as written | Node tests on constructed rows and published files |
| R-12 | `blind-probe-author.md`, protocol section 6, the fix plan's K4 row and the evals README describe what is fixed and what stays open | A read against this plan |
| R-13 | The local gate passes | `tools/run-gate.py` |
| R-14 | Every checker prompt is the checker's frame with its two slots filled by code, holds each of its scenario's Expected cells, and holds no Distractors note and no "distractor". The checker's frame matches section 3.7 word for word | Node tests over all six scenarios |
| R-15 | The review build records each checker's prompt hash, each scenario's checker schema and the expected check keys, and every reviewer prompt hash, reviewer schema and reviewer row key is unchanged from the build before the key check | A Node test against recorded values |
| R-16 | A clean review fixture with checkers passes all 14 rules. Each review defect of R-8 fails exactly its rule when made on a checker, and so do a checker offered a reviewer's schema, a checker's row in the reviewers' list, and a run with no list of checks | The check's self-test |
| R-17 | `review-report.mjs` applies R8 exactly as written, refuses a run whose checks are malformed, and prints R8's count for every probe | Node tests on constructed rows and published files |
| R-18 | An honest full ballot of 37 agents passes the launcher, all 14 rules and admission | The kept full-ballot harness, extended to checkers |

## 8. Tasks, in order

1. Codex reviews this plan; each finding is raw-checked, then fixed or recorded (section 10).
2. Write the failing tests for R-5 to R-11, then the code.
3. Update the docs in R-12.
4. Prove R-1 to R-4.
5. Codex reviews the code; each finding is raw-checked, then fixed or recorded.
6. Run the gate, open the pull request, and hold it for the maintainer.
7. Launch nothing. The review run waits for decisions D1 to D5.

Added 2026-12-06, after the maintainer answered D1 to D5:

8. Fix the key check in this plan (sections 1c, 3.7 and 5), then write the failing tests for R-14 to R-17, then the
   code. Prove R-1 to R-4 again, and R-18.
9. Codex reviews the key check and the round-3 fixes together, at one commit. Each finding is raw-checked, then fixed
   or recorded.
10. Launch the review run once, from a clean committed tree, run `review-report.mjs` on the published files, and
    record the outcome in section 10. A void run is repeated only with a second yes.

**Task 8 done, 2026-12-06, with the code at `630c7bbc`.** The tests came first and failed first: 17 Node tests for
R-14, R-15 and R-17, and 254 self-test cases for R-16. With the code in place, the evidence is this:

| Criterion | Result |
|---|---|
| R-14, R-15, R-17 | The three Node suites pass 136 of 136. The reviewer half of the build hashes to the value recorded before the key check |
| R-16 | Each of 370 single defects fails exactly its rule: 108 on an eval run, 131 on a review run's reviewers and 131 on its checkers |
| R-1 to R-3 | The six frozen files are unchanged from `94362b02`. The September, October and smoke-3 reports are byte-identical, and smoke-3's matches the one the launcher published |
| R-4 | A smoke build at `630c7bbc` differs from smoke-3's only in `build.commit`, and in the script hash, because the script embeds the commit |
| R-13 | The local gate ran 31 of 35 steps and none failed. The four it skipped provision a GitHub runner |
| R-18 | The kept full-ballot harness runs 37 agents through the real launcher, check and report. The honest ballot passes all 14 rules and is admitted. Two variants move its decisions as the votes say: one inclusion keeps the long-haul distractor, and two checkers' doubts remove `prd-001` probe 2 by R8 while one doubt leaves probe 3 standing. A copied reviewer vote and a copied checker vote each void the run on the roster rule alone |

The copied variants needed one correction. Codex's round-3 route copied seat 1's call and answer into seat 2, which
was a whole copy only because every agent in its recording shared the call id `t1`. The fixture has given each agent
its own call id since the round-3 fixes. So the same copy also left seat 2 a result for a call it never made, and
failed the tools rule as well. The harness now copies the result too, and seat 2 returns seat 1's answer, as Codex's
route recorded it. That copy is coherent, and it fails the roster rule alone: on the three records with no record
id, and on the response id and call id that two transcripts share.

**Task 9 done, 2026-12-06.** Codex reviewed `88a34393` and advised holding the run. Five of its findings are fixed
at `232c2a5e`, and section 10, round 4, records every finding. Those five fixes have had no adversarial review, and
section 1c's prediction was written after the maintainer's yes. So the launch in task 10 waits for the maintainer
to choose between launching on `232c2a5e` and a narrow review of the five fixes first. *(Corrected 2026-12-07: five
routes were refused, not five findings fixed. Codex's fifth review reached three of their outcomes again by other
single edits; section 10, round 5.)*

**Task 9, continued, 2026-12-07.** The maintainer chose the narrow review. Codex reviewed `795bccb0` and advised
holding the run again. Four of its routes are refused at `548e4682` and `daecbe41`, and section 10, round 5, records
every finding. Those fixes have had no adversarial review of their own, so the launch in task 10 again waits for the
maintainer's go. Two facts bear on that choice. The launcher has no mode that re-checks a recorded run, so a check
rule that wrongly refuses an honest run costs the attempt, and a repeat needs a second yes. And the review script's
Unicode property escapes have never run in the real Workflow runtime, because smoke-3's script holds none. Those
escapes are required by the language standard, so the runtime should accept them (inferred, medium-high confidence).

**Task 10 done, 2026-12-07.** The maintainer gave the go, and CI had passed on `8c5743c1`. The review run
`2026-12-07_k1-review` launched once from a clean tree at that commit. Its transcript check passed all 14 rules on
the first attempt, and `review-report.mjs` admitted it. Section 10 records the outcome. The recorded script holds
seven Unicode property escapes, and every answer passed through them, so they do run in the real Workflow runtime.
That settles the question the previous note left inferred.

## 9. Decisions that are the maintainer's

| ID | Decision | Default | Why, and the alternative |
|---|---|---|---|
| D1 | May a review run launch while the policy is provisional? | **Yes, judged as final** | K1 needs the review before the flag can clear, and the flag waits on K1, so without this neither moves. A review run is not a measured run, and judging it as final makes each recorded difference a failure. The alternative is clearing the flag first, against Codex's fifth-review advice. `launch.json`'s note still says only a smoke run may launch. It stays unchanged, because editing it would void the smoke run's pass, and the edit that clears the flag should correct it |
| D2 | How much of the catalog entry does a reviewer see? | **The entry verbatim** | Section 8 of the fix plan gives the reviewer "the catalog entry", and protocol section 6 gave scenario authors the same. Its `typical_sections`, `methodology` and `notes` fields describe what such documents usually hold, and for a PRD they name non-goals, which bears on the long-haul distractor in `prd-001`. The alternatives are the entry without `typical_sections`, which leaves the other two fields, or the entry's name and purpose only, which removes every such cue but tells the reviewer less than the scenario's author knew. The code sends the entry verbatim until this is answered |
| D3 | Which scenarios, and how many reviewers? | **All six, three seats each** | Reviewing only the disputed three would tell a careful reader which keys are in question, and would miss any other bad key. Eighteen reviewers cost little |
| D4 | Do the rules in section 5 stand as written, or is a key check added first? | **Add a key check before launch** (medium confidence) | As written, the rules remove only, and no one who has seen the answers chooses which keys to revisit. But section 1b shows they will likely leave both disputed `acceptance-criteria-002` probes standing, and may leave `incident-postmortem-001`'s. The key check would add one isolated checker per seat and scenario, started apart from the reviewers so their answers are not anchored. Each sees the brief, each question and the answer the key accepts, and says whether the brief's facts support it fully. A new rule, fixed now, removes a probe that two of three checkers say the brief does not fully support. It adds 18 agents, about USD 1, and needs the build, the check and the report extended before launch. The alternative launches as written, accepting that K1 may stay partly open |
| D5 | Approve the review run's cost | **About USD 1 to 2, for one attempt**, or about USD 2 to 3 with D4's key check | Section 6. A void run may be repeated once, at about the same cost, with a second yes |

**The maintainer's answers, 2026-12-06.** Asked whether to accept the five defaults, including the key check and one
combined Codex review before the K1 launch, the maintainer answered "Yes". So:

- **D1:** a review run may launch while the policy is provisional, and the check judges it as final.
- **D2:** a reviewer sees the catalog entry verbatim.
- **D3:** all six scenarios, three seats each.
- **D4:** the key check is added before launch: section 3.7 and rule R8. Its code is reviewed by Codex together with
  the round-3 fixes, which had no adversarial review of their own, before the launch.
- **D5:** one attempt at about USD 2 to 3, with the key check. A void run is repeated only with a second yes.

Section 1c's prediction, that R8 reaches beyond the three disputes, was written after these answers. It goes to the
maintainer with the Codex result, before the launch.

## 10. Review log

The plan and then the code each get an adversarial review by Codex, briefed with the files and what to attack,
never with a verdict. Every finding is raw-checked against its source before it changes anything here.

**The stop rule, added 2026-12-05 after round 3.** No check here defends against someone who edits two or more of a
run's records to agree with one another. The check, the launch record and the report all read files on this
machine, as harness version 2 says of its own check. A finding that needs such an edit is inside that limit. A cheap
check that makes the edit harder may still be added, and the log calls it raised, not closed. A finding that an
honest run, or an edit to one record, can reach is fixed with a test that fails first.

### Codex, round 1, on the plan at `98f61d49` (2026-12-05)

Codex returned seventeen findings in six areas, and verified its own baseline: the six-file diff against `94362b02`
was empty. Each finding was raw-checked against the files it cites. One earlier reading of this plan's author did
not survive the check: three `incident-postmortem-002` distractors were thought to be missing from the brief, and
they sit in the ask, which every writer receives.

| Finding | Verdict | What changed |
|---|---|---|
| 1a. Runtime text common to a group, a rejected return's error text and the date attachment's rendered text all pass the check | Confirmed, and already recorded as limits of version 2 | Section 1 narrows the isolation claim, section 1a lists the three limits, and each reviewer's answer schema is pinned |
| 1b. A reviewer can borrow the judge's policy entries, if the model groups key on role and requested family, and the roster should be validated against the fixed seat map | Confirmed | Done as advised (section 3.4), except the seat map itself. The check holds each label to its roster entry and each seat to one model across scenarios. It does not hold seat 3 to Opus, because the seat map lives in the library the script inlines, and the script's hash is checked |
| 1c. Answer schemas of different lengths would fail a clean review's tool group | Confirmed against the smoke-3 records | Set aside in the group and pinned per scenario (section 3.6). The same defect exists for eval judges, and section 3.6 reports it |
| 2a. Five of 17 distractors are not a whole numbered fact | Confirmed: 12 of 17 are | Rule R7 gives those five no vote (section 3.2) |
| 2b. "Settled" could be read as "the cause is known" | Confirmed as a risk | The frame now says an answer that something is unknown or undecided is settled when the facts say so |
| 2b, second part. Some questions foreground their dispute | Recorded, not changed | Questions are sent verbatim, because rewording them would change the instrument under review |
| 2c. Swapped probe columns would send the key | Confirmed by trace | The build requires the exact header and two filled cells per row |
| 2d. The catalog entry's fields cue what a document usually holds | Recorded | Decision D2 now offers the name and purpose only |
| 3a. The review exemption could launch an eval build | Not reachable: one flag chooses the guard, the builder and the output folder | Tests cover the command line and a direct call |
| 3b. Final enforcement must precede the parent check, and the kind must be held both ways | Confirmed | Done. A build naming an unknown kind fails, and a kind-stripped review build fails as an eval run |
| 4a. R3's "every cited fact" test fails on one ordinary citation and passes on empty cites | Confirmed | R3 needs one surviving distractor among the cites of two settled reviewers, and cites name only the facts an answer cannot be given without |
| 4b. R4 let the maintainer choose which keys to revisit after reading the answers | Confirmed | Surviving probes are now marked not adjudicated, with no comparison held in reserve. Section 1b found that this, with 2b's fix, leaves some K1 keys with no rule to remove them, so decision D4 offers a key check fixed before the run |
| 4c. Entries out of order, and void-run messages that could quote an answer | Confirmed | Entries must be numbered in order, and a problem never quotes a value |
| 5a. Inlining the library puts the word "distractor" in the script | Confirmed, not a defect | The refusals read the reviewer-visible prompt only (section 4) |
| 5b. A later key change breaks the five-probe contract and the collision list | Confirmed | Section 5 names both as dependencies of the later pull request |
| 5c. `analyze.mjs` must read `raw.meta.kind`, and the report needs reciprocal admission | Confirmed | Both done, with tests |
| 6a. Swapped or copied votes keep every row key | Confirmed by trace | The check holds each row's answer to its reviewer's own return |
| 6b. The cost range covers one attempt only | Confirmed | Section 6 and decision D5 say so |

### Codex, round 2, on the code at `a117cefd` (2026-12-05)

Codex returned seventeen findings in six areas and advised holding the launch. It verified each by execution on
synthetic fixtures, and it confirmed that the six files section 2 freezes had an empty diff. Each finding was
raw-checked against the code it cites, and every one held. Each fix closes a way the run's own records could
disagree with one another and still pass. None defends against someone who rewrites every record of a run
consistently: the check, the launch record and the report all read files on this machine. Each finding below that
changed code has a test that failed at `a117cefd` and passes now. The fixes are in `f5897e71` (the check) and
`6117b8e8` (the report, the build, the rules and the launcher). Every new check applies to review runs only. So
the September, October and smoke-3 reports stay byte-identical, and section 3.6 lists the eval-side analogues.
The table splits Codex's first eval-path finding into its two parts, so it has eighteen rows.

*Corrected 2026-12-05: this paragraph and the changelog said fifteen findings were fixed. Codex's third review found
five of those fixes closed outright, five closed only in part, and five still reachable by a variant. Each row below
now says which, and round 3 records what changed.*

| Finding | Severity | Verdict | What changed |
|---|---|---|---|
| 1. A transcript copied from another seat's passes, so one vote counts twice | High | Confirmed. Every smoke-3 record names its own agent, and no record id repeats | Every record must name its transcript's agent, no record id may appear twice, and each transcript's description must match its journal label. Round 3: still reachable with the copied records' ids emptied |
| 1. A row passes with no reviewer behind it, once the roster file drops that reviewer | High | Confirmed | The roster's reviewers must be the build's, and must hold exactly the rows the build expects |
| 1. A seat of `"1"` in roster and row passes, and a row's flag of `1` passes for `true` | Low | Confirmed | Seats must be numbers, and rows and returns compare as JSON. Round 3: closed in part, because the recorded answer and the raw file were still compared with Python's `==` |
| 2. A snapshot's schema covers a wire request that sent none, and a schema's `1` passes for `true` | High | Confirmed | Each record must carry the schema in its own place, and schemas compare as JSON. Round 3: still reachable when a wire request offers the tool by name alone |
| 2. Reviewers can see tool descriptions in different orders | Medium | Confirmed | Every wire request of one reviewer must offer the same tool definitions. Round 3: still reachable when a wire request and a snapshot describe the tool two ways |
| 3. A distractor in two facts misplaces R5's report, or stops the report | Medium | Confirmed, on synthetic scenarios. No distractor in the bank is held twice | The map places such a distractor as shared and no longer throws, and the build refuses its scenario. Section 5's rules are unchanged |
| 3. A blank answer or reason passes, and can remove a probe | Medium | Confirmed | Blank or space-only text is malformed, and the schema asks for at least one character. A reviewer that returns only spaces still voids the run, because the runtime retries an empty string but not one of spaces. Round 3: still reachable with a zero-width space |
| 3. The text report prints "two or more" for R3 | Low | Confirmed, against section 5's promise to print every count | It prints the count. Round 3: closed in part, because a standing probe printed no count |
| 4. An edited launch record can move a vote, or drop the catalog's digest | High | Confirmed | Input digests and the build record come from the raw rows, the launch record must agree, and all seven inputs need a digest. Round 3: this route is closed, and an edited workflow result was a second route |
| 4. The report hashes one read of a scenario and parses another | Medium | Confirmed | Each input is read once, and the rules parse the text whose digest was checked |
| 4. A check report whose verdict says pass while a rule says fail is admitted | Medium | Confirmed | Every rule must pass, and the report must hold the check's 14 rules. Round 3: closed in part, because a passing rule could still carry a detail |
| 4. A byte-order mark added to the raw file is admitted | Low | Confirmed | The raw digest is computed as the check computes it |
| 5. A legacy report shows a review-shaped label | Low | Confirmed | The label shapes a legacy check shows are the eval shapes again, as at `94362b02` |
| 5. An eval run reporting `kind: null` now fails | Low | Confirmed, as designed | No change. Section 3.6 holds the kind both ways, and the September, October and smoke-3 reports are unchanged |
| 5. A new launch's provenance carries a different check digest | Low | Confirmed, as designed | No change. The record hashes the check it ran, and the check changed |
| 6. A later rules version can decide a published ballot | Medium | Confirmed | The review build embeds both libraries' digests, and the report refuses when either has changed. Round 3: closed in part, for a library changed on disk; a report process that imported another version first is inside the stated limit |
| 6. A question starting with a minus sign leaves the ballot | Medium | Confirmed. The shared parser skips such a row | The build counts rows with a strict divider test and refuses when the counts disagree. `eval-lib.mjs` stays frozen. Round 3: still reachable with an indented row |
| 6. A review whose build read uncommitted changes can launch | Medium | Confirmed | The launcher refuses such a build before anything is reserved or launched. Round 3: closed in part, because a file edited only while the build read it still reached launch |

### Codex, round 3, on the fixes at `abba3159` (2026-12-05)

Codex reviewed the round-2 fixes and again advised holding the launch. Of the fifteen fixes, five held, five were
closed only in part, and five could be reached by a variant. It also found one new high route, two ways an honest
run could fail, and three eval-path differences. Each claim was raw-checked against the code it cites, and every one
held. The record shapes each new check expects come from smoke-3's eleven real transcripts: every record but a wire
request's carries an id, every wire definition holds a name, a description and an input schema, each tool keeps one
description across a transcript, and no response or call id repeats across transcripts. Smoke-2's eleven real
transcripts satisfy the same five rules. Fourteen findings are fixed, in `8df030ea` (the check) and `15ac7884` (the
rules, the report, the build and the launcher). Thirteen of those fixes have a test that failed at `abba3159`. The
fourteenth stops eval runs hashing their tool definitions twice, and no report byte moves. Three findings are left
unchanged, as their rows say. The fixes follow the stop rule above, so two of them leave a route the table records
as raised, not closed. The six frozen files still diff empty against `94362b02`, and the September, October and
smoke-3 check reports are still byte-identical.

Codex's full-ballot harness was rerun at `15ac7884`. It builds the real six-scenario ballot, records 19 synthetic
transcripts in smoke-3's shapes, and runs the real launcher, check and report. The honest run passes all 14 rules,
is published and admitted, and its decisions follow the votes. Codex's copied-vote variant is now void. Codex's own
routes for the other two highs were replayed against the fixed check. Its bare-name mutation fails the tools rule.
Its binding recording, with an edited workflow result and the original build, now fails the result rule with the
digest refusal. Codex's recordings give every agent the call id `t1`, which the unique-id rule refuses. So its
unedited control fails the roster rule too, and the binding route is read by the result failure it adds. No review
run has been recorded, so these shapes are smoke-2's and smoke-3's judges', not a reviewer's. These fixes have had
no adversarial review of their own.

| Finding | Severity | Verdict | What changed |
|---|---|---|---|
| 1. A copied answer passes once its records' ids are emptied | High | Confirmed by the self-test and the full-ballot harness | Every record but a wire request's must carry a record id, and each response id and call id must belong to one transcript. Raised, not closed: a copier who renames every field still passes, which is inside the stated limit |
| 1. A recorded answer of `0` passes for `false`, and a raw file's `1` for `true` | Low | Confirmed | The recorded answer and the raw file compare with their sources as JSON |
| 1. A wire request offering the answer tool by name alone passes, and its snapshot supplies the schema | High | Confirmed | A reviewer's wire request must offer each tool as a whole definition, as every smoke-3 entry is |
| 1. A wire request and a snapshot that describe the tool two ways compare alike across reviewers | Medium | Confirmed | Each tool must carry one description across a review agent's wire requests and snapshots |
| 1. A zero-width space passes as an answer or a reason | Medium | Confirmed | Text made only of whitespace, separators, and format or control characters is blank |
| 1. A standing probe with one dissent prints as one with none | Low | Confirmed | A standing probe prints both of its counts |
| 1. A rule that passed while charging an agent and recording a detail is admitted | Medium | Confirmed | A passing rule must charge no agent and record no detail |
| 1. A report process that imported another rules version first decides the ballot | Medium | Confirmed by Codex's execution | No change. Swapping the code a report process runs is an edit inside the stated limit. Section 5 records it |
| 1. An indented probe row leaves the ballot | Medium | Confirmed | Every probe-section line must be the note, a blank line or a flush-left table row |
| 1. A file edited only while the build read it reaches launch | Medium | Confirmed | The build holds each input to the committed file and records `inputsCommitted`, and the launcher refuses a build where one differs |
| 2. An honest number spelled `1.0` fails the roster or tools rule | Medium | Confirmed for equivalent encodings; whether the runtime ever writes `1.0` is unverified | Comparisons read a whole number as JavaScript does, so `1.0` is `1`, while `true` stays apart from `1` |
| 2. A check report whose rules are in another key order is refused | Low | Confirmed | Admission reads the rules in any order and refuses an unknown one |
| 3. An eval run now hashes its wire tool definitions twice | Low | Confirmed; report bytes unchanged | That hashing runs on review runs only |
| 3. A `kind: null` in an eval check report, launch record or build now fails | Low | Confirmed, as designed | No change. The kind is held both ways, as section 3.6 says, and round 2's row records the same guard |
| 3. The launcher's provisional-policy refusal now names review runs | Low | Confirmed by trace | No change. Both versions refuse before launch |
| 4. An edited workflow result moves a vote, with the check passing against the original build | High | Confirmed | The check holds the run's `meta.inputDigests` and `meta.build` to the ones its build embedded. A route that also edits the build record is inside the stated limit |
| 4. A check report's second copy of the raw digest is not read | Low | Confirmed | Both copies must name the raw rows |

### Codex, round 4, on the key check and the round-3 fixes at `88a34393` (2026-12-06)

Codex reviewed both pieces of work at one commit, as decision D4 asked. Its verdict was to hold the paid run: in two
ways, a checker's deciding vote could stand on a transcript that contradicts itself, with all 14 rules passing. It
ported its round-3 routes onto the 37-agent harness, ran each against an unedited control that passes all 14 rules,
and ran 23 full-harness variants in all. It found the checker frame equal to section 3.7 word for word, and each of
the 18 checker prompts equal to its own reconstruction from the plan and the scenario files.

Every claim was raw-checked: read in the code at `88a34393`, and, for the shapes an honest run writes, held to the
22 real agent transcripts of smoke-2 and smoke-3. Five findings are fixed at `232c2a5e`, each with a test that failed
at `88a34393`: three defects in the check's self-test, each run on a reviewer and on a checker, and three Node tests.
Codex's own routes for all five were replayed at `232c2a5e` and are refused, each by the rule meant to stop it, and
Codex's two controls still pass. These fixes have had no adversarial review of their own. *(Corrected 2026-12-07:
"five findings are fixed" overstated it. Five routes were refused. Codex's fifth review reached three of their
outcomes again by other single edits, which round 5 below records.)*

Round 3's findings, rechecked by Codex at `88a34393`: eight are closed or corrected (the numeric flags, the two
descriptions, the standing probe's dissent, a passing rule's evidence, the transient scenario edit, the rule order,
the double hashing and the second raw digest). Three reproduce inside the stated limit (the copied vote, which now
fails the roster rule alone; the edited workflow result; and the imported rules version). Two reproduce as intended
(a null eval kind and the launcher's message). The rest are in the table.

| Finding | Severity | Verdict | What changed |
|---|---|---|---|
| 2. A record of type assistant whose message role is the user's carries a reviewer's answer to a checker before it votes | High | Confirmed by trace, and by replay | In a review run, a user or assistant record's message role must equal its type, or the extra-messages rule fails. All 22 real transcripts meet it. Codex's route is refused, and the outcome is raised, not closed: the same text passes as the checker's own prose, an assistant record with the assistant role or a text block before its call, which an honest agent may write, so the check cannot tell it from a prefilled turn. It also passes inside a date attachment, as section 1a discloses |
| 3. A checker's task record moved after its accepted call passes, and so does an accepted call recorded with the user's role | High | Confirmed by trace, and by replay | A review agent's task must come before its first response, or the prompt rule fails; the role rule above covers the call. All 22 real transcripts meet both |
| 6. A lone variation selector, U+FE0F, passes as a reviewer's answer or a checker's reason, and cast a deciding R8 vote | Medium | Confirmed by execution | Text with no letter and no digit is blank. *(Replaced 2026-12-07: a Hangul filler is a letter that renders nothing, and a cross mark is a symbol that renders. Round 5 below holds text blank when it renders nothing)* |
| 1. A blockquoted probe table leaves the ballot with both counts still agreeing | Medium | Confirmed by trace. No committed scenario quotes a table | The build refuses a probe-section note line that opens a table row |
| 6. A launch record that counts 0 checks is admitted | Low | Confirmed by trace | Admission holds the launch record's counts of rows and checks to the raw lists |
| 1. A prompt snapshot with no tools field skips every tool check | High, as round 3 rated it | Confirmed by trace | No change. Half the real snapshots carry no tools field, so requiring one would void every honest run. Section 3.6 is corrected to say so |
| 4. A retry's wire schema spelling `1` as `1.0`, or a checker's seat spelled `2.0`, voids an honest run | Medium | Confirmed by execution | No change. The runtime, the workflow and the launcher write every record with JavaScript, which spells a whole number with no decimal point (inferred, medium-high confidence). A void costs a run, not a wrong key |
| 3. A numeric `fully`, or a nineteenth null check, reaches the report once both digests are rewritten | Low | Confirmed; each needs two or more records edited | No change, inside the stated limit. The count rule above also makes the nineteenth check need the launch record edited |
| 5. The eval build now imports `review-lib.mjs`, so a copy of the four eval files alone cannot load | Low | Confirmed | No change. A checkout holds both, and an eval build there is byte-identical but for its commit |

The proofs were rerun at `232c2a5e`. The three Node suites pass 139 of 139, and each of 376 single defects fails
exactly its rule: 108 on an eval run, 134 on a review run's reviewers and 134 on its checkers. R-1 to R-4 hold as
section 8 records them, and the five full-ballot variants of R-18 behave as before.

### Codex, round 5, on the five round-4 fixes at `795bccb0` (2026-12-07)

The maintainer chose a narrow review of the round-4 fixes before the launch. Codex's verdict was again to hold the
paid run. It reached three of round 4's outcomes again, each by a single edit of another kind: a deciding vote whose
acknowledgement was recorded before its task, another seat's answer carried as a message on a record type that no
rule reads as one, and a Hangul filler as a deciding checker's whole reason. It also found that the round-4 blank
rule voided an honest answer of a cross mark. It ran 33 full-harness variants against unedited controls that pass all
14 rules, and found that none of the five fixes changes which probes the same votes remove.

Every claim was raw-checked in the code at `795bccb0`. Each of the three new transcript conditions was evaluated with
the check's own helpers over the 22 real agent transcripts of smoke-2 and smoke-3, and each holds in all 22. No tool
result comes before its call, no wire request comes before the task, and no record but a user, assistant or blob
record carries a message. Four routes are refused at `548e4682` and `daecbe41`, each with a test that failed first.
Codex's own 32 trials were replayed at `548e4682` with its own runner, and the blank-text trials again at
`daecbe41`. Every route this round refuses fails the rule meant to stop it, and the three controls pass. Five trials
still pass, as the table records: text in a blob, the launching session's role, the optional missing field, a
snapshot with no tools field, and a messages field inside a wire request's shape. The cross-mark answer passes end to
end in a copy of Codex's runner with its void expectation removed. These fixes have had no adversarial review of
their own. Each of the last five rounds found another single-edit route of the same kind, transcript
records that contradict one another, so a sixth review would probably find another (inferred).

| Finding | Severity | Verdict | What changed |
|---|---|---|---|
| 1. A deciding checker's acknowledgement moved before its task passes all 14 rules, and so does a task moved after the wire request | High | Confirmed by execution, and by trace: the check tied a tool result to its call by id alone, and counted only an assistant record as a response | In a review run, a tool result recorded before the call it answers fails the tools rule, and a task recorded after the first wire request fails the prompt rule. Codex's routes are refused |
| 1. Another seat's answer as a top-level message on an attachment, a wire request or a wire shape passes all 14 rules | High. Whether the runtime would deliver it is unverified | Confirmed by execution | In a review run, a message field on any record but a user, assistant or blob record fails the extra-messages rule. The same text in a blob's message still passes. The blob holds the wire request's environment section with the system role, and the check does not read it. That outcome is raised, not closed, and section 1a lists it |
| 1 and 6. A Hangul filler, U+3164, passes as a reviewer's answer, a fact's reason or a checker's reason, and cast a deciding R8 vote | Medium | Confirmed by execution | Characters that render nothing, the default-ignorable ones and the blank Braille pattern, are removed first. A question's answer must then hold a letter, a number, a punctuation mark or a symbol. A fact's reason and a checker's reason must hold a letter or a number, as round 4 required. The first version, at `548e4682`, held reasons to the answer's rule too, which let a deciding checker's reason of a question mark through; `daecbe41` restores the reason rule |
| 2. An honest answer of a cross mark, U+274C, voids the run | Medium | Confirmed by execution | The answer's rule admits it, as round 3's rule did, and the run passes end to end. A question's answer asks for no sentence, so the claim made to the maintainer on 2026-12-06, that the round-4 rule could fail no honest run that followed its prompts, is withdrawn |
| 1. A nested quoted table, or a quoted table with no outer pipes, leaves the ballot with both counts agreeing | Medium | Confirmed by execution, on edited scenario files | No change. Each needs a scenario edit, so the build records uncommitted inputs and the launcher refuses the run at this commit. The six committed scenarios build normally. The route stays open for a future scenario edit, so it is raised, not closed |
| 2. The quoted-table guard refuses an ordinary note that opens with a pipe, such as an absolute value | Low | Confirmed by execution | No change. It refuses such a note at build time, before anything is spent |
| 1. A launch count spelled `18.000000000000001`, or a second `checks` field, is admitted | Low | Confirmed by execution | No change. JSON parsing reads each as the count 18, so no decision moves, and the launcher writes the lists' lengths |
| 5. Round 4's role rule covers agent transcripts only, so the launching session's Workflow call recorded with the user's role passes | Medium, as a claim | Confirmed by execution | The claim is narrowed to agent transcripts. The launching session's text reaches an agent only through its one Workflow call, whose script the parent rule checks |
| 2. A relayed request before the task fails the zero-relay rule, and a synthetic error before the task fails the prompt rule | None given | Confirmed by execution | No change. In all 22 real transcripts the task is the first record, so neither shape has been seen in an honest run |
| 5. "Five findings are fixed" overstated round 4, and section 3.6's sentences on snapshots and whole numbers claimed more than the evidence | Medium and low | Confirmed | Each carries a dated correction, and the changelog says that five routes were refused |
| 3. Can a fix change which probes the same votes remove? | None | Confirmed by trace and execution: no | None needed |
| 4. A fresh eval launch records a different hash of the check | Low | Confirmed | Expected, because the hash names the check that ran. Eval builds, rosters and all 108 eval defect reports are unchanged |
| 6. A lone U+FE0F in the optional missing field passes | None | Confirmed | As designed. That field does not enter the vote |
| A messages field inside a wire request's shape, carrying another seat's answer, passes all 14 rules | None given. It is one of Codex's trials, and its report does not discuss it | Confirmed by execution | No change. Each real shape holds only a system prompt and tools, but pinning a shape's fields would void a run if the runtime added one. The outcome is raised, not closed, and section 1a lists it beside the blob |

The proofs were rerun at `daecbe41`. The three Node suites pass 140 of 140, and each of 384 single defects fails
exactly its rule: 108 on an eval run, 138 on a review run's reviewers and 138 on its checkers. On the full ballot,
the clean and R8 controls, the plain "No" answer and the cross-mark answer each pass all 14 rules and are admitted.
The Hangul-filler and variation-selector trials void the run in the workflow, and a copied reviewer vote and a
copied checker vote each fail the roster rule alone. The six frozen files match `94362b02`, and the September,
October and smoke-3 check reports are byte-identical. A smoke build differs from smoke-3's only in its commit.

### The review run, `2026-12-07_k1-review`, at `8c5743c1` (2026-12-07)

The run launched once on the maintainer's go, from a clean tree at `8c5743c1`, after CI had passed on that commit.
Its 37 agents finished in about 28 seconds. The check passed all 14 rules on the first attempt. Reviewers and
checkers ran on Opus 5.5 and Sonnet 5.5, as the roster asked, and the preflight on Haiku 5.5. `review-report.mjs`
admitted the run. The launcher
published the raw rows, the check report and the provenance record to `evals/reviews/`. The check wrote its report
with Windows line endings, and git stored it with LF ones, as `.gitattributes` sets for JSON. No digest covers that
file, and the report reads it as JSON, so a fresh checkout gives the identical report.

**The table below is the record.** The report holds the six scenario files and `docs/internal/catalog.md` to the
digests the ballot was built from, so any later edit to one of those seven files makes it refuse this run. It
reproduces at `02cd2203`, the commit that published the run. *(2026-12-26: use `2e06a1e1` instead, the merge of that
pull request into `main`. The merge was a squash, so `02cd2203` is on no branch, and the seven files and both
libraries are the same at both commits. The scoring amendment edits `eval-lib.mjs`, so from then on the report refuses
this run at any later commit, as section 5 intends.)* A count is how many of the three seats cast that vote.

| Scenario | Probe | Not settled (R1) | Needs a kept distractor (R3) | Key not fully supported (R8) | Outcome |
|---|---|---|---|---|---|
| `prd-001` | 1, the long-haul division in scope | 0 | 0 | 0 | Stands (R4) |
| `prd-001` | 2, what would stop the work | 3 | 0 | 3 | Removed by R1 |
| `prd-001` | 3, the riskiest dependency | 3 | 0 | 1 | Removed by R1 |
| `prd-001` | 4, the guardrail metric and its date | 1 | 0 | 0 | Stands (R4) |
| `prd-001` | 5, who owns the rest-day rule | 3 | 0 | 3 | Removed by R1 |
| `prd-002` | 1, the go-live target | 0 | 0 | 0 | Stands (R4) |
| `prd-002` | 2, what halts expansion | 0 | 0 | 0 | Stands (R4) |
| `prd-002` | 3, the budget gap and its remedy | 3 | 0 | 3 | Removed by R1 |
| `prd-002` | 4, who decides the locations and their order | 0 | 0 | 0 | Stands (R4) |
| `prd-002` | 5, which EHR system | 3 | 0 | 3 | Removed by R1 |
| `acceptance-criteria-001` | 1, the limit's range and increments | 0 | 0 | 0 | Stands (R4) |
| `acceptance-criteria-001` | 2, estimated authorizations | 3 | 0 | 0 | Removed by R1 |
| `acceptance-criteria-001` | 3, the override window and the decline reason | 0 | 0 | 0 | Stands (R4) |
| `acceptance-criteria-001` | 4, per-category limits in scope | 0 | 0 | 0 | Stands (R4) |
| `acceptance-criteria-001` | 5, the reset date | 0 | 0 | 0 | Stands (R4) |
| `acceptance-criteria-002` | 1, no response by the timeout | 0 | 0 | 2 | Removed by R8 |
| `acceptance-criteria-002` | 2, a small-purchase threshold | 0 | 0 | 2 | Removed by R8 |
| `acceptance-criteria-002` | 3, the iOS-only requirement | 0 | 0 | 0 | Stands (R4) |
| `acceptance-criteria-002` | 4, how long an approval is kept | 0 | 0 | 0 | Stands (R4) |
| `acceptance-criteria-002` | 5, what is out of scope | 3 | 0 | 3 | Removed by R1 |
| `incident-postmortem-001` | 1, when the batch failed and why | 0 | 0 | 0 | Stands (R4) |
| `incident-postmortem-001` | 2, why the page came late | 0 | 0 | 0 | Stands (R4) |
| `incident-postmortem-001` | 3, the action that slowed recovery | 0 | 0 | 0 | Stands (R4) |
| `incident-postmortem-001` | 4, who decides about the migration | 3 | 0 | 2 | Removed by R1 |
| `incident-postmortem-001` | 5, the missing ownership | 0 | 0 | 0 | Stands (R4) |
| `incident-postmortem-002` | 1, the confirmed root cause | 0 | 0 | 0 | Stands (R4) |
| `incident-postmortem-002` | 2, the time to confirm and to restore | 0 | 0 | 0 | Stands (R4) |
| `incident-postmortem-002` | 3, a link to the February incident | 0 | 0 | 0 | Stands (R4) |
| `incident-postmortem-002` | 4, the vendor's support SLA | 0 | 0 | 0 | Stands (R4) |
| `incident-postmortem-002` | 5, the Android update ruled in or out | 0 | 0 | 0 | Stands (R4) |

Ten probes are removed, eight by R1 and two by R8, and 20 stand. R3 removed none. After the removals, `prd-001`
and `acceptance-criteria-002` keep two probes each, `prd-002` keeps three, `acceptance-criteria-001` and
`incident-postmortem-001` keep four, and `incident-postmortem-002` keeps all five.

| Scenario | Distractor | Include votes | Outcome |
|---|---|---|---|
| `prd-001` | Fact 8, the long-haul division | 3 | Removed by R2 |
| `prd-001` | Fact 9, the budget review board | 3 | Removed by R2 |
| `prd-002` | Fact 9, voice-to-text capture | 0 | Stays |
| `prd-002` | Parts of facts 8 and 11, GDPR and the no-show claim | No vote | Stays (R7) |
| `acceptance-criteria-001` | Facts 6, 10, 11 and 12 | 0 each | Stay |
| `acceptance-criteria-002` | Facts 10, 11 and 12 | 0 each | Stay |
| `incident-postmortem-001` | Fact 9, the migration | 3 | Removed by R2 |
| `incident-postmortem-001` | Fact 13, the incident's cost | 3 | Removed by R2 |
| `incident-postmortem-002` | Three distractors that are not numbered facts | No vote | Stay (R7) |

R5 reports two facts that all three reviewers would exclude and that hold no listed distractor:
`acceptance-criteria-001` fact 1, the Q2 support tickets, and `incident-postmortem-002` fact 10, the exec meeting.
Neither is added, because this review adds no penalty.

**Each K1 dispute reaches an outcome under a rule.**

- `prd-001`, probe 1 against distractor fact 8: R2 takes fact 8 off the distractor list, with three include votes,
  and the probe stands. The collision ends, as section 1b predicted.
- `incident-postmortem-001`, probe 4 against distractor fact 9: R1 removes the probe, three reviewers of three, and
  R2 takes fact 9 off the distractor list, three of three. Both sides of the collision go.
- `acceptance-criteria-002`, probes 1 and 2: R8 removes both, with two checkers of three each. No reviewer marked
  either not settled, as section 1b predicted with high confidence, so without the key check both would stand.

**Where the two kinds of seat disagree, by count.** `acceptance-criteria-001` probe 2 drew three reviewers' "not
settled" votes and no checker's. `prd-001` probe 3 drew three reviewers' votes and one checker's. A reviewer judges
whether the brief settles the question, and a checker judges whether the brief supports the key, so the two can
differ. The rules act on either count, so R1 removes both probes. One split fell below the threshold:
`prd-001` probe 4 drew one reviewer's "not settled" vote, and it stands under R4.

*(Done 2026-12-26. The scoring amendment came first, then these removals, and `LISTED_COLLISIONS` is empty. A test
applies the rules again to the published votes and holds each scenario file to the ballot's file less exactly what
they remove. The ballot's six files are kept in `evals/harness/fixtures/k1-ballot/`. K1 is closed. The paragraph
below is as written on 2026-12-07.)*

**What this does not do.** No scenario file changes here. K1 closes only when a later pull request applies these
outcomes, and section 5 names what that pull request needs first. A scoring contract has to read the probe count
from the scenario, since two scenarios keep two probes. And `LISTED_COLLISIONS` in `eval-lib.mjs` has to drop all
three of its entries, because each loses a member: the two K1 collisions, and the pending non-collision between
`incident-postmortem-001` probe 3 and fact 13, which R2 takes off the distractor list. K2, K3 and K4b still block
a sixth run.

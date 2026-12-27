# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) 1.1.0, and this
project adheres to [Semantic Versioning](https://semver.org/).

The customer-facing announcement for each release lives in [`docs/releases/`](docs/releases/) and is
written using this library's own `release-notes` template. This file is the record; that is the
announcement. The distinction is the one the `release-notes` bundle teaches: a changelog is for
people who want every change, release notes are for people who want to know what it means for them.

## [Unreleased]

### Changed

- **The disputed scenario keys (K1) are settled: 10 of the 30 probes and 4 of the 17 distractors are removed.** The
  blind review run of 2026-12-07 called for each removal under rules fixed before it ran. A test applies those rules
  again to the published votes and holds the scenario files to the result. Every writer's brief is unchanged. Two
  scenarios keep only two probes, so their probe scores are coarse, and `prd-001` and `incident-postmortem-001` keep
  no distractor. Three known problems still block a sixth run: the gate calculations (K2), the probe measure (K3) and
  the web-enabled blind author (K4b).

- **An eval's probe score is now the share of a scenario's probes a document answers, not a count out of five.**
  The K1 key removals leave scenarios with two to five probes, and an average of raw counts has no fixed scale.
  Each judge is asked about its own scenario's number of probes, and cannot report more than that. A scenario with no
  distractor sends judges no instruction about one. The build now refuses a probe row or a distractor that the parser
  would skip. Published results keep their counts, and their analysis output is unchanged. See the [protocol](docs/internal/eval-protocol.md), sections 3 and 6.

### Fixed

- **The eval transcript check no longer fails a clean full run for its judges' answer schemas.** Judges on panels of
  two and three documents get different schemas, and so do judges of scenarios with different probe counts. The check
  compared them all with each other. Now the build records each judge's schema and the check compares each judge with
  its own. A run built before this is checked as it was.

## [0.31.0] - 2026-12-25

A minor release with stricter fill checks and an expanded efficacy evaluation harness. See [the release note](docs/releases/v0.31.0.md).

### Added

- **A blind review run, built and launched once, gives each of the three disputed scenario keys (K1) an outcome**
  ([plan](docs/internal/eval-blind-review-plan.md), proposed). Changing a key changes the scoring instrument, and
  every agent this repository could start was contaminated, so the eval harness gains a third run kind. Its
  reviewers start through the same launcher as judges, with no tools. Each receives a catalog entry, a writer
  brief, the probe questions and the brief's numbered facts, assembled by code inside one fixed frame. The
  transcript check judges a review run as if the launch policy were final, pins each reviewer's answer schema to
  its scenario's, and holds every row's answer to that reviewer's own return. Rules fixed before any run turn
  the answers into key removals: no rule adds a key or a penalty. As first written, those rules would likely have
  left the two disputed `acceptance-criteria-002` probes standing, so a key check is added before launch. One
  isolated checker per seat and scenario sees each key beside its brief, and rule R8 removes a probe that two of
  three checkers find not fully supported. The plan predicts that R8 also removes probes outside the three
  disputes (its section 1c). `review-report.mjs` admits only a run that its
  launch record, its check and its raw digest all pass. The maintainer accepted the plan's five decisions on
  2026-12-06. The web-enabled `blind-probe-author` stays
  unisolated (K4b), so it must not author or change any scoring instrument.
  Codex reviewed the plan; its seventeen findings are logged with their dispositions in the plan's section 10.
  A second Codex review, of the code, found seventeen more and advised holding the launch. Four were high: one
  reviewer's vote could count twice, a row could pass with no reviewer behind it, a correct snapshot could cover a
  wire request that sent no schema, and an edited launch record could move a vote. Fifteen were then called fixed,
  each with a test that failed before its fix, and two are recorded as intended. *Corrected 2026-12-05: a third
  Codex review found that five of the fifteen held, five were closed only in part, and five could still be reached
  by a variant.* Round 3 returned seventeen findings, among them a new high route, an edited workflow result
  moving a vote, and two ways an honest run could fail. Fourteen are now fixed, thirteen with a test that failed
  first; the fourteenth stops eval runs hashing their tool definitions twice and changes no output. Three are
  unchanged: one lies inside the stated limit and two are as designed. The plan's new stop rule logs three routes
  as raised, not closed, because each needs coordinated edits to two or more records or to the code a report runs.
  Codex's own routes for the three round-3 highs are refused when replayed against the fixed check. A fourth
  Codex review, of the round-3 fixes and the key check together, advised holding the run. Two high routes let a
  checker's deciding vote stand on a transcript that contradicts itself: a record whose type and message role
  disagree, and a task recorded after the answer. Five of its routes are refused, each with a test that failed
  first, and Codex's own routes for them are refused when replayed. A sixth, a snapshot with no tools field, is left
  as it is, because half the snapshots of the two real smoke runs carry none. A fifth Codex review, of those five
  fixes, advised holding the run again. It reached three of their outcomes by other single edits: an acknowledgement
  recorded before the task, a message carried on an attachment or a wire record, and a Hangul filler as a deciding
  reason. It also found that the new blank rule voided an honest answer of a cross mark. Four more routes are
  refused, each with a test that failed first. Characters that render nothing are removed before a field is judged.
  An answer may then be a symbol, and a reason still needs a letter or a number. A message carried in a wire
  request's blob still passes, and the plan records it as a limit. Those four fixes have had no adversarial
  review of their own. Every new check applies to review runs only,
  so the September, October and smoke-3 check reports are byte-identical. The plan's section 3.6 lists the same
  gaps on the eval side, left to the maintainer. Building it surfaced a defect in the merged check: a full measured run, whose judges see panels of two and three
  drafts, would fail the tools rule even when clean. That fix is left to the maintainer.
  **The run launched once on 2026-12-07, on the maintainer's go, and was admitted**
  ([rows](evals/reviews/)). It passed all 14 rules on its first attempt and cost about USD 0.99. Its rules remove
  10 of the 30 probes, eight because the reviewers found the brief does not settle them and two because the checkers
  found their keys unsupported, and 4 distractors. Each K1 dispute reaches an outcome: the `prd-001` collision ends
  when its distractor leaves the list, the `incident-postmortem-001` probe and its distractor both go, and the two
  `acceptance-criteria-002` probes go under the key check. No key changes here. A later pull request applies the
  outcomes, after the scoring contract reads each scenario's probe count.

### Changed

- **The efficacy eval harness is rebuilt as version 2, and each run must now prove what its agents received**
  ([ADR 0096](docs/internal/decisions/0096-the-eval-harness-controls-every-agents-inputs.md), proposed). A build
  step embeds each role's inputs in the run script, so writers no longer read files and cannot reach the answer
  key. Writers and judges run as two agent types with no instruction files. Writers have no tools, and judges have
  none except the structured return that carries their verdict. Judges see drafts with
  fences and frontmatter removed, ATX headings in sentence case, and one shared word cap; the plan lists three
  shapes the cleaner leaves as limits. A run with a missing agent, a malformed verdict, a near-empty draft or an
  unexpected row is void. A launcher, `evals/harness/run-eval.mjs`, starts each run from an empty folder with the
  advisor, user settings, instruction files, auto-memory, MCP servers, skills and parent-session variables switched
  off. The session has the Workflow tool, and Read only because Workflow will not load a script without it. A transcript check, `tools/check-eval-run.py`, then applies 14 rules. It fails the run if the launching
  session or any agent received anything beyond its inputs, or if an agent's returned answer is not the one its
  transcript shows. It defends against runtime leakage and operator error, not against a forged transcript folder.
  It fails the 2026-09-03 and 2026-10-23 runs, as [the fix plan](docs/internal/eval-harness-fix-plan.md) records
  rule by rule. The launcher publishes a run's raw rows only after the check passes. `analyze.mjs` refuses a
  version-2 file unless its check report and provenance record both passed, for a measured run under a final launch
  policy, and gives identical output on all six earlier files. CI gains one step, "Eval harness self-tests", making
  35. Five adversarial reviews by Codex shaped the design and the code. The third found that 12 of the second
  review's 20 fixes were only partly closed, and added 12 new defects. Verifying the fixes found one more: two paths
  could print an agent's id or an off-roster label in the public report. Each now has a test that fails on the code before its fix, and the plan logs
  every finding. A smoke run on 2026-12-04 ran all eleven agents,
  and the check found no excluded input reaching any of them. The check voided it on three expectations that a clean headless run
  does not meet. With the maintainer's approval, the policy and the check now expect no relayed launch sentence,
  admit an agent's session context only when it is empty, and admit only the runtime's reminders naming offered
  tools. The fourth review found ways to pass those rules with excluded content, and a launching session that could
  carry instruction files unseen; those were fixed with tests, and the plan logs the limits that remain. A second
  smoke run under the new policy passed all 14 rules on 2026-12-05 and recorded no policy difference. The fifth
  review found several of the fourth review's fixes only partly closed. A typo in the launch policy could switch a
  guard off, and the launcher could publish a quoted email value it knew to protect. The check now validates the
  whole policy before reading any record, fails every rule on a malformed one, and pins the role offers, the model
  families and the never-allowed attachment types in code. The launcher now needs the session to report success,
  scans the rows' parsed strings, and keeps the rows local when it cannot read the agent ids. The build refuses a
  probe section with no table or with a second one. None of this changed the policy or the run script, and the
  second smoke run still passes under the new check. The fifth review's fixes have had no review of their own. A
  sixth measured run also waits on four known problems the plan names, and on 2026-12-05 the maintainer kept the
  launch policy provisional until they are fixed.

### Fixed

- **Fill checks catch uppercase and mixed-case placeholders and unterminated guidance comments.**
  The CLI and MCP identify the unfinished name or the comment's source line. Stripping refuses before
  writing either file. A partial save with well-formed guidance preserves the draft bytes and adds no
  fill stamps. See [Filling a template](docs/how-to/filling-a-template.md#when-it-does-not-work).

- **The README no longer claims what the library cannot show, and its stale counts are gone.** The first line
  said humans and agents "reach for first" this library, and a later line called it "the indisputable
  best-in-class reference implementation". The library can show neither, so the first line now says what a
  bundle holds, and the second states the reference implementation as an aim with a link to the section that
  grades it. The heading "What makes a bundle best-in-class" is now "What a bundle is", with both in-page links
  and `AGENTS.md`'s pointer updated, and the closing tagline no longer asks to be trusted. `STATE.md`'s sentence
  quoting the old front-door claim is corrected with a dated note. The README, `docs/how-to/installing.md` and
  `STATE.md` said 112 template variants when the tree has 114, and the install guide said 60 bundles when it has
  61. Each now names no number, because no gated marker sits beside any of them, and only the MCP self-test
  asserts the variant count. The README quick start
  now gives the `mcp<2` pin the optional MCP server needs, which only the install guide gave before.
- **The 2026-09-03 and 2026-10-23 eval write-ups now record what their agents received and what their judges
  saw, measured from the run transcripts.** In September, 6 of 8 treatment drafts carried frontmatter naming their
  template, and 18 of 24 judges were shown one, including all 12 matched-session judges. In October, 9 of 48 judges
  were. In both runs, treatment drafts ran longer than control drafts. In October, all 76 agents, control writers
  included, received the maintainer's instruction files, this repository's `AGENTS.md` and an unrelated launch
  message. No score changed.
- **The 2026-09-03 and 2026-10-23 eval write-ups now name the judge panel that ran, and record four limitations.**
  Both said the 2026-09-03 run judged with Sonnet in all three seats. Its raw rows and transcripts record
  `claude-opus-5` in seat 3, as the protocol requires. Each write-up gains a dated "Known limitations" section. First,
  judges could consult an advisor model while scoring: 12 of 24 judges received advice in September and 7 of 48 in
  October. Second, writers are kept from the probes and distractors by instruction only. Third, one scenario per run
  has a probe that asks for a fact the judges are told to penalise. Fourth, judges saw drafts with frontmatter, which
  protocol section 5 says is stripped. No score changed, and the harness is not yet fixed.

## [0.30.1] - 2026-12-25

A patch release that removes the plugin's quality tier. The skills behave the same. Release note:
[`docs/releases/v0.30.1.md`](docs/releases/v0.30.1.md).

### Removed

- **The quality tier.** `library.json` no longer declares a tier for the plugin or for any component, and
  the README no longer shows the Gold quality badge. The Standard edition moves to 0.18. CI now runs agent-skills-toolkit
  v1.24.0, the first release that knows that edition, instead of v1.22.0. It checks the toolkit's 13 core
  rules, plus three house rules that the new `askit.config.json` names: G4 (`INDEX.md` matches its sources),
  S3 (the component list in `library.json` matches the disk) and S8 (a status in a skill's
  own file matches `library.json`).
  The same file keeps the core rule U4 (a skill's name matches its folder) as an error. The other house
  rules that the tier switched on are no longer checked. The skills behave the same. No skill description
  or instruction changed, and only the version number moved in each `SKILL.md`.

## [0.30.0] - 2026-12-03

A minor release: two bundles, the Business Model Canvas (the 60th) and the Value Proposition Canvas (the 61st),
both crediting Strategyzer and its authors. The skill descriptions gain both triggers, and the release trigger run
found no block. No MCP tool or install route changed. Release note:
[`docs/releases/v0.30.0.md`](docs/releases/v0.30.0.md).

### Added

- **`value-proposition-canvas` is the 61st bundle.** It is the one-page canvas that maps one customer segment's ranked
  jobs, pains and gains against what one offer does about them, and names the fit customers have yet to confirm, before
  the team commits to building. It is written as a hypothesis that is revised while it is tested, not as a validated
  result. It is the seventh `discovery-docs` member at `phase: discover`, by ADR 0095, and it ships one size, lean. Its
  guide and its companion open with a "Credit, and where to go deeper" block that credits Strategyzer, Alexander
  Osterwalder, Yves Pigneur, Greg Bernarda and Alan Smith, and links the covers of the two books it draws on, "Value
  Proposition Design" and "Business Model Generation", to Amazon; the template and the worked example keep the credit in
  a `canvas_credit` field. Strategyzer's permission has not been asked, because the maintainer deferred that on
  2026-12-01. The catalog gains entry 215. Closes #390. Counts, the manifest, `sections.json`, the atlas and all four skill
  descriptions are regenerated, and the skill descriptions gained the "Value Proposition Canvas" trigger. The paid
  trigger run that trigger needed ran on 2026-12-02 and found no block.
- **`business-model-canvas` is the 60th bundle.** It is the one-page description of how one business that already runs
  creates value for its customers, delivers it, earns from it, and what that takes, in nine blocks, written as a claim
  about the model as it runs rather than a plan or a decision. It is the ninth `strategy-docs` member at
  `classification: utility`, placed second in the chain, just before `lean-canvas`, by ADR 0094, and it ships one size,
  lean. Its guide, which the website shows, and its companion open with a credit block that credits Strategyzer, links
  the canvas page, and shows the covers of the two books it draws on, "Business Model Generation" and "Value Proposition Design", with links; the template keeps
  Strategyzer's requested credit in a `canvas_credit` field. The bundle's files are Apache-2.0, and the canvas's own
  Creative Commons Attribution-Share Alike 3.0 licence is credited, not applied to them. The build also corrects the
  `lean-canvas` guide, companion and example, which no longer call that type second in the chain, and corrects catalog
  row 4 to say the canvas describes a business that already runs. Closes #389. Counts, the manifest, `sections.json`,
  the atlas and all four skill descriptions are regenerated.
- **The docs now say what a finished fill looks like, and what to do when one fails.** A cold reader on
  2026-11-12 found that neither the README nor the getting-started tutorial said either. `docs/how-to/filling-a-template.md`
  gains "How to tell it worked", a five-point check that needs no tools, and "When it does not work", which maps each
  failure line of `tools/validate-fill.py` to its fix. It shows a real passing run of `tools/strip-template.py`
  followed by `validate-fill.py`, and says where the tool's checks are looser than a read. Before this change, the
  README's quick start and the tutorial named neither tool. Both gain a short pointer to that page, and so does
  `AGENTS.md`, which also names two traps: the check compares against the bundle's current template, and no worked
  example passes it.

### Changed

- **The skill-trigger suite gains a fill request for each Strategyzer canvas**, so it now sends 57 requests. Neither
  new case has a baseline, so the scorer reports each rather than comparing it. The release run on 2026-12-02, over
  the descriptions both canvases changed, found no block, and each canvas request loaded the fill skill on 5 of 5 runs.
- **The `decision-docs` contract names its five members.** Its first section named three roles and its second said
  "all three current members", although `spike-report` (ADR 0048) and `trade-study` had joined since under ADR 0022.
  Read alone, "three roles" had already misled one session. The section now lists the two later members beside a
  dated note, and it no longer says that only `adr` pairs with a skill. No admission rule and no contract version
  moved. The maintainer approved the change before it merged.
- **`business-model-canvas` links the built `value-proposition-canvas`.** Its guide and companion now point at the
  bundle with dated notes in place of the earlier statement that it was not built, and its meta drops the `future:`
  prefix from `value-proposition-canvas` in `related_templates`. The bundle's history records the change.
- **The backlog records the fresh read of the two Strategyzer canvases**, which the maintainer asked for on
  2026-11-14. It recommends admitting the Business Model Canvas and parking the Value Proposition Canvas. Nothing
  is admitted, queued or opened: both rulings and both licences wait on the maintainer.
  `docs/internal/backlog.md` sections 9.1 and 9.4 and `docs/internal/section9-candidates-plan.md` carry dated notes.
- **Both Strategyzer canvases are admitted, placed and specced, and queued for their builds.** The maintainer
  ruled on 2026-12-01 and accepted both records and every recommended spec choice the same day, after reading
  them. ADR 0094 places the Business Model Canvas in `strategy-docs` at `classification: utility`, as a ninth
  member. ADR 0095 places the Value Proposition Canvas in `discovery-docs` at `phase: discover`, under the
  contract's second cadence exception beside `lean-ux-canvas`. A DNV article, supplied by the maintainer, clears
  its software-audience check. Strategyzer asks software makers to seek its permission first; the maintainer
  deferred that request and chose to proceed. Both bundles stay Apache-2.0: the maintainer first chose CC BY-SA
  3.0 for the Business Model Canvas, then switched at the read. The `strategy-docs` contract moves to `0.6.0`
  and `discovery-docs` to `0.7.0`. Both specs are written in `tier2-specs.md`, with a shared design for crediting
  Strategyzer and the two books. Issues #389 and #390 hold both types at `status:queued`. No bundle or catalog
  row changes yet.

### Fixed

- **"Choosing a template" names both canvases and the built research report.** Its family map said 61 bundles and
  listed 59: neither Strategyzer canvas appeared, and the page still said the report that reads out a user study was
  not built, although `user-research-report` landed on 2026-10-27. Both canvases now sit in the family map and in
  the "what are you doing" lists.
- **The website no longer prints "Phase undefined" on 28 bundle pages.** `scripts/gen-site.mjs` read only `phase`,
  so every bundle on the `classification` axis showed "Phase undefined" in its meta strip and in the Bundles table.
  The generator now reads whichever axis a bundle carries, and `gen-site --check` fails on any "undefined", "null" or
  "NaN" printed as a frontmatter value, a meta-strip value or a table cell. Run against the old generator's output, the
  new check reports 84 leaks. The pages for `prd`, `acceptance-criteria` and `incident-postmortem` no longer say they
  have "not been measured": they link the efficacy runs that included them, read from `evals/results/`, and say that
  none of those runs shows the documents serve readers better. The homepage tagline drops a hand-typed "Fifty-three",
  and its first button now opens the Bundles page instead of one family page. The decision-docs family page gains
  Trade Study, which it had left out, and points at the generated list. Six stale passages in `README.md`, `STATE.md`,
  `evals/usage-log/README.md` and `docs/reference/pull-queue.md` are corrected: the skill count, the claim that every
  type ships two sizes, the efficacy record and a catalog count.
- **`strip-template.py --allow-placeholders` now keeps the guidance comments, as it always claimed to.** Its
  refusal message, its docstring, the 0.6.0 entry below and both fill skills all said a partial save keeps the
  comments as resume state. In fact it stripped every one, so a saved draft came back with its placeholders and
  without the guidance that says what each one wants. No test checked it. While placeholders remain, the flag now
  writes the document back unchanged and stamps nothing, because a draft has not been filled yet; once none
  remain, it strips and stamps as before. The MCP server's `stamp_and_strip` calls the same code, so its
  `allow_placeholders` behaves the same way. `tools/test-strip-template.py` gains five assertions, and three of
  them fail against the old code. Found by a Codex review of the fill guidance. A draft saved with the flag before
  this fix has lost its comments; the filling how-to says how to restore them.
- **The getting-started tutorial no longer says every bundle ships two sizes and eight files.** Some ship only
  `lean` and have seven files, and a bundle with more than one format has more than eight.
- **ADR 0056 (build cost is measured) gains a correction dated 2026-11-30** for the two generator fixes that narrowed
  which agents count toward a build: PR #313 on 2026-10-22, and PR #343 on 2026-10-31. The decision is unchanged.
- **Two citations into `atlas/catalog-data.json` in `docs/internal/tier2-specs.md` are remapped and pinned to a
  commit.** The experiment design doc's and experiment readout's catalog rows had moved down 12 lines as rows were
  added above them.

## [0.29.0] - 2026-11-30

A minor release: the skills split into four, by family group, so every description has room for new types
again. One bundle changed (`user-research-plan` 0.2.0). No MCP tool or install route changed. Release note:
[`docs/releases/v0.29.0.md`](docs/releases/v0.29.0.md).

### Added

- **Two new skills, `plt-fill-engineering-doc` and `plt-grade-engineering-doc`, and the skills split by family
  group.** One description could not name a 60th type under the 1,024-character cap. Now `plt-fill-template` and
  `plt-grade-doc` name the 28 product-group types (strategy, discovery, research, experimentation and delivery
  documents), and the two new skills name the 31 engineering-group types (decision, quality, governance,
  standards, process and communication documents). The descriptions measure 538, 546, 606 and 614 characters.
  The engineering skills' `SKILL.md` and `references/` are generated from the product skills by
  `tools/gen-skill-descriptions.py`, and `--check` fails on a hand edit. Any skill still fills or grades any of
  the 59 types; the split changes which skill a request loads, not what it can do.
  [ADR 0093 (generated skill descriptions, split by family group)](docs/internal/decisions/0093-skill-triggers-split-by-family-group-and-generated-from-the-manifest.md)
  is accepted with this change.

- **`user-research-plan` 0.2.0 gains a Diary Entries section**, in the full variant only, as
  [ADR 0092 (diary study plan declined as a separate type)](docs/internal/decisions/0092-diary-study-plan-is-declined-as-a-separate-type.md)
  ruled. For a diary study it asks when participants make an entry (event, interval, signal, or a mix) and the
  minimum entries owed for the incentive, with any maximum. Any other study writes one N/A line. These are the two
  of Nielsen Norman Group's nine diary items with no other home in the plan; the other seven already had homes.
  The guide gains rubric row 12, and the full threshold moves from 16 of 22 to 18 of 24. Closes issue #368.

- **The skill descriptions are generated from the manifest.** Each bundle's meta gains a required `trigger_name`,
  the phrase its skill descriptions list it under, and `manifest.json` carries it. A new generator,
  `tools/gen-skill-descriptions.py`, writes the descriptions from those phrases and a hand-chosen order table, and
  its output matches the v0.28.1 descriptions character for character, so no trigger moved. Two new CI steps run it
  with `--check` and run its fixture self-test. They fail when a bundle is missing from the list, and when a
  description would pass the 1,024-character cap, which is the signal to split the skills. Decision record:
  [ADR 0093 (generated skill descriptions, split by family group)](docs/internal/decisions/0093-skill-triggers-split-by-family-group-and-generated-from-the-manifest.md),
  accepted with the four-skill split above.
- **The skill-trigger suite moves into the repository**, at `evals/skill-triggers/`. Its requests, 55 since the pasted pair below, check which
  skill a fresh agent loads. `run.py --go` runs the procedure a description change needs: every request at 5 runs
  on the new wording, and the fragile requests at 15 runs on both the new wording and the latest release. Its
  scorer blocks the release when a fragile request drops 3 or more runs in 15. It costs an estimated USD 18 to 22 with four
  fragile requests, and `--smoke` proves the harness starts for USD 0.05.

### Changed

- **The trigger suite's fragile rule now blocks on requests that carry their material.** Two new cases,
  `data-dictionary-pasted` and `spike-report-pasted`, paste a schema or spike notes into the request and block at
  3 or more fewer runs in 15. The original pair, which asks with an empty test folder, still runs at 15 and
  prints `READ`. On 2026-11-29 every loss the split showed came from that empty folder, and with the material
  pasted in, the split and v0.28.1 both loaded the right skill 15 of 15 times. The suite now holds 55 requests.

### Fixed

- **`evals/skill-triggers/build-arm.py` no longer crashes when the temp folder is on another drive.** On Windows,
  `os.path.commonpath` raises an error for paths on different drives, so `run.py --go` stopped before its first
  call from a checkout on E: with the default temp folder on C:. A path on another drive is now treated as
  outside the repository, and a folder inside it is still refused.

## [0.28.1] - 2026-11-26

A patch: both skill descriptions now name competitive analysis. No bundle, template, MCP tool or install
route changed. Release note: [`docs/releases/v0.28.1.md`](docs/releases/v0.28.1.md).

### Changed

- **Both skill descriptions now name competitive analysis**, so a request worded only as "competitive analysis"
  reaches the skills. To fit the 1,024-character cap, three names shorten: "use case specification" to "use case",
  "retrospective notes" to "retrospective", and "user persona" to "persona". The descriptions measure 1,013 and
  1,021 characters. A trigger test chose this wording with `claude plugin eval` on Sonnet, over 33 requests at 5
  runs each. The change loaded the right skill on 163 of 165 runs, and the previous wording on 156. Two rewrites
  that shortened more names did worse. A short category-plus-examples description reached 89 of 110 runs, and a
  grouped list reached 150 of 165, because "test case" compressed into "test plan, case" stopped triggering.

## [0.28.0] - 2026-11-25

A minor release with one new bundle: `competitive-analysis`, the 59th and the eighth `strategy-docs` member. No MCP
tool or install route changed. Release note: [`docs/releases/v0.28.0.md`](docs/releases/v0.28.0.md).

### Added

- **Competitive analysis**, the 59th bundle and the eighth `strategy-docs` member, a `utility` by
  [ADR 0091](docs/internal/decisions/0091-competitive-analysis-joins-strategy-docs-as-an-eighth-member.md). It says who
  else serves the customers the strategy chose, compares them on what those customers value, and says what that means
  for the product's direction. It is kept as a series of dated versions, each refresh adding one. It ships lean and
  full: full adds a short brief per main rival and a scorecard rated against the customers' jobs. Its worked example is
  Acme Analytics' analysis for the Recurring Analyst segment, dated between the FY26 strategy and the positioning
  statement, with fictional rivals. Its research log holds 56 sources. Catalog entry 11 moves to built, and its
  aliases, named source and sizes are corrected. Closes #361. Its build cost $15.99 at API list rates, for 17
  agents, 16 on Sonnet 5.5 and an Opus head writer; the report is in [`bundle-builds/`](bundle-builds/INDEX.md),
  and its landing sweep ($1.03) is recorded beside the totals.

### Changed

- **Competitive analysis moves to 0.1.1, after a Codex review.** A read-only Codex review raised 13 findings, and
  every one was checked against its source before it was applied; none failed. The guide's rubric gains a floor: a 0
  on the implications row or the refresh row fails the document whatever the total. The templates' GOOD texts stop
  contradicting each other on a fact marked unknown, and the example routes a positioning claim it had waved through.
  Readings of Klue, Blank and the status-quo sources are corrected, and the research log's quotation count is now
  203. No section, field or placeholder changes, and the example keeps its 0.1.0 stamp.
- **The positioning statement's chain comment names its place after the competitive analysis** (`positioning-statement`
  0.1.1). It said "third", stale since the Lean Canvas joined second. One guidance comment changes; no section, field or
  placeholder does. Dated notes in the positioning statement and the North Star metric now place them fifth and sixth
  among the built members.
- **The strategy-docs contract states what the competitive analysis's example owes the family** (0.5.1). It
  compares the rivals for the segment the product strategy chose, counts the status quo among the positioning
  statement's alternatives, and names no real vendor. Where a finding shows that a sibling's claim is too broad, the
  example names the claim and routes it to that sibling's owner. The maintainer read and accepted it on 2026-11-24.
  No structural obligation changed.

## [0.27.0] - 2026-11-22

A minor release with two new bundles: `design-principles`, the 57th, and `product-principles`, the 58th, the
ninth and tenth `standing-standards` members. No MCP tool or install route changed. Release note:
[`docs/releases/v0.27.0.md`](docs/releases/v0.27.0.md).

### Added

- **Product principles**, the 58th bundle and the tenth `standing-standards` member, a `foundation` by
  [ADR 0090](docs/internal/decisions/0090-product-principles-joins-standing-standards-as-a-foundation.md). It is the
  short standing set of beliefs a product team agrees once and uses to settle product trade-offs: what to build, for
  whom, and what to refuse. Each principle carries a statement, why the team holds it, the trade-off it accepts, what it
  rules out and a decision it settled. It ships one size, `lean`, with a worked example. The catalog gains entry 214
  for the type. Closes #360. Its build cost $13.85 at API list rates, for 17 agents, all on Sonnet 5.5; the report
  is in [`bundle-builds/`](bundle-builds/INDEX.md), and its landing sweep ($1.21) is recorded beside the totals.
- **Design principles**, the 57th bundle and the ninth `standing-standards` member, a `foundation` by
  [ADR 0089](docs/internal/decisions/0089-design-principles-joins-standing-standards-as-a-foundation.md). It is the
  short standing list of value statements a team agrees once and uses to frame and settle decisions about the
  experience of its product, each with what it rules out, a question a reviewer asks, what it rests on and a
  decision it settled. It ships one size, `lean`, with a worked example. The catalog gains entry 213 for the type.
  Closes #359. Its build cost $11.60 at API list rates, for 17 agents, all on Sonnet 5.5; the report is in
  [`bundle-builds/`](bundle-builds/INDEX.md). That figure includes a landing-sweep agent ($0.80) that the report
  could not tell apart from the build, so the build alone is $10.80.
- **Three document types are admitted, and one is declined, after admission sweep 8.** Design principles
  ([ADR 0089](docs/internal/decisions/0089-design-principles-joins-standing-standards-as-a-foundation.md)) and
  product principles ([ADR 0090](docs/internal/decisions/0090-product-principles-joins-standing-standards-as-a-foundation.md))
  join `standing-standards` as `foundation` members. That contract's membership sentence widens to admit a standard
  the team's product decisions are judged against. Competitive analysis
  ([ADR 0091](docs/internal/decisions/0091-competitive-analysis-joins-strategy-docs-as-an-eighth-member.md)) joins
  `strategy-docs` as a `utility` member, by an eighth question. The diary study plan is declined as a separate type
  ([ADR 0092](docs/internal/decisions/0092-diary-study-plan-is-declined-as-a-separate-type.md)); `user-research-plan`
  will gain a conditional diary block instead. Design principles and product principles were built on 2026-11-20, as the entries above record; competitive analysis is not built yet.

### Changed

- **Both skills now recognize a request for design or product principles.** An agent decides whether to load a
  skill from its description, so a type missing from it may never reach the skill. To fit the new trigger under
  the 1,024-character cap, the fill skill drops its closing sentence that most bundles ship lean and full sizes,
  and the grade skill's opening no longer says it returns "a report card". No existing trigger was removed.
- **The product strategy one-pager's Product Principles guidance now points at the product principles bundle**
  (`product-strategy` 0.1.1). One guidance comment changes; no section, field or placeholder does. A team that
  keeps a standing set, with an owner and a review trigger, now writes it with `product-principles` and names its
  most-used rules in the one-pager.
- **The terms rule is lifted.** Since 2026-10-25, research agents had not read pages on sites whose terms of use bar
  automated reading. The maintainer lifted that rule on 2026-11-14 for public pages and for books they own. Agents
  still never get past a login, a paywall or a bot block, licences still decide what a template may copy, and every
  quote is still checked. The runbook's [terms rule](docs/internal/bundle-pipeline.md) keeps the old rule and its
  site list as a record, and the build workflow's research prompt changed to match.

- **Researched document types that never reached an issue now have a committed home.** Research runs named more
  candidate types than the maintainer queued, and the rest sat only in gitignored reports.
  [`backlog.md`](docs/internal/backlog.md) section 9 lists each one with its named source, the run's confidence,
  what the run left open, and a proposed next step. It covers the PM-resources Standard run and its pilot, the
  Define re-score, the 2026-10-04 ranking, and the types shipped guides name without a catalog row. No type is
  admitted, queued or declined, and no catalog row changed.

### Fixed

- **Design principles and product principles move to 0.1.1, after a Codex review.** A read-only Codex review of both
  bundles, checked line by line by a Sonnet verifier, found that each guide's rubric let a set with no owner, no
  owned review trigger and no conflict resolution pass on its total. A 0 on any of those three rows now fails the set.
  Five claims that no source said something were wrong, because cached sources the bundles already cite say it:
  NN/g on naming which principle wins in which context, Productboard's two prompts, Monzo's and Pay.com's declined
  options, and GOV.UK's reuse licence. Each is corrected, and two wider claims about "every set read" are narrowed to
  the eight sets tabulated. No section, field or placeholder changes, and both examples keep their 0.1.0 stamp.
- **The positioning statement and the North Star metric state their current places in the `strategy-docs` chain.**
  Both still counted from before the Lean Canvas joined second on 2026-10-30. Dated notes now say fourth and fifth
  among the built members; competitive analysis, specced but not built, sits ahead of both in the contract's chain.
  Neither version changes.
- **The section 9 candidates plan is marked superseded.** It now opens with what is built, what is open and where each
  open item lives, including issue #368 for the diary block that
  [ADR 0092](docs/internal/decisions/0092-diary-study-plan-is-declined-as-a-separate-type.md) ruled and nobody built.
- **The README's Tier-1 floor row counted thirty Tier-2 types.** It now says thirty-two, after the two principles
  bundles, and so does the status line.

## [0.26.0] - 2026-11-13

A minor release with one new bundle: `platform-device-support-matrix`, the 56th and the eighth `standing-standards`
member. No MCP tool or install route changed. Release note: [`docs/releases/v0.26.0.md`](docs/releases/v0.26.0.md).

### Added

- **The platform and device support matrix**, the 56th bundle and the eighth `standing-standards` member, a
  `foundation` by
  [ADR 0088](docs/internal/decisions/0088-platform-device-support-matrix-joins-standing-standards-as-a-foundation.md).
  It is the standing page that states which browsers, operating systems and devices a product supports, at what
  grade, and which of them the team tests on. It ships one size, `lean`, with a worked example for a fictional
  ferry-booking site. Its research log holds 36 sources. The catalog gains entry 212 for the type. Closes #353.
  Its build cost $11.55 at API list rates, for 16 agents, all on Sonnet 5.5; the report is in
  [`bundle-builds/`](bundle-builds/INDEX.md).
- **The platform and device support matrix is admitted and specced**, by
  [ADR 0088](docs/internal/decisions/0088-platform-device-support-matrix-joins-standing-standards-as-a-foundation.md)
  (accepted). It joins `standing-standards` as a `foundation`, the family's eighth member, and the contract moves to
  `0.7.0`. Four named sources publish the matrix, led by the GOV.UK Service Manual and GOV.UK Frontend's support
  grades. The spec is in [`tier2-specs.md`](docs/internal/tier2-specs.md), and the build is #353. The maintainer
  accepted the placement after reading the contract change. The bundle was built on 2026-11-12, as the entry above
  records.

### Changed

- **The product discovery plan is declined, for now**, by
  [ADR 0087](docs/internal/decisions/0087-product-discovery-plan-is-declined.md). Its parts already live in the project brief, the user
  research plan and the product strategy, and its one source asks not to be read as a template. The `project-brief`
  guide gains a paragraph naming what a brief for a discovery effort should add, and its research log gains two
  sources. Every candidate admission sweep 7 judged is now ruled on.
- **The seven Define candidates that one read could settle have had that read.** The proto-persona, NASA's needs,
  goals and objectives, the accessibility conformance target and the Behavioural Insights Team's Target phase stay
  out of `define`. The platform and device support matrix returns for an admission sweep outside it. The DoD
  Initial Capabilities Document and a regulatory requirements register stay short of evidence.
  [`backlog.md`](docs/internal/backlog.md) section 4 gives the reason for each. No candidate is admitted, and no
  catalog row changed.
- **Both skills now recognize a request for a browser or device support matrix.** An agent decides whether to load a
  skill from its description, so a type missing from it may never reach the skill. To fit the new trigger under the
  1,024-character cap, the fill skill's closing sentence now says only that most bundles ship lean and full sizes.
  The grade skill's opening sentence also lost the words "researched" and "quoting it". No existing trigger was
  removed.

### Fixed

- **Several counts outside the gated markers had gone stale.** The README's at-a-glance table said the catalog
  holds 211 types and the MCP server addresses 105 template variants. It holds 212 and addresses 108. Its Tier-1
  floor cell said the other twenty-nine bundles are Tier-2 types, when they are thirty Tier-2 types and one Tier-3
  type. The install guide said 103 variants, said the skills-only route carries none of "the 53 bundles", and said
  there are two routes before describing three. The template-choosing guide said the library ships 48 bundles and
  covers a 210-type catalog; it now states neither count. `STATE.md`'s agent-surface row said 107 variants, and its governance
  row said the research-log gate checks 48 of 54 logs with a 116-assertion self-test; it checks 50 of 56 with 118.
  `library.json`'s description said 47 of the 55 bundles ship a full template, when there are 56.
- **The README's bundle anatomy said every bundle holds eight files.** A single-size bundle ships seven, with no
  full template, as `AGENTS.md` already said. A cold read of the new bundle's documents found the mismatch, and the
  anatomy section now says so.
- **The README's `standing-standards` passage misstated what the research found on review triggers.** It said only
  the definition of ready's literature supplies one, among four researched. The family has seven members, and the
  sources for four of them name a condition that should prompt a review: the definition of ready, the test strategy,
  the production readiness review and the business continuity plan. The passage now names which members those are.

## [0.25.0] - 2026-11-07

A minor release with one new bundle: `requirements-traceability-matrix`, the 55th and the first built Tier 3
type. No MCP tool or install route changed. Release note: [`docs/releases/v0.25.0.md`](docs/releases/v0.25.0.md).

### Added

- **The requirements traceability matrix's build cost is published**: $10.92 at API list rates for the usual
  15 agents, all on Sonnet 5.5, in [`bundle-builds/INDEX.md`](bundle-builds/INDEX.md). Sonnet 5.5 reads cache
  at half Sonnet 5's price, so compare its weighted total (6,798,369), not its dollars, with earlier builds.
  The report generator had no price for Sonnet 5.5 and showed the build as $0.00. Its price table now carries
  that model, every row was re-checked against Anthropic's pricing page on 2026-11-07, and no price moved, so
  the 38 reports that embed the table changed only in that table and its date.
- **The Lean UX Canvas's build cost is published**: $17.52 at API list rates for the usual 15 agents, all
  on Sonnet, in [`bundle-builds/INDEX.md`](bundle-builds/INDEX.md). `v0.24.0` held the report back.
- **`requirements-traceability-matrix`, the 55th bundle, the eighth `governance-docs` member and the first built Tier 3 type.**
  The standing table that links each requirement to what verifies it, so that a requirement with no verification
  can be seen. A contested type: its guide leads with who should not keep one, and this bundle's research found no
  named software team outside regulated or safety-critical work that describes keeping one. It states no
  regulation's requirements, and the maintainer accepted on delegation that decision D4 does not reach it, as [ADR 0084](docs/internal/decisions/0084-requirements-traceability-matrix-joins-governance-docs-as-an-eighth-member.md) records.
- **The requirements traceability matrix is admitted to `governance-docs`**, by
  [ADR 0084](docs/internal/decisions/0084-requirements-traceability-matrix-joins-governance-docs-as-an-eighth-member.md).
  The contract moves to `0.6.0` with one new clause, and the spec is written.
- **The manager user guide is declined, for now**, by
  [ADR 0085](docs/internal/decisions/0085-manager-user-guide-is-declined.md). It clears admission, and the
  maintainer chose not to open a family for it.
- **The product opportunity assessment is declined, for now**, by
  [ADR 0086](docs/internal/decisions/0086-product-opportunity-assessment-is-declined.md). The lean business case
  already does its job. The `business-case` guide gains a paragraph naming the questions a new-product case should
  add.
- **`firstround.com` joins the excluded-sites table** in
  [`bundle-pipeline.md`](docs/internal/bundle-pipeline.md). Its terms bar crawling, and earlier agent runs had
  read First Round Review before anyone checked them.

### Changed

- **Both skills now recognize a request for a traceability matrix.** An agent decides whether to load a
  skill from its description, so a type missing from it may never reach the skill. Both descriptions were
  tightened to fit the new trigger under the 1,024-character cap, and no existing trigger was removed.

### Fixed

- **`STATE.md` said the MCP server addresses 105 template variants.** It addresses
  107, as `manifest.json` and the server's self-test agree, since the traceability matrix added its two.
- **The build-cost report generator billed an admission sweep to the one candidate that became a bundle.**
  It gave a whole workflow run to the only known bundle among its labels, so admission sweep 7, which
  judged five candidates with 20 agents, was counted into `lean-ux-canvas` and read $33.78 for 35 agents.
  A run whose labels name two or more candidates now counts toward no build. No other report changed.

## [0.24.0] - 2026-10-30

A minor release with two new bundles: `lean-ux-canvas`, the 53rd, and `lean-canvas`, the 54th. Each ships one
size. No MCP tool or install route changed. Release note: [`docs/releases/v0.24.0.md`](docs/releases/v0.24.0.md).

### Added

- **`lean-canvas`, the 54th bundle and the seventh `strategy-docs` member.** Ash Maurya's one-page record
  of a product's business model, stated as beliefs to test rather than a finished plan: who has the
  problem, what value is offered, how it reaches and earns from customers, what it costs, and the riskiest
  belief to check next. Not a business plan, not a financial model, and not the Business Model Canvas it
  adapts. It ships one size, at `classification: utility`, second in the chain between `product-vision`
  and `product-strategy`. The research log records 15 sources, all read in full; 107 quotations passed a
  raw-text check. Catalog entry 5. Closes issue #337.
- **`lean-ux-canvas`, the 53rd bundle and the sixth `discovery-docs` member.** Jeff Gothelf's Lean UX
  Canvas, renamed the Lean Product Canvas in 2024, frames one initiative on one page: the business problem,
  the outcomes wanted, the users and their outcomes, candidate solutions, the hypotheses that link them, the
  most important thing to learn first and the least work that would learn it, before anyone commits to
  building. It ships one size, with the eight boxes and a ninth section for dated revisions and the
  document that takes over. The research log records 19 sources, all read in full, among them the 2024
  canvas PDF and the third edition of the Lean UX book from the maintainer's own copy; all 168 quotations
  passed a raw-text check. Catalog entry 211. Closes issue #330.
- **The runbook's barred-sites table gains four rows**: IdeaScale, beehiiv, Tumblr and allo.io, each with
  its clause read from the site's own terms page. A research agent read one IdeaScale page before the row
  existed; the entry was withdrawn from the log.
- **Two canvases are specced and admitted to the library, at the maintainer's request.** Jeff Gothelf's Lean
  UX Canvas, issue #330, would join `discovery-docs` at `phase: discover` by
  [ADR 0082](docs/internal/decisions/0082-lean-ux-canvas-joins-discovery-docs-at-discover.md). Ash Maurya's Lean
  Canvas, issue #337, would join `strategy-docs` at `classification: utility` by
  [ADR 0083](docs/internal/decisions/0083-lean-canvas-joins-strategy-docs-as-a-seventh-member.md). Each record
  amends a family contract, and the maintainer accepted both after reading the contract diffs. Both
  specs, with their build plans and choices, are in `docs/internal/tier2-specs.md`, and the maintainer ruled
  every choice as recommended, so both types are queued to build.

- **The Lean Canvas's build cost is published**: $22.96 at API list rates for 16 agents, the usual 15 on
  Sonnet plus an Opus head writer for its research log. The Lean UX Canvas's report is held back, because the
  report generator counted an earlier admission sweep into its totals.

### Changed

- **Both skill descriptions name the Lean Canvas and the Lean UX Canvas.** The surrounding prose was
  tightened to stay under the 1,024-character cap; no existing trigger was removed.
- **The runbook's barred-sites table gains three more rows**: Strategyzer, Tability and the Wade
  Institute studio, each with its clause read from the site's own terms page. A `lean-canvas` research
  agent read one Wade Institute page before the row existed; the entry was withdrawn from the log.
- **Catalog entry 5's alias and purpose correction.** The Lean Canvas is no longer aliased as "(Maurya
  adaptation of BMC)"; that fact moves into the relationships field instead, and the purpose now reads
  "One-page business model, stated as beliefs to test" rather than a list of its blocks.

### Fixed

- **The template chooser's family table missed two bundles**, `lean-canvas` and `user-research-report`. It
  now lists all 54.
- **The `lean-ux-canvas` guide still called `lean-canvas` unbuilt.** It now links the built bundle, with a
  dated note.
- **`lean-ux-canvas`'s meta still named `lean-canvas` as `future:`, unbuilt.** It is built now; the
  `related_templates` entry drops the prefix.
- **The `product-vision` guide's "lean canvas" read as Ash Maurya's Lean Canvas.** It names this bundle's
  own lean-size `canvas` format instead. A dated note points to the now-built `lean-canvas` bundle.
- **The Lean UX Canvas spec misquoted Gothelf's walkthrough.** It said the book is "structured around" the
  canvas; the page says "organized around", and uses "structured around" for a video class. A dated note
  corrects it in place, and both canvas specs no longer call their rulings pending.
- **The Define re-score's "stays out" read as a library-wide verdict.** It meant "not a `define` document".
  The build backlog page now says so, and notes that 18 of the 48 candidates it kept out passed admission and
  were never tested in another family. The Lean Canvas was one of them.

- **The `spike-report` admission evidence still called its decision unmade and the bundle unbuilt.** ADR 0048
  admitted it on 2026-09-12, and it shipped that day. A dated correction now says so, and the original
  sentences stay as written.
- **Thirteen line citations into `README.md`, `STATE.md` and `templates/README.md` pointed at moved lines.**
  They sit in dated notes in the internal spec page and two research logs, and describe those files as they
  were at an earlier landing. Each now names the commit whose tree it describes, so it reads correctly again. No
  line moved, so no other citation shifted.

## [0.23.0] - 2026-10-29

A minor release with one new bundle, `user-research-report`, the 52nd. It completes the `research-docs` family,
so all eleven families now have every founding member built. No MCP tool or install route changed. Release note:
[`docs/releases/v0.23.0.md`](docs/releases/v0.23.0.md).

### Added

- **`user-research-report`, the 52nd bundle and the second `research-docs` member, which completes the family.**
  The report of one study of the people a product serves, written after it ends: what the study found, how that
  answers each question the plan set, and what to do about it, without recording the decision. For a usability
  test it also carries the tasks' results. Lean and full, default lean, at `phase: discover`, catalog entry 18,
  closing issue #317 (bundle: user-research-report). Its research log holds 52 sources, two of them read by hand
  by the maintainer under the terms rule. Its example is the readout of the 2026-05 Reporting friction study, and
  it carries the PRD example's citation as its title. It pairs with `discover-interview-synthesis`, which joins
  `tools/known-skills.txt`.

### Changed

- **The `research-docs` contract records the report as built** and gains two dated notes: Gilad's own qualifier
  on his test-and-experiment line, and Nielsen Norman Group's allowance for a plan covering several studies. The
  maintainer chose both notes on 2026-10-25. The contract moves to 0.1.1, with a change-note entry under decision
  procedure 11 rather than a new decision record, as the maintainer ruled on 2026-10-29.
- **Both skills trigger on a user research report**, beside the plan.
- **`user-research-plan`** drops its `future:` prefix for the report, and its example's opening note gains a dated
  correction. Its research log's line citations into the contract move with the contract's new notes.
- **`spike-report`'s guide** gains a dated note routing user research to the new bundle.
- **Catalog entry 18** moves from size S/M/L to S/M, matching the two shipped sizes, and its relationships gain the
  user research plan, as the spec's catalog corrections list.

### Fixed

- **The plugin's description said efficacy had been measured four times.** It now says five, in the wording
  `AGENTS.md` has carried since the fifth run was published (#326).

## [0.22.1] - 2026-10-29

A patch release: this plugin now pins Standard 0.17, and its CI grades it with agent-skills-toolkit v1.22.0.
No bundle, template, MCP tool or install route changed. Release note:
[`docs/releases/v0.22.1.md`](docs/releases/v0.22.1.md).

### Changed

- **`library.json` now pins Standard 0.17**, up from 0.12. agent-skills-toolkit v1.20.0 (Standard 0.17) promoted
  G1 (hook documentation), G2 (self-hosting CI) and G8 (folder READMEs) from warn to error at Gold; this plugin
  already satisfied all three (it declares no hooks, its CI already clones the toolkit and runs its
  `scripts/check.mjs` directly in the "Standard conformance gate" job of `.github/workflows/ci.yml`, and its
  allowlisted folders already carry `README.md` files with current inventories), so the only generated-file
  change was `INDEX.md`, regenerated to pick up the corrected self-validation line (`npx agent-skills-toolkit .`
  rather than the vendored-gate form the pre-v1.13.0 generator had emitted). The toolkit grades this plugin Gold
  (tier `advanced`) at 0.17 with 0 errors and 0 warnings.
- **The CI "Standard conformance gate" job now clones agent-skills-toolkit `v1.22.0`**, up from `v1.10.0`.
  v1.10.0 predates Standard 0.17, so it could not grade the new pin. v1.22.0 is also the first release
  carrying the toolkit's E90 fix: its `check-readme-version.mjs` no longer compares this plugin's own
  description of its bundle gate against the toolkit's 35-check spine, a comparison that reported a false
  disagreement here.

## [0.22.0] - 2026-10-26

A minor release with one new bundle, `user-research-plan`, the 51st, and one new family, `research-docs`. It
also publishes the fifth efficacy run, applies seven sourced proposals to eight bundles, and adds a terms-of-use
rule to the build pipeline. No MCP tool or install route changed. Release note:
[`docs/releases/v0.22.0.md`](docs/releases/v0.22.0.md).

### Added

- **Catalog entry 210, the user research plan, and the catalog now counts 210 types.** An admission sweep
  tested the user research plan and the usability test plan as two candidate types. Nielsen Norman Group says
  "When planning a usability test, the research plan is often referred to as a test plan", so the maintainer
  recorded them as one type on 2026-10-23, with "usability test plan" as an alias. "Test plan" alone is not an
  alias, because entry 102 is `test-plan`. The row is a Tier 2 candidate, tracked as issue #316 (bundle:
  user-research-plan).
- **The eleventh family contract, `research-docs`, adopted by
  [ADR 0081](docs/internal/decisions/0081-adopt-research-docs-family-contract.md).** It would hold documents that
  plan or report on one study of the people a product serves, at `phase: discover`. Its two planned members are
  the user research plan (entry 210) and the user research report (entry 18), which an admission sweep admitted
  on 2026-10-23 and which is tracked as issue #317. No existing contract admitted either type as written. The
  maintainer adopted it on 2026-10-23 after reading the contract diff. It is registered in check K, latent until
  a member lands.
- **Specs for `user-research-plan` and `user-research-report`, the two `research-docs` members.** One section of
  the internal spec page sets both bundles' sections, sizes and examples. Both ship in two sizes. A conditional
  usability block in both sizes keeps the "usability test plan" alias's promise. The plan's example plans the
  2026-05 Reporting friction study that four shipped examples cite, and the report's example is its readout. The
  maintainer took all ten of the spec's recommendations on 2026-10-24. No bundle was built when the specs
  merged; the plan was built first, below.
- **`user-research-plan`, the 51st bundle**, and the first `research-docs` member, at `phase: discover`, by
  [ADR 0081](docs/internal/decisions/0081-adopt-research-docs-family-contract.md). It is the plan for one study of
  the people a product serves: why the study runs, which decision its findings will inform, what the team must
  learn, from whom, how, and when. For a usability test it also carries the tasks and the measures, and Nielsen
  Norman Group notes that such a plan "is often referred to as a test plan". It ships in two sizes. Lean carries seven sections, Tasks and
  Measures among them, filled only for a usability test. Full adds What We Already Know, Roles and Observers,
  Consent, Privacy and Ethics, and Related Documents. The session script stays out at every size, which is this
  library's position, not the sources' practice. The worked example is the plan of 2026-04-20 for the 2026-05
  Reporting friction study, a set of interviews, so it marks Tasks and Measures not applicable. The research log
  records 37 sources, all read, and every one of its 473 quotations was checked against raw text. The
  `research-docs` family now has one member built of two.

- **The fifth efficacy run is published**, at
  [`evals/results/2026-10-23_four-scenario.md`](evals/results/2026-10-23_four-scenario.md), with its 120 raw judge
  rows. It ran four scenarios of `acceptance-criteria` and `incident-postmortem` on 2026-10-23 and was **VOID** on
  discrimination. On criteria drawn from neither the template nor its guide, the template arm scored below the
  control (-0.30, interval -0.61 to -0.04), the first matched held-out interval in this library's runs to lie entirely
  below zero. Those criteria were selected for being absent from the templates, which biases them against the templates, and
  the protocol does not gate on them. Twelve em-dashes in the judge notes were replaced with spaced hyphens; no score
  changed. The maintainer decided on 2026-10-25 to publish it.

### Changed

- **Eight bundles take seven proposals from the library's 2026-10-23 resource crawl**, each approved by the
  maintainer on 2026-10-25 and each quote checked against the raw source page:
  - `status-report` 0.1.1: an eighth named anti-pattern, "the last-minute compile", from Atlassian's advice to
    keep an ongoing draft.
  - `experiment-design-doc` 0.1.1 and `experiment-readout` 0.1.1: a TRAP line warning that a ratio metric can move
    opposite to its own numerator and denominator, so check both (Statsig).
  - `kpi-dashboard` 0.1.1: the guide's comparison table gains a North Star Metric column, from a North Star
    dashboard template in Amplitude's template gallery.
  - `project-brief` 0.1.1: the living-document anti-pattern names Atlassian's Project Poster as the convention
    this bundle declines.
  - `acceptance-criteria` 0.1.2: the boundary between acceptance criteria and a Definition of Done now rests on
    Atlassian's Definition of Done page, which was read, instead of a Scrum.org page that never was.
  - `user-stories` 0.1.1: Jeff Patton's story-mapping pages stand beside his print book, which was never
    retrieved.
  - `product-vision` 0.1.1: the `prfaq` and `narrative` formats cite SVPG's worked PRFAQ and its narrative
    coaching page.
- **Three format candidates are noted for their bundles' next revision**: Test Card and Learning Card
  (Strategyzer), and Problem Roadmap (Melissa Perri). They are listed in the internal backlog page, not built.
- **The efficacy wording now counts five runs, not four.** `AGENTS.md`, `STATE.md`, `RELEASE-NOTES.md`, both
  skills, the grading procedure, the getting-started tutorial and the explanation of what the gate proves each
  name the 2026-10-23 run and its held-out result, with its bias stated. The release notes' standing "does not
  claim" section also loses a sentence about who has filled a template, which
  [ADR 0055](docs/internal/decisions/0055-retire-the-zero-fills-disclosure.md) retired.
- **Catalog entry 18 gains the alias "usability test report"**, the name the ISO/IEC 25062 Common Industry Format
  uses for the same document.
- **Catalog entry 210's size moves from S to S/M**, because the maintainer ruled two sizes for the plan on
  2026-10-24. The `research-docs` contract's Members line records `user-research-plan` as built.
- **The research-docs spec gains dated notes from the plan's build.** Six sentences are weaker than the spec
  states them, among them digital.gov's section count and two quotations that drop their source's own
  qualifier. Each is corrected in a note at the end of the section, and the sentences stay as written.
- **Both skills now trigger on a design brief and a user research plan.** An agent decides whether to load a
  skill from its description, and both descriptions sat at 1,021 of the 1,024 characters the Agent Skills format
  allows, so neither named the two types built since 2026-10-22. Wording that described each skill's output was
  cut to make room, and no document type was dropped. The descriptions now measure 1,008 and 1,006 characters.
- **Builds no longer read sites whose terms of use forbid automated reading.** The maintainer set the rule on
  2026-10-25. The build runbook now lists 14 excluded sites, each with its clause checked against the site's own
  terms page, and every research agent checks a site's terms before its first read, including a read from the
  source cache. The sites stay citable: the maintainer reads a needed page by hand, the log entry says so, and a
  page nobody read is listed in a new `## Pages not read under the terms rule` section. A dated note records that
  57 entries in committed research logs, across 15 bundles, came from these sites before the rule; they stay as
  recorded.

## [0.21.0] - 2026-10-22

A minor release with one new bundle: `design-brief`, the 50th, and the second at `phase: define`. It also
carries two new catalog entries, the maintainer's confirmation of ADRs 0079 and 0080, and a fix to the
build-cost reports. No MCP tool or install route changed.

### Added

- **Catalog entry 208, Cagan's Product Opportunity Assessment, and the catalog now counts 208 types.** The
  opportunity statement's admission sweep found Marty Cagan's ten-question assessment, which ends in a go or
  no-go recommendation, as a separate document. The maintainer recorded it as a candidate on 2026-10-22. It is
  not researched on its own, and its boundary with `business-case` is untested. The design brief's planned
  row moves to entry 209.
- **`design-brief`, the 50th bundle**, the fifth `discovery-docs` member and the library's second at
  `phase: define`, by [ADR 0079](docs/internal/decisions/0079-design-brief-joins-discovery-docs-at-define.md).
  It hands the chosen problem and the one concept chosen for design to the people who will design it,
  before anyone specifies how that concept works. It builds the Design Council's sense of the name, not a
  commissioning agreement between a client and a designer, a creative brief, a specification or the Shape
  Up pitch. It ships in two sizes. Lean carries The Challenge, Who It Is For and What We Learned, The Chosen
  Concept, and The Handoff. Full adds Constraints on the Design, Open Questions for Design, and The
  Handoff's Scope, Time Line and Budget, each with its confidence stated. The worked example is the Saved
  Views brief of 2026-06-01, written before the Saved Views PRD. The research log records 32 sources, and
  every one of its 228 quotations was checked against raw text; two sources could not be read and carry no
  quotation. Catalog entry 209 lands with it, and the catalog now counts 209 types.

### Changed

- **The opportunity statement is parked, and `problem-statement`'s guide covers a net-new initiative.** The
  admission sweep found one reading that is distinct from a problem statement and allowed at `define`: Jeff
  Gothelf's Business Opportunity Statement. It rests on one formula, and Gothelf advises trying the problem
  statement first. The maintainer parked the type on 2026-10-22 rather than build it. The guide now shows
  where the formula's blanks go, and that its solution line stays out. The template moves to 0.1.2.
- **ADRs 0079 and 0080 are confirmed by the maintainer.** Both were accepted on the maintainer's delegation
  on 2026-10-22, without a read. Offered the choice to confirm both, to reopen either for a read, or to leave
  the question parked, the maintainer confirmed both the same day.
- **`project-brief` carries a dated note that a design brief now exists.** Its companion, both templates and
  its guide routed a reader who is briefing a designer away; they now name the new bundle, and say that the
  commissioning sense of the name stays unbuilt. The version stays 0.1.0. The `discovery-docs` contract's
  Members line records `design-brief` as built.

### Fixed

- **Build reports no longer bill a bundle's spec work to its build.** `tools/gen-bundle-build-report.py`
  counted every Agent-tool subagent in a session that also built the bundle in a workflow. The design brief's
  admission sweep and spec ran in its build session, so three of their agents nearly doubled the build's
  reported cost. An Agent-tool subagent now counts only if it started after the build's first workflow agent.
  No committed report changed; `design-brief`'s report, added here, reads 11,563,997 weighted and $25.38 for 16
  agents.
- **Two counts the design brief's landing left stale.** `docs/how-to/installing.md` and the agent-surface row
  of `STATE.md` said the MCP server addresses 97 template variants; it addresses 99, as `test-mcp-server.py`
  asserts. The README's status line said twenty-four Tier-2 types were built; there are twenty-five. Both were
  found by the release's three-audience check, which reads prose that no gate reads.

## [0.20.1] - 2026-10-22

A documentation and governance patch. No bundle was added, and no MCP tool or install route changed. One
bundle changed: `problem-statement`'s template moves to 0.1.1, because its aliases changed. The rest records
what the library builds next: a spec for the design brief, and a fifth admission check.

### Added

- **A spec for `design-brief`, and ADR 0079 (design-brief joins discovery-docs at define), accepted on the
  maintainer's delegation.** The
  spec admits the Design Council's concept-handoff sense of the design brief at `phase: define`: the chosen
  problem and one concept chosen for design, handed to the people who will design it, never a
  specification. It ships in two sizes, by the maintainer's ruling. The `discovery-docs` contract moves to
  0.5.0, and its membership sentence gains one clause. The delegation stands in for the contract read for
  this PR only, and no bundle is built yet.
- **ADR 0080 adds a fifth admission check: does a software, UX or technology team write or use the
  document.** It adopts a qualified gate. A candidate that fails on this check alone is parked as
  evidence-insufficient, not declined. It applies to admission sweeps and re-scores from now on, never to a
  built bundle, and ADR 0030 gains a dated note pointing to it. It was accepted on the maintainer's
  delegation, which stands in for the read.

### Changed

- **The opportunity statement is its own catalog type, entry 207, and the catalog now counts 207 types.**
  The maintainer ruled on 2026-10-17, in decision sitting item D9, that a problem statement and an
  opportunity statement are different documents. `problem-statement` drops "opportunity statement" from
  its aliases, and its guide, both templates and three companion passages now say so with the date. The
  research log keeps its evidence and gains a dated note. The type is a candidate, tracked as issue #298
  (bundle: opportunity-statement), and is not yet researched on its own.
- **`problem-statement` gains the alias "point of view statement"** (sitting item D6), on the Interaction
  Design Foundation's and the Canada School of Public Service's own names for the document. The template
  moves to 0.1.1.
- **The count of catalog types moves from 206 to 207** in `AGENTS.md`, `README.md`, `STATE.md`, both
  skills, the plugin and library descriptions, two reference pages and the backlog page. The backlog page's
  next steps drop the finished D6 and D9 change.

## [0.20.0] - 2026-10-21

### Added

- **[`docs/internal/backlog.md`](docs/internal/backlog.md), a dated snapshot of the build backlog.** It
  says where the backlog lives, since no single list holds it: the `build-candidate` issues, the catalog
  and the `tier2-specs.md` Progress table. It counts 8 open candidates and 153 open catalog types, and
  lists the Define re-score's next steps. `release-process.md` now lists it for refresh at every release.
- **A spec for `test-strategy` in [`tier2-specs.md`](docs/internal/tier2-specs.md)**, catalog entry 103. It is
  the standing test strategy for an organization or program, by the maintainer's ruling of 2026-10-15, never a
  portfolio and never the per-project sense `test-plan` already ships. Single size. Admitted on ISTQB's glossary,
  Process Street's template and a secondary account of ISO/IEC/IEEE 29119-3, whose own clause text no fetch
  reached.
- **[ADR 0075](docs/internal/decisions/0075-test-strategy-joins-standing-standards-as-a-foundation.md)
  (accepted on the maintainer's delegation): `test-strategy` joins `standing-standards` as a `foundation`,
  its seventh member.** It is the
  family's third member that no forecast named. The contract moves to 0.6.0, in its Members line and change note
  only. The record keeps a cadence tension as a consequence: two sources say the type evolves, and a third says
  it will not change once approved. The delegation stands in for the contract read for this PR only.
- **A spec for `positioning-statement` in [`tier2-specs.md`](docs/internal/tier2-specs.md)**, catalog entry 13,
  as product direction only, by the maintainer's ruling of 2026-10-15. Single size. Admitted on five sources;
  Geoffrey Moore's authorship of the familiar template is named but not credited, because no research pass could
  verify it against his book. The sources split on ownership, so the catalog owner becomes `PMM / PM`, by the maintainer's
  ruling of 2026-10-17, and the guide shows both camps with a default labelled as the library's reasoning.
- **[ADR 0076](docs/internal/decisions/0076-positioning-statement-joins-strategy-docs-as-a-sixth-member.md)
  (accepted on the maintainer's delegation): `positioning-statement` joins `strategy-docs` as a sixth
  member, third in the chain.** The
  contract moves to 0.3.0: its list of questions widens from five to six, and the North Star metric moves from
  third to fourth. A messaging framework, a battlecard and a positioning map stay out. ADR 0027 and ADR 0070
  carry dated notes. The delegation stands in for the contract read for this PR only, and the spec's
  suggested ownership default was accepted without a read.
- **ADR count 76 -> 78**, across markers and prose.
- **`test-strategy`, the 48th bundle**, the seventh `standing-standards` member, at `classification:
  foundation`, by [ADR 0075](docs/internal/decisions/0075-test-strategy-joins-standing-standards-as-a-foundation.md).
  It is the standing document that sets the default testing approach for every project inside one
  organization or program: which levels, types, tools and environments apply by default, and the rule by
  which each project's own test plan either follows that default or states a reasoned deviation. It ships
  in one size, lean, carrying Purpose and Scope, Test Levels and Types, Standard Tooling and Environments,
  Governance and Policy Alignment, How Project Test Plans Inherit or Deviate, Roles and Responsibilities
  Across Projects, and Review Trigger. The research log records 43 sources, and every one of its 291
  quotations was checked against raw text. Catalog entry 103 now ships lean only, reads its purpose as
  organization-or-program scope rather than organization-wide-only, and carries the alias "organizational
  test strategy" in place of "QA strategy" and "test approach".
- **`positioning-statement`, the 49th bundle**, the sixth `strategy-docs` member, placed third in the
  chain, at `classification: foundation`, by [ADR 0076](docs/internal/decisions/0076-positioning-statement-joins-strategy-docs-as-a-sixth-member.md).
  It is the internal, present-tense record of how this product stands against a named competitive
  alternative, for a specific target customer, now: not the vision (future-facing), not messaging built on
  top of it once it is settled, and not a battlecard or a positioning map. It ships in one size, lean,
  carrying Purpose and Boundary, The Statement, The Components, Why This Positioning, and When We Revisit
  It. The research log records 59 sources, and every one of its 297 quotations was checked against raw
  text. Catalog entry 13 drops the alias "positioning map", shortens "positioning framework (Geoffrey
  Moore)" to "positioning framework", corrects the named source so it no longer credits Geoffrey Moore
  (whose "for/who/that" wording no research pass could locate inside *Crossing the Chasm* itself), and
  sets the owner to "PMM / PM".

### Changed

- **[ADR 0077](docs/internal/decisions/0077-define-ends-with-a-chosen-concept.md): the `define` phase ends
  with a chosen concept, never a specification.** It supersedes
  [ADR 0068](docs/internal/decisions/0068-define-means-problem-framing.md). A `define` document converges on
  one chosen problem and may name the one concept chosen for design, but it never specifies how the solution
  works or what it must do, so the PRD and the rest of the delivery chain stay on `phase: deliver`. The
  [`discovery-docs`](docs/internal/contracts/discovery-docs.md) contract moves to 0.4.0: its `define` rule
  widens, and its cadence clause takes one bounded exception for a document handed to designers and revised
  while their work runs. Check K is unchanged, and no bundle changes phase. ADR 0068 carries a dated
  correction: the Design Council's history page does name a design brief as Define's result.
  [ADR 0003](docs/internal/decisions/0003-phase-vocabulary.md) carries a dated note that its seam with
  pm-skills now holds for the spelling of the six phase values, not for the width of `define`.
- **[ADR 0078](docs/internal/decisions/0078-maps-canvases-and-session-records-are-templatable-through-their-written-form.md):
  maps, canvases and session records are templatable through their written form.** It clarifies
  [ADR 0030 (templating scope)](docs/internal/decisions/0030-templating-scope-markdown-documents.md) without
  changing its rule. A map, model or canvas is in scope through a structured written form a named source
  publishes, and a workshop, design sprint or whiteboard session through its written record, both shipped as
  Markdown. The admission bar is unchanged and no type is admitted. It retires a stricter written-document
  test that two research sweeps applied without any record adopting it. ADR 0030 carries a dated note that
  points to it. ADR 0078 is accepted on the maintainer's delegation, which stands in for the read.
- **The Define re-score ran, and [`backlog.md`](docs/internal/backlog.md) carries its first real define
  count.** It re-tested 67 candidates from the three Define research sweeps under ADRs 0077 and 0078. The design
  brief (#294, in the Design Council's sense) and the opportunity statement (#298) return for an admission
  sweep at `define`. Seven candidates wait on one read each, four return for an admission sweep in another
  family or axis, and 48 stay out, among them `lean-canvas`, `opportunity-solution-tree` and the Shape Up pitch.
  `business-case` stays at `discover`. ADR 0077 carries two dated notes: the Zendesk Triple Diamond post, read
  from PDFs the maintainer supplied, leaves its first cost standing, and the re-score confirmed the design brief.
  No contract, catalog row or built bundle changes.
- **`test-plan` now carries a routing link to `test-strategy`**, and three dated notes that its ISTQB
  reference [6] is an unofficial mirror whose text is not ISTQB's current definition: one in
  `test-plan_companion.md`'s plan-versus-strategy discussion, one on the reference entry itself, and one in
  `test-plan_guide.md`'s note on where the plan ends and the strategy begins. [ADR 0075](docs/internal/decisions/0075-test-strategy-joins-standing-standards-as-a-foundation.md)
  and the `test-strategy` spec carry dated notes saying the same.
- **The [`strategy-docs`](docs/internal/contracts/strategy-docs.md) contract, [ADR 0076](docs/internal/decisions/0076-positioning-statement-joins-strategy-docs-as-a-sixth-member.md)
  and the `positioning-statement` spec carry dated corrections.** Three sources do state a review interval
  after all: April Dunford describes a positioning check-in every six months, Abinanti says to audit the
  statement every twelve months, and CLIMB says a positioning statement "isn't permanent, but it shouldn't
  change often." The classification stays `foundation`; the maintainer ruled out `utility` on 2026-10-20.
  `north-star-metrics` carries dated notes that it now sits fourth in the chain, one step behind
  `positioning-statement`, between the strategy and the roadmap. `product-vision` carries a dated note on
  its positioning boundary, plus a link to the new bundle.

- **Five decision records accepted on the maintainer's delegation are now confirmed by the maintainer.**
  [ADR 0070](docs/internal/decisions/0070-north-star-metrics-joins-strategy-docs-as-a-fifth-member.md),
  [ADR 0074](docs/internal/decisions/0074-analytics-requirements-measurement-plan-per-feature-is-declined.md),
  [ADR 0075](docs/internal/decisions/0075-test-strategy-joins-standing-standards-as-a-foundation.md),
  [ADR 0076](docs/internal/decisions/0076-positioning-statement-joins-strategy-docs-as-a-sixth-member.md) and
  [ADR 0078](docs/internal/decisions/0078-maps-canvases-and-session-records-are-templatable-through-their-written-form.md)
  each said the maintainer had not yet confirmed the delegated acceptance. Offered the choice to confirm all
  five, to reopen any for a read, or to leave the question parked, the maintainer confirmed all five on
  2026-10-21. Each record's Status line now says so. No decision changes.
- **[`backlog.md`](docs/internal/backlog.md) is refreshed for the release.** Its issue counts were re-read from
  GitHub, two finished steps left its next-steps list, and its timeline gains the two landings.

### Fixed

- **Build reports now count the agents a build runs outside a workflow.**
  [`tools/gen-bundle-build-report.py`](tools/gen-bundle-build-report.py) read only
  `subagents/workflows/`, so the Opus head writers, fix agents and landing sweeps that the `test-strategy`
  and `positioning-statement` builds ran through the Agent tool were missed, about 40 percent of each
  build. An Agent-tool subagent now counts toward a bundle only when the same session also built that
  bundle in a workflow, at `medium` confidence; a landing sweep run that way stays out of the totals. The
  two new reports read 16,344,533 and 13,476,852 weighted ($35.11 and $30.25). One older report moved:
  `problem-statement` rose from 9,987,114 to 10,533,753 weighted, for a fact check its build ran that way.
  The record is a dated correction in
  [ADR 0056](docs/internal/decisions/0056-build-cost-is-measured-and-ingestion-is-separate-from-verification.md).

- **Four onboarding surfaces had not caught up with the library.** The fill skill's opening still said
  "48 researched document-template bundles", and the grading skill "one of the 48 types", beside counts
  markers reading 49. The fill skill also said "only the Tier-1 floor is built", a sentence from before any
  Tier-2 bundle existed; it now says most catalog types are not built. [`AGENTS.md`](AGENTS.md) said a
  phase-only search "reaches only 28 of the 48", now 49, and named `deliver` and `develop` as the axis values
  a capped search cannot list in full without naming `utility`, which also holds 10. The
  [choosing-a-template guide](docs/reference/choosing-a-template.md) named neither new bundle:
  `positioning-statement` now appears under defining what to build and in the `strategy-docs` row of its
  family map, and the quality section points to `test-strategy`. No gate reads any of these sentences; the
  release process's three-audience check found them.
- **The backlog page's open-type count lagged one landing behind.** It said "Most of the 152 open types"
  beside a table counting 151, and its first next step still put the catalog's candidate count "to 158".
  Both now match the gated marker.

## [0.19.0] - 2026-10-16

### Added

- **`use-case-specification`, the 46th bundle**, the tenth `delivery-docs` member by
  [ADR 0072](docs/internal/decisions/0072-use-case-specification-joins-delivery-docs.md), at
  `phase: deliver`. It writes down, for one primary actor and one goal, a numbered main success scenario plus
  the alternative and exception paths that branch off it, and it elaborates one story the delivery chain
  already names. Lean carries Title and Actor, Goal in Context, Preconditions and Trigger, Main Success Scenario
  with one line of prose for each known deviation, and Minimal and Success Guarantees. Full adds Scope and
  Level, Stakeholders and Interests, Extensions, Related Information, and Open Issues and Schedule. The guide
  gives Alistair Cockburn's own names beside the sizes: lean is his casual form in coverage, and full is his
  fully dressed form. The worked example elaborates the Saved Views chain's "set a default saved view" story,
  dated between the story and the acceptance criteria that confirm it. The research log records 27 sources,
  and every one of its 238 quotations was checked against raw text. Catalog entry 35 now reads
  methodology-agnostic rather than Waterfall/UP/RUP, ships lean and full rather than S/M, and names User Story
  as its relationship; the user stories guide's routing sentence now links to the bundle.
- **`trade-study`, the 47th bundle**, the fifth `decision-docs` member, at `phase: develop`, admitted with no
  contract change under
  [ADR 0022](docs/internal/decisions/0022-adopt-decision-docs-family-contract.md)'s consequence for a
  further member that keeps the family's phase and size shape. It compares a named set of technical
  alternatives against weighted criteria and records the recommendation that comparison supports; the
  decision itself is recorded elsewhere, normally in an ADR. Lean carries Problem and Decision Framing,
  Criteria and Weights, Alternatives (including a do-nothing baseline), Scoring Matrix and Recommendation.
  Full adds Sensitivity Analysis, Risk and Benefit, Dissent or Independent Review, and References. The
  worked example is independent of its siblings: a fictional freight company choosing a message-ingestion
  technology for truck GPS telemetry, where a four-point move in one weight erases the recommendation's
  lead. The research log records 31 sources, and every one of its 263 quotations was checked against raw
  text. Catalog entry 66 now ships lean and full, names RFC and SDD as relationships and an engineering
  owner, and cites the two sources the spec verified in place of an unread BABOK section; the business
  case guide's routing row now links to the bundle.

### Fixed

- **Check E and the quotation-provenance lint split a companion at its `## References` heading**, not at
  the substring, which an H3 named References also holds. On the trade study companion the substring split
  cut the body at line 289 of 617, so a dangling citation after line 289 would have passed the gate.

## [0.18.0] - 2026-10-15

### Added

- **`data-dictionary`, the 45th bundle**, the seventh `governance-docs` member by
  [ADR 0073](docs/internal/decisions/0073-data-dictionary-joins-governance-docs-as-a-seventh-member.md), at
  `classification: utility`. It is the standing reference to what the fields of a dataset or table mean, so that
  different teams compute the same number from them. Lean carries Purpose and Boundary, Field Definitions and
  Ownership and Review; each table opens with its grain and key, and each field row carries its type and
  nullability, definition, allowed values and missing codes, source, sensitivity and owner. Full adds Dataset
  Metadata, Relationships, Validation Rules, and Review and Sign-off. The boundary with the tracking plan is drawn
  on subject, not tense, and the boundary with the KPI dashboard's metric formulas is labelled the library's own
  position, because three sources put formulas inside a data dictionary. The worked example documents the
  warehouse tables the tracking plan's events land in, dated 2026-09-08. The research log records 46 sources, and
  every one of its 333 quotations was checked against raw text. Catalog entry 141 drops the aliases "metric
  definitions" and "data catalog entry", adds "codebook", and now states field meaning as its purpose; the
  tracking plan gains the alias "event dictionary".

### Changed

- **Both skill descriptions now name every built document type.** They named the 25 Tier-1 types and `rfc`,
  and none of the other 18 Tier-2 types, from `epic` to `business-continuity-plan`. An agent decides whether
  to load a skill from its description, so those types may never have reached either skill. The fill skill
  also said each bundle carries a lean and a full variant; 40 of the 44 do, and it now says "most". Both
  descriptions stay under the 1,024-character limit, and `INDEX.md` is regenerated from the pinned toolkit.
- **The release process checks documentation for three audiences.** Step 1 of
  [`release-process.md`](docs/internal/release-process.md) now lists the user, technical and agent surfaces
  a release must leave current, with the two checks that found this release's gaps. This is the
  maintainer's standing rule of 2026-10-15. Step 5 now removes the note's frontmatter before publishing the
  GitHub release, and says to tag the squash commit on `main`.
- **The README no longer counts the bundles the `npx skills add` route leaves out.** It said 41, a number no
  marker gates; it now says "the bundles it indexes".

### Fixed

- **GitHub release pages no longer open with raw YAML.** 19 of the 21 published releases, `v0.1.0` to
  `v0.17.0`, carried the release note's frontmatter in the release body, and GitHub rendered every field as
  text above the title. Each body was edited on 2026-10-15 to remove the frontmatter and nothing else. The
  notes in [`docs/releases/`](docs/releases/) keep theirs.

## [0.17.0] - 2026-10-15

### Added

- **A spec for `trade-study` in [`tier2-specs.md`](docs/internal/tier2-specs.md)**, catalog entry 66
  (`trade-study-options-analysis`). It is the fifth `decision-docs` member, at `phase: develop`, in lean and full,
  admitted under the contract's fourth-member clause with no contract change and no decision record. It is the
  trade study that `business-case_guide.md` already names: a comparison of technical approaches against weighted
  criteria. NASA's Systems Engineering Handbook and the Federal Highway Administration's Systems Engineering for
  ITS each clear admission on their own. The bundle id is shortened; the catalog id is unchanged.
- **A spec for `use-case-specification` in [`tier2-specs.md`](docs/internal/tier2-specs.md)**, catalog entry 35. It
  is a `delivery-docs` member at `phase: deliver`, in lean (Cockburn's casual use case) and full (his fully
  dressed one). `user-stories_guide.md` has routed readers who need "exhaustive actor-system flows" to this type
  since it shipped. Four named sources clear admission: Cockburn's 1998 template and 2001 book draft, Wiegers's
  1999 template, and the Rational Unified Process use-case specification template.
- **[ADR 0072](docs/internal/decisions/0072-use-case-specification-joins-delivery-docs.md), accepted:
  `use-case-specification` joins `delivery-docs`, and the membership test gains the verb "elaborates".** Nine of
  the ten family contracts excluded the type outright. The new verb admits one actor's numbered path to one
  goal, with its alternative and exception flows, and the contract names what it does not admit: a diagram or
  board, a user flow, and a test case. The contract moves to 0.3.0.
- **A spec for `data-dictionary` in [`tier2-specs.md`](docs/internal/tier2-specs.md)**, catalog entry 141. It is a
  `governance-docs` member at `classification: utility`, in lean and full, scoped to what the fields of a dataset
  or table mean. Event cataloguing stays with `tracking-plan`, and metric-formula locking stays with
  `kpi-dashboard`'s Metric Definitions section.
- **[ADR 0073](docs/internal/decisions/0073-data-dictionary-joins-governance-docs-as-a-seventh-member.md), accepted:
  `data-dictionary` joins `governance-docs` as a seventh member.** The narrow scope is the maintainer's ruling of
  2026-10-13. That ruling's reasoning drew the boundary with the tracking plan on tense, and research on
  2026-10-14 found the tense line contested, so the record redraws it on subject and says so. The contract
  moves to 0.5.0.
- **[ADR 0074](docs/internal/decisions/0074-analytics-requirements-measurement-plan-per-feature-is-declined.md),
  accepted: `analytics-requirements-measurement-plan` does not ship as a per-feature type.** The catalog
  describes a per-feature document, and no named source publishes one. Google's Analytics Help Center and
  Avinash Kaushik publish a measurement plan only at business, site or store scope. The decline rests on
  ADR 0067's own reading that the per-feature content already ships in the PRD. The business-scope reading
  stays unswept.
- **Admission sweep 6 recorded in [`tier2-specs.md`](docs/internal/tier2-specs.md).** It tested four
  candidates on 2026-10-14, and the maintainer ruled on all four on 2026-10-15. `positioning-statement` is
  specced next, `messaging-framework` is held, `metric-tree` is parked behind one template check, and the
  per-feature measurement plan is declined by ADR 0074.
- **Three more rulings from the 2026-10-15 sitting, recorded in place in [`tier2-specs.md`](docs/internal/tier2-specs.md).**
  The build order for the three new specs is data dictionary, then use case, then trade study. The test
  strategy is scoped to an organization or program, and its example is set at Acme, dated after the shipped
  test plan.
- **ADR count 71 -> 74**, across markers and prose.
- **Two dated notes in [`tier2-specs.md`](docs/internal/tier2-specs.md).** The `test-strategy` admission dimension
  ran on 2026-10-14 and came back undecidable, so no spec is written and its scope returns to the maintainer.
  The `tracking-plan` spec misread Wizbrand's measurement plan as a per-feature document; the same page says
  "Many teams review it quarterly".

- **`business-continuity-plan`, the 44th bundle**, the sixth `standing-standards` member by
  [ADR 0071](docs/internal/decisions/0071-business-continuity-plan-joins-standing-standards-as-a-tool.md), at `classification: tool`.
  It is the standing plan that keeps an organization's critical business processes going through a significant
  disruption. Lean carries Purpose and Scope; Business Continuity Team and Roles; Business Impact Analysis
  Summary; Continuity Strategies and Manual Workarounds; Activation and Incident Management; Training, Testing
  and Exercising; Plan Administration; and Review Trigger. Full adds Disaster Recovery before Review Trigger,
  structured on California's SIMM 5325-A; lean points to a separate disaster recovery plan instead. The worked
  example is the Platform team's plan for the shared database, dated 2026-09-15, which the production readiness
  review example already names. The research log records 32 sources, and every one of its 296 quotations was
  checked against raw text. Catalog entry 135 drops the alias "RPO/RTO doc" and the methodology "ITIL/SOC2",
  which no source read supports, and the runbook and production readiness review entries now name it.

- **A spec for `business-continuity-plan` in [`tier2-specs.md`](docs/internal/tier2-specs.md)**, catalog entry 135
  (`disaster-recovery-business-continuity-plan`). It is one bundle by the maintainer's ruling of 2026-10-13: the
  business continuity plan is the primary document, and disaster recovery is a section inside it. Lean follows the
  scale of FEMA's four-page Ready.gov template, and full adds a Disaster Recovery section modeled on California's
  SIMM 5325-A. A gap-fill on 2026-10-12 found no source in the sweep that ships a standalone, template-grade
  disaster recovery plan. The bundle id is the maintainer's ruling; the catalog id is unchanged.
- **[ADR 0071](docs/internal/decisions/0071-business-continuity-plan-joins-standing-standards-as-a-tool.md):
  `business-continuity-plan` joins `standing-standards` as a `tool`, its sixth member.** It is the family's second
  member that no forecast named. The contract moves to 0.5.0, in its Members line and change note only. The record
  says the "someone who did not write it" half of the `tool` marker is not shown by any source. It records the
  annual-test cadence as a consequence that the bundle's Review Trigger section handles, not as an amendment.
- **ADR count 70 -> 71**, across markers and prose.

- **`north-star-metrics`, the 43rd bundle**, the fifth `strategy-docs` member by
  [ADR 0070](docs/internal/decisions/0070-north-star-metrics-joins-strategy-docs-as-a-fifth-member.md), at
  `classification: foundation`. It names one product's North Star metric, the case for choosing it, and the input
  metrics a team can move, and it leaves the formula, data source and targets to `kpi-dashboard`. Lean carries The
  North Star; Why This Metric; Input Metrics; What It Serves; and When We Revisit It. Full adds Candidates
  Considered; Guardrails; What It Does Not Tell Us; and Definition History. The worked example is dated 2026-02-04,
  between the product strategy and the product roadmap, and keeps the strategy's second-view share as its first
  input metric rather than its North Star. The research log records 54 sources, and every one of its 345
  quotations was checked against raw text. Catalog entry 8 now carries the methodology `growth/north-star-framework`
  and drops the alias "North Star framework", which names the method rather than the document.

- **A spec for `north-star-metrics` in [`tier2-specs.md`](docs/internal/tier2-specs.md)**, catalog entry 8
  (`north-star-metric-definition`). The document names one product's North Star metric, the case for choosing it,
  and the input metrics that drive it, and it routes the metric's formula to `kpi-dashboard`. It is admitted on one
  publisher, Amplitude, in two of its documents. A browser read of Reforge's artifact page on 2026-10-12 found no
  second template. The bundle id is plural by the maintainer's ruling; the catalog id is unchanged.
- **[ADR 0070](docs/internal/decisions/0070-north-star-metrics-joins-strategy-docs-as-a-fifth-member.md):
  `north-star-metrics` joins `strategy-docs` as a fifth member.** The contract moves to 0.2.0. Its members now answer
  five questions, and the North Star metric sits third in the chain, between the product strategy and the product
  roadmap, at `classification: foundation`. That place is inferred from four publishers who describe the North Star
  as measuring the strategy, and Herbig orders it the other way. The new chain link is labelled the library's
  POSITION. ADR 0070 is accepted on the maintainer's delegation, which stands in for the contract read, as it did
  for ADR 0069. The maintainer has not yet confirmed it.
- **ADR count 69 -> 70**, across markers and prose. ADR 0027 carries a dated amended-by note, and ADR 0069's status
  line records the maintainer's confirmation of its delegated acceptance.

### Changed

- **Three count sentences that no marker gates are corrected.** The README's at-a-glance table and STATE's
  agent surface row said the MCP server addresses 85 template variants; it addresses 89, which its self-test
  asserts. The README's Tier-1 floor row said "the other ten bundles are Tier-2 types" and named ten; nineteen
  are, and the row now points to STATE's Bundles row for the list. STATE's row and the README's Tier-1 row
  carry dated notes. A count check found all three while `v0.17.0` was being cut.
- **Five more family contracts place the "How to fill this in" preamble in each variant's opening comment
  block**, as `discovery-docs` has since 2026-09-30: `decision-docs`, `delivery-docs`, `governance-docs`,
  `qa-docs` and `strategy-docs`. Each said the preamble "opens each variant", yet all 57 of their template
  variants open with frontmatter and carry the preamble inside the first comment block. The bundle pipeline's
  drafting step carried the same wording and now matches. No obligation changed.

## [0.16.0] - 2026-10-11

### Added

- **`problem-statement`, the 42nd bundle and the library's first `phase: define` bundle**, the fourth
  `discovery-docs` member by
  [ADR 0069](docs/internal/decisions/0069-problem-statement-joins-discovery-docs.md). It frames one problem,
  who has it and the evidence that it is real, before anyone names a solution. Lean carries Problem
  Statement; Background; Who Is Affected; Impact and Why Now; Evidence; and Decision This Informs. Full adds
  How People Cope Today; What Is Not Part of the Problem; How We Will Know It Is Solved; and Open Questions
  and Assumptions. The worked example is dated 2026-01-09 and frames the problem the project brief and the
  business case later answer, naming none of their solutions. The research log records 43 sources, nine of
  them from a gap-fill pass after drafting, and every one of its 264 quotations was checked against raw
  text. Catalog entry 206 is new, appended so that no existing entry number changes.

- **A spec for `problem-statement` in [`tier2-specs.md`](docs/internal/tier2-specs.md)**, the library's first
  `phase: define` type, from the Define admission sweep of 2026-10-11. It is admitted on Nielsen Norman
  Group's "Problem Statements in UX Discovery" and Digital NSW's "Define the problem", and it ships two
  sizes by the maintainer's ruling. The sweep tested three other candidates, the opportunity solution tree,
  the lean canvas and the Shape Up pitch, and each carries a solution; their progress rows record why.
- **[ADR 0068](docs/internal/decisions/0068-define-means-problem-framing.md): the `define` phase means
  problem framing.** It records the maintainer's 2026-10-10 call, which no file had held. The PRD and the
  rest of the delivery chain stay on `phase: deliver`.
- **[ADR 0069](docs/internal/decisions/0069-problem-statement-joins-discovery-docs.md): `problem-statement`
  joins `discovery-docs` at `phase: define`.** The contract moves to 0.3.0 and becomes the first
  `phase`-axis family to carry a set of values, `discover` and `define`. Check K's registry entry gates the
  set, and `tools/test-check-k.py` gains a phase-set fixture.
- **`experiment-readout`, the 40th bundle, which completes `experimentation-docs`**, by
  [ADR 0066](docs/internal/decisions/0066-adopt-experimentation-docs-family-contract.md). It records what one
  experiment found and the ship, iterate or stop decision the results drove, measured against the plan the
  design doc fixed in advance. Lean carries Executive Summary; Context and Setup; Key Results: Primary
  Metrics; Key Results: Supporting Metrics; Validity Checks; Decision: Ship, Iterate or Stop; Decision Owner;
  and Next Steps and Owners. Full adds Deep-Dive, Implementation Details and Analysis Notes, and Further
  Analysis. The worked example is dated 2026-09-04 and reports the Saved Views adoption-nudge test that the
  design doc's example planned. Treatment finished two points above control, and the 95% interval runs from
  -11 to +15 points. That is a null, so the prompt is shelved. The example says what the null rules out and
  what it does not. Three dated notes in the spec record what the research settled otherwise: Eppo's metric
  columns, Eppo's order (Next Steps before the results), and a phrase the spec had attributed to Microsoft
  that was the spec's own paraphrase. Twenty-seven sources, all fetched-and-verified; every quotation was
  checked against the source's raw text.
- **`tracking-plan`, the 41st bundle and the sixth `governance-docs` member**, by
  [ADR 0067](docs/internal/decisions/0067-tracking-plan-joins-governance-docs-as-a-sixth-member.md), at
  `classification: utility`. It is the standing, product-wide plan of which events and properties a product
  records, and why. A single feature's slice of that plan stays in its PRD, and the enforced schema is
  generated from the plan. Lean carries Purpose and Boundary, Naming Conventions, the Event and Property
  Catalog, User and Account Properties, and Review and Ownership. Full adds Privacy, Sensitivity and
  Retention, and Change Process and Version History. The worked example is the Reporting Platform
  Modernization program's plan at v1.2, dated 2026-08-24. It sits upstream of the KPI dashboard the family
  already built, and lists the adoption-nudge test's exposure event as active, before that test has ended.
  Four dated notes in the spec record what the research settled otherwise: all ten of Avo's columns, Twilio
  Segment's WHY column, a status and an owner column that are no longer single-sourced, and Amplitude
  linking one template rather than a set. Thirty-seven sources, all fetched-and-verified; every quotation
  was checked against the source's raw text.
- **`experiment-design-doc`, the 39th bundle and the first `experimentation-docs` member**, by
  [ADR 0066](docs/internal/decisions/0066-adopt-experimentation-docs-family-contract.md). The plan for one
  experiment, fixed before the test runs, drawn from three lineages: product experimentation vendors,
  academic preregistration and UK public-sector evaluation. Lean carries Hypothesis; Population, Variants,
  and Allocation; Primary and Guardrail Metrics; Minimum Detectable Effect and Sample Size or Duration; and
  Decision Rule. Full adds a Tracking and Instrumentation Note and Validity Pre-Commitments. The worked
  example is dated 2026-07-30 and plans a four-week test of an in-app prompt meant to raise Saved Views
  adoption at Acme Analytics. It sizes the test against roughly 230 accounts (illustrative) and shows the
  arithmetic, which puts the smallest lift the test is sized to detect at about 18 points. The research
  corrected the spec in four dated notes covering five points, and catalog 142's NN/g guidance note is now
  flagged as unverified. Thirty-five sources, all fetched-and-verified; every quotation was checked against
  the source's raw text.
- **Specs for three Tier-2 types in [`tier2-specs.md`](docs/internal/tier2-specs.md)**, from one admission
  sweep over five measurement candidates on 2026-10-05, with every returned quotation checked against the
  source's raw text. The **experiment design doc** (bundle id `experiment-design-doc`) is admitted on
  GrowthBook, LaunchDarkly, Optimizely, Amplitude and Adam Fishman's template. AsPredicted, the Open Science
  Framework and HM Treasury's Magenta Book carry the same document in two further lineages. The
  **experiment readout** (bundle id `experiment-readout`) is admitted on Eppo's report template,
  Optimizely's results summary, the CONSORT 2010 Statement (CC BY), the Behavioural Insights Team and the
  Magenta Book. The **tracking plan** is admitted on five analytics vendors: Avo, Twilio Segment, Amplitude,
  Mixpanel and mParticle.
- **The [`experimentation-docs`](docs/internal/contracts/experimentation-docs.md) family contract, adopted
  by [ADR 0066](docs/internal/decisions/0066-adopt-experimentation-docs-family-contract.md).** It is the
  tenth family contract and the first on `phase: measure`. Its two founding members ship as two bundles,
  one that plans a test of a hypothesis and one that reports it, as `test-plan` and `test-summary-report`
  do in `qa-docs`. The contract excludes standing measurement instruments, and it excludes tests run
  before anything is built. Gate check K gains a registry entry, which stays latent until the first
  member lands.
- **[ADR 0067](docs/internal/decisions/0067-tracking-plan-joins-governance-docs-as-a-sixth-member.md): the
  tracking plan joins `governance-docs` as a sixth member.** The contract's membership test admitted an
  instrument that tracks performance, and a tracking plan specifies what the product records so that
  performance can be tracked. The test therefore gains one clause, the second widening of a membership
  test after [ADR 0060 (change-request joins delivery-docs)](docs/internal/decisions/0060-change-request-joins-delivery-docs.md).

### Changed

- **`experiment-design-doc`'s example no longer calls the readout's example unbuilt.** Its opening callout
  said its second half "is not yet built", which `experiment-readout`'s landing made false. The callout now
  links that example with a dated note, and the history records a 0.1.0 correction. Release step 7's sweep
  found it while `v0.16.0` was being cut.
- **Counts swept from 41 to 42 bundles and from 205 to 206 catalog types**, with markers and the prose
  around them. The phase axis now holds 26 bundles. Sections are 354, frontmatter fill sites 276, gated
  research logs 36 and gated sources 1,501. `business-case`'s guide gains a problem-statement row, and its
  example's callout names the new sibling with a dated note. The build workflow's research schema now offers
  the tier word `standards`, which the research-log contract accepts, in place of `standard`, which it
  rejects. The MCP self-test expected `define` to be the one declared phase no bundle uses; it now expects
  none, and keeps that branch under test by hiding the one `define` bundle for a single call (50
  assertions, from 49).
- **ADR count 67 -> 69 and check K assertions 126 -> 132**, across markers and prose. STATE's family-contracts
  cell said "All nine" after ADR 0066 had adopted a tenth contract, and now names all ten with a dated note.
- **Counts swept from 39 to 41 bundles**, with markers and the prose around them, across README, AGENTS,
  STATE, CONTRIBUTING, the how-to, reference, tutorial and explanation docs, both skills, the plugin and
  library descriptions, the site landing page and the internal plans. The phase axis now holds 25 bundles
  and the classification axis 16. `choosing-a-template` gains an experiment-readout entry and both new
  bundles in its family map, and says all ten families are complete. The addressable-variant count was
  stale since the 35th bundle, which put 71 in README, STATE and the install guide while `main` already
  served 79. The MCP server's self-test now counts 83, and all three say so.
- **Catalog entries 140 and 143 corrected**, as the spec asked of this landing. Entry 140 (Tracking Plan)
  gains "data tracking plan" as an alias, but not "data plan", which mParticle uses for its in-tool copy.
  It drops "analytics spec" and "instrumentation plan", which were not found in any source read;
  "instrumentation plan" also names the per-feature measurement plan, entry 147. Its owner stays an open
  question. Entry 143's guidance note now reads "ship, iterate or stop
  decision", labelled as this library's position, where it read "ship/iterate/kill". The atlas is
  regenerated.
- **Contracts:** `experimentation-docs` records its second member, with a dated change note that changes no
  obligation. `governance-docs` records `tracking-plan` as built. `experiment-design-doc`'s
  `related_templates` names `experiment-readout` directly, without the `future:` prefix it carried until the
  readout existed.
- **Self-tests:** `test-gen-sections` expects 41 bundles and `test-mcp-server` expects 83 variants.
- **Contracts:** `governance-docs` to 0.4.0, with a dated change note and a sixth role. ADR count 65 -> 67
  and check K assertions 118 -> 120, across markers and prose.
- **Branch protection: the site build is a second required check on `main`** (2026-10-08, the
  maintainer's decision), beside the content gate. Every passage that called the gate the only required
  check now says otherwise: `site.yml`'s header, `.github/workflows/README.md` and
  `docs/explanation/the-site.md`, with dated notes on AC-18 in `site-s0-spec.md` and on site-plan 8.1.
  README, STATE, CONTRIBUTING and `what-the-gate-proves.md` name both checks, and note that
  `tools/run-gate.py` runs only `ci.yml` and never builds the site.

## [0.15.0] - 2026-09-30

### Added

- **`project-brief`, the 38th bundle and the third `discovery-docs` member**, by
  [ADR 0063](docs/internal/decisions/0063-project-brief-reopens-discovery-docs.md). The short document that
  asks a named approver for authority to start finding out whether and how to proceed, before anyone
  commits to building anything, in the lightweight PRINCE2 and UK government sense; the heavier NSW Health,
  Treasury Board of Canada and Irish NTA sense is named and put out of scope. Lean carries Background and
  Mandate, Objectives, Scope and Exclusions, Outline Business Justification, Constraints and Who Should Be
  Involved, and Decision Requested; full adds Project Approach and Relationship to Other Documents. The
  worked example is dated 2026-01-16 and extends Acme Analytics' shared timeline backward: it asks Dana
  Okoro to authorize the business case that arrives four days later, and it cites none of that case's
  analysis. The research corrected the spec in three dated notes covering seven points, and
  `business-case_example.md` carries a dated correction because the brief now precedes it. Thirty-three
  sources, all fetched-and-verified; every quotation was checked against the source's raw text.
- **`production-readiness-review`, the 37th bundle and the fifth `standing-standards` member**, by
  [ADR 0062](docs/internal/decisions/0062-production-readiness-review-joins-standing-standards-as-a-tool.md).
  The standing checklist a service is reviewed against before the team that will carry its pager takes it
  on, as a `tool`. Lean carries Scope and Trigger, Readiness Criteria, the Not-Applicable Rule, Outcome and
  Sign-off, and the Review Trigger; full adds Reviewer and Authority, Review Cadence, and When This Does Not
  Apply. The outcome vocabulary (Ready, Ready with conditions, Not ready) comes from one practitioner guide,
  and the template attributes it rather than presenting it as a standard. The worked example is the review
  that decides whether Acme Analytics' new SRE function takes over `dashboard-service` from the Reporting
  team, and it ends Ready with conditions. The research corrected ADR 0062 and the spec in place: adopters
  run the review before a service's first production traffic, so the boundary with
  `launch-coordination-checklist` rests on the object reviewed, not on trigger and timing. Thirty-nine
  sources, all fetched-and-verified; every quotation was checked against the source's raw text.
- **`change-log`, the 36th bundle and the fifth `governance-docs` member**, by
  [ADR 0061](docs/internal/decisions/0061-change-log-joins-governance-docs-as-a-fifth-member.md). The
  standing register behind `change-request`: one row per request against a named baseline, rejected and
  postponed rows kept, and the decision recorded apart from the status, following PM²'s Appendix B.7 (CC BY
  4.0). Lean carries Purpose and Boundary, Status Vocabulary, the Change Log and Authority and Escalation;
  full adds Implementation and Traceability, Cumulative Effect and Review and Ownership. Cumulative Effect
  came from the build's gap question and passed decision procedure 12 on a named source. The worked
  example is the Reporting Platform Modernization program's own log, carrying CR-SV-01 exactly as
  `change-request_example.md` records it. Forty sources, all fetched-and-verified; every quotation was
  checked against the source's raw text.
- **Specs for three Tier-2 types in [`tier2-specs.md`](docs/internal/tier2-specs.md)**, from one admission
  sweep over five candidates on 2026-09-27, with every returned quotation checked against the source's raw
  text. The **change log** (bundle id `change-log`) is admitted on PMI's PMBOK errata, the European
  Commission's PM² Appendix B.7 template (CC BY 4.0), the APM glossary, Connecticut DSS and HHS EPLC. The
  **production readiness review** is admitted on Susan Fowler's *Production-Ready Microservices* Appendix A,
  GitLab's archived template and Mercari's checklist (MIT). The **project brief** is admitted on AXELOS's own
  PRINCE2 glossary and the UK government's *Guidelines for Managing Projects* (Open Government Licence).
- **[ADR 0061](docs/internal/decisions/0061-change-log-joins-governance-docs-as-a-fifth-member.md),
  [ADR 0062](docs/internal/decisions/0062-production-readiness-review-joins-standing-standards-as-a-tool.md) and
  [ADR 0063](docs/internal/decisions/0063-project-brief-reopens-discovery-docs.md).** The change log
  joins `governance-docs` as a fifth member, and the contract's roles list gains a fifth role. The production
  readiness review joins `standing-standards` as a `tool`, the family's first member that no forecast named;
  its boundary with `launch-coordination-checklist` rests on trigger, team and timing, because Google's own
  launch checklist is engineering-scoped too. The project brief **reopens `discovery-docs`**, which ADR 0035
  had recorded as closed at two when `prototype-brief` failed its admission test.
- **[ADR 0064](docs/internal/decisions/0064-deployment-plan-is-declined.md) and
  [ADR 0065](docs/internal/decisions/0065-steering-committee-pack-is-declined.md): two declines of
  types that cleared the admission test.** The deployment plan is published by five US public-sector sources,
  but its content already ships in `launch-coordination-checklist` and lives on IT service change records, and
  admitting it would reverse `delivery-docs`' production-change exclusion. The steering committee pack's
  periodic written form is what `status-report` already is, and its composite exists only as a slide deck.
  Both catalog rows stay `candidate`, as ADR 0049 left its own.

### Changed

- **Catalog entry 71 (Project Brief) no longer describes a small charter**, the maintainer's call on
  2026-09-30. Its purpose now reads "Ask a named approver for authority to start initiation, before anyone
  commits to building", its use is no longer limited to small or internal projects, and it precedes rather
  than substitutes for a charter. The strongest sources describe the brief as written before initiation on
  a project of any size. Both aliases stay, and the spec records why.
- **The README's `decision-docs` section names four jobs, not three**, adding the spike report that the
  family has held since it was built.
- **The `discovery-docs` contract places the "How to fill this in" preamble in each variant's opening
  comment block**, where every member already puts it. The old wording, "opens each variant", led a review
  lens to file a finding against the family norm.
- **Catalog entry 154 corrected** in `catalog.md` and `atlas/catalog-data.json`: methodology `generic`, not
  `PMBOK/ITIL`, because ITIL defines a Change Record and a Change Schedule but no change log; the
  relationship ran backwards (the change request feeds the log, not the reverse); two aliases added from
  HHS and UCOP.
- **`release-notes`' guide routes a reader looking for a project's register of requested changes to
  `change-log`**, because "changelog" is already one of its aliases.
- **Contracts:** `governance-docs` to 0.3.0, `standing-standards` to 0.4.0 and `discovery-docs` to 0.2.0, each
  with a dated change note; `communication-docs` carries a dated correction to its forecast. ADR 0035 carries a
  pointer to ADR 0063. ADR count 60 -> 65 across markers and prose.
- **`status-report` now routes a single-recommendation document to "a decision paper"**, not "a
  steering-committee or decision paper", in its guide and the matching companion heading, because the
  steering committee pack is declined.

### Fixed

- **The shared worked examples no longer ship Saved Views before it was built**, the maintainer's call on
  2026-09-30. The release-notes example dated Acme Analytics 2.4.0 to 2026-06-30, when the other examples
  show its PRD still in review, no story started, no design written, and the feature tested on staging
  builds 2.3.1 and 2.3.2 through mid-July. 2.4.0 now ships 2026-07-21, after the launch checklist and
  before the runbook, whose 2.4.0 already follows DEF-2291. The change request follows it into August, and
  the change log is shown at its own 2026-08-17 review. Each moved example carries a dated note and a
  history entry; no template changed. This closes the known issue listed in `v0.14.0`.
- **`change-request` said in seven places that HHS merges the change request form and the change log.** The
  HHS plan template shares one list of data elements between them and keeps two documents, with its own
  step for entering a request into the log. Companion and research log carry dated corrections; the
  bundle's history records it without a version bump.
- **`tools/source-cache.py` on Windows.** `get` crashed on any cached page holding a character outside
  cp1252 and exited 1, the code for a miss, so an agent re-fetched pages it already had; `put` from
  standard input stored UTF-8 text garbled. Every standard stream is now UTF-8. Two cached APM pages that
  carried 2,090 garbled sequences between them were repaired in the local cache.
- **`tier2-specs.md`'s change-log spec** misnamed APM's two glossary entries and placed PM²'s Target
  Delivery Date in the wrong field group; both carry dated corrections.
- **Build-cost reports disagreed on whether a landing's count sweep counts.** Two reports folded their
  three sweep agents into the totals and one did not, and every `--ingest` then raised
  `announcement-internal-comms` from $16.99 to $20.21 until someone restored it by hand. By the maintainer's
  rule of 2026-09-29, a report counts only the agents that built the bundle. `gen-bundle-build-report.py`
  now keeps agents labelled `<bundle>/sweep:N` out of the totals and states them in a separate
  `landing_sweep` line. `issue-log` moves from $16.76 to $14.29 and `definition-of-ready` from $13.89 to
  $11.69, the like-for-like figures `bundle-pipeline.md` already quoted. No other report's figures moved:
  `announcement-internal-comms` gains only its sweep line, and the other 26 are byte-identical. The report schema stays at 2.0.0, and whether it should move is left open.
- **Four sentences used a gendered pronoun for a named person** whose pronouns no source states: two
  source authors in `production-readiness-review`'s companion and research log and in `tier2-specs.md`, and
  one fictional approver in `change-log`'s example. Each now uses the name.

## [0.14.0] - 2026-09-25

### Added

- **[`announcement-internal-comms`](templates/announcement-internal-comms/), the 34th bundle**: the internal
  announcement of a product launch or change, telling the people who did not do the work what it means for them
  and what they must do. Single size. Admitted on vendor and practitioner sources only (Staffbase, GitLab's
  handbook, Jason Fried on Basecamp's internal posts), and it says so. Its line with `release-notes` is drawn by
  purpose rather than audience: the notes record what changed; the announcement says what it means and links to
  them rather than restating them.
- **[`change-request`](templates/change-request/), the 35th bundle**: a formal request to alter an agreed
  baseline (scope, requirements, schedule, cost) and the decision on it, lean and full. Built on PMI, PRINCE2,
  APM and the European Commission's PM² (CC BY 4.0), with CDC and GSA forms for structure; IT service change and
  DORA's finding against external change-board approval are a named neighbour, not templated. It carries the
  agile position as a boundary: a team changing its own backlog through its product owner does not need one.
- **Measured build cost for both**: $16.99 and $14.41 at API list rates, every agent on Sonnet
  ([`bundle-builds/`](bundle-builds/INDEX.md)). The single-size build was the dearer of the two.
- **Specs for `announcement-internal-comms` and `change-request` in
  [`tier2-specs.md`](docs/internal/tier2-specs.md)**, written with their admission sources retrieved and every
  quotation checked against the source's raw text. The internal announcement is admitted on three vendor and
  practitioner sources (Staffbase, GitLab's handbook, Jason Fried on Basecamp's internal posts); no standards
  body publishes it, and the spec says so. The change request has the widest named-source base on the page
  (PMI, PRINCE2, APM, the European Commission's PM² under CC BY 4.0, and public-sector forms from CDC and
  GSA), and serves the project and product baseline sense, not IT service change.
- **[ADR 0059](docs/internal/decisions/0059-announcement-internal-comms-joins-delivery-docs.md) and
  [ADR 0060](docs/internal/decisions/0060-change-request-joins-delivery-docs.md): both join `delivery-docs`**,
  whose contract moves to `0.2.0`. The announcement was forecast by `communication-docs`, but that family's
  only axis value describes a standing instrument and an announcement is written once; the forecast is
  corrected in place. The change request fitted **no** contract as written, so `delivery-docs`' membership
  test gains the verb "changes", the first admission in this library that widens a test rather than
  applying one.

### Changed

- **The catalog entries for both new types are corrected in place**, per decision procedure 1. `change-request`
  described IT service change (aliases "RFC (ITIL)" and "change ticket", owner Change Manager, feeds CAB review);
  `announcement-internal-comms` said "internal/external audiences" and listed "Slack canvas" as an alias.
- **`rfc`'s guide now names the ITIL collision**: in IT service management "RFC" means a request for change, and
  the guide sends that reader to `change-request`. `bug-report`'s routing row links to the new bundle.
- **One axis value now holds more bundles than one search response returns.** `search_templates` caps a
  response at 8 candidates and `deliver` holds 9, so an empty-query search on that phase lists 8 and reports
  `total_matched: 9`. The cap is unchanged; `AGENTS.md` now says so, and the MCP self-test checks
  reachability per bundle rather than by listing each axis value.
- **`tools/check-example-chronology.py` reads a change request's dates** (`decision_date`, `date_submitted`); the
  first draft of its example was skipped as undated, the silent skip that check was written to stop.

- **The last "nobody but the author has filled a template" lines are gone.**
  [ADR 0055](docs/internal/decisions/0055-retire-the-zero-fills-disclosure.md) stopped publishing a fill
  count on 2026-09-21, and its sweep missed some live surfaces. Those were the plugin description, the
  usage-report issue form, `CONTRIBUTING.md`, the explanation, how-to and tutorial pages, the pull-queue
  reference and the usage-log README, plus internal status lines in `STATE.md`, the roadmap, the plan
  inventory and a spec table. The wording goes too: "nothing has graduated" and "no real usage cycle"
  restated the same count. Dated records stay as written. **No bundle is called proven**, and that ban
  is unchanged.

### Fixed

- **`release-notes_companion.md` said the bundle "completes" `delivery-docs` alongside three others**; the family
  has nine members. Its sibling line now links the launch checklist and the internal announcement.
- **`STATE.md`'s bundle list said `issue-log` and `definition-of-ready` were built** but not that they
  shipped; it now says both shipped in `v0.13.0`.

## [0.13.0] - 2026-09-23

### Added

- **[`definition-of-ready`](templates/definition-of-ready/), the 33rd bundle** and the fourth
  `standing-standards` member, `classification: foundation`, by
  [ADR 0058](docs/internal/decisions/0058-definition-of-ready-joins-standing-standards-as-a-foundation.md): a
  team's agreement on when a backlog item is ready to pull into a sprint, the entry-side mirror of a
  Definition of Done. **It teaches a dispute rather than a practice**: its sources run from "keep it small" to
  "do not keep one", neither the 2020 Scrum Guide nor SAFe's glossary names it, and the bundle treats keeping
  none as a legitimate outcome. **Single size**, because no source read argues for a bigger one and the ones that address its size argue for a smaller one.
  Its five sections make a team state why it keeps one and when it would stop, phrase each criterion as a
  question, name the one kind of hard stop the sources allow (a dependency on another team or vendor), give a
  top-priority item a way in, and review the document when it lets too much through or blocks too much.
- Its research log's quotations were all checked against raw source text. The check corrected two claims
  already merged: the spec said no source connects a definition of ready to testing's entry criteria (an
  ISTQB glossary mirror lists them as synonyms), and ADR 0058 called one direction of the review trigger the
  library's own (Big Agile states it). Both carry dated corrections.
- **[`issue-log`](templates/issue-log/), the 32nd bundle** and the fourth `governance-docs` member,
  `classification: utility`, by
  [ADR 0057](docs/internal/decisions/0057-issue-log-joins-governance-docs-as-a-fourth-member.md): the owned record
  of problems that have already happened, the deepened standalone form of the RAID log's Issues quadrant as the
  risk register is of its Risks. **The template makes a team state its own threshold** for what counts as an
  issue, because PMI, APM, PRINCE2 2009 and PRINCE2 7 define one four different ways. Lean carries the
  threshold, a priority scale, the issues table (with a last-updated column the published field lists mostly
  lack), escalation and review; full adds closed issues confirmed by someone other than the fixer, and links to
  the risk, change and decision behind each issue. Its structure is adapted from the European Commission's PM²
  guide, the one source read that publishes the complete artifact under a licence permitting adaptation.
- **Its research log's 122 quotations all passed a check against the source's raw text**, and the check caught
  a research dimension that reported PM²'s issue log had no escalation or traceability field. It has both.
- `kpi-dashboard`'s companion states its position against the issue log, which the family contract's "other
  members" wording now requires.
- **The `definition-of-ready` spec, and [ADR 0058](docs/internal/decisions/0058-definition-of-ready-joins-standing-standards-as-a-foundation.md)
  admitting it to `standing-standards` as a `foundation`** (contract `0.3.0`). Admitted at the
  practitioner and pattern tier only: neither the 2020 Scrum Guide nor SAFe's glossary names the type, and
  the spec says so. Its failure mode inverts the one the contract names for `foundation`, so its review
  trigger fires both ways. Held as proposed until the maintainer confirmed the type the same day.
- **The `issue-log` spec in [`tier2-specs.md`](docs/internal/tier2-specs.md), written with its admission
  sources retrieved and every quotation checked against the source's raw text.** It has the widest
  named-source base of any Tier-2 spec: PMI's Lexicon, APM's glossary, PRINCE2's glossary and the European
  Commission's PM² guide define the type by name, and PM² publishes its field definitions under CC BY 4.0.
  The sources disagree about what an issue *is* (anything that has happened, only what breaches a
  tolerance, or, in PRINCE2 7, anything that could affect the project), so the template will make a team
  state its own threshold.
- **[ADR 0057](docs/internal/decisions/0057-issue-log-joins-governance-docs-as-a-fourth-member.md): `issue-log`
  joins `governance-docs` as a fourth member**, the contract moving to `0.2.0`. An issue log stands to the
  RAID log's I as the risk register stands to its R. `kpi-dashboard`'s companion owed a Relationships line
  when the bundle landed. *(Corrected 2026-09-23: this entry said `raid-log`'s companion never mentions an issue
  log. It does, under a heading a phrase search missed; ADR 0057 carries a dated Correction.)*

### Changed

- **The build workflow drafts single-size bundles.** Pass `sizes: ["lean"]` to the draft and review stages and
  the templates agent writes one variant with no nesting rule; until now it always wrote two, so a single-size
  build needed a hand-written script. The example agent now also reads the research log's notes on the
  example, which state the facts it must carry from its siblings.
- **The research rule now says what goes in the source cache: the page's raw text, never a retrieval
  summary.** A summary stored there would make every later quote check a check against the summary.

### Fixed

- **"Grow-by-pull" was still stated as the rule** in `AGENTS.md`, the template chooser and two family
  contracts, a month after [ADR 0041](docs/internal/decisions/0041-maintainer-preference-sets-the-build-order.md)
  made the maintainer's own preference set the build order. Each now says so; the contracts carry dated notes.
- **The runbook and the build workflow disagreed about reference numbering.** The runbook said number a
  companion's references 1 to N with no gaps; the workflow told the drafting agent to reuse the research log's
  numbers. The runbook now says reuse them, so [n] means the same source in both files.
- **The review's chaining lens works now that it reads the siblings.** Its first run after the `v0.12.0` fix
  found six places where the new example disagreed with sibling examples, including a risk register that
  scores compliance where the draft said quality, and an escalation "two-week line" used with a different
  meaning from the RAID log's.
- **Two sibling examples disagreed about one figure, and now agree.** The review's chaining lens found that
  `raid-log`'s example calls ISS-12's 620ms a staging measurement while `kpi-dashboard`'s example reported
  620ms as a production figure and excluded staging numbers. Four examples say staging, and the feature has not
  launched in the scenario, so the dashboard now carries the figure labelled as a pre-launch staging value that
  production data replaces at launch.
- **`STATE.md`'s per-family bundle lists named 27 of the 31 bundles**, omitting `status-report`,
  `spike-report`, `project-milestone-retrospective` and `test-summary-report`; they now name every bundle.
- **`roadmap.md` said there were 55 decision records** beside a marker of 56; it now says 58 with the rest.
- **Seven sentences in sibling bundles still called built bundles "forthcoming"**, the oldest from July:
  `risk-register`'s guide named `raid-log` as "the next governance-docs bundle to be built", and the
  `risk-register` and `raid-log` companions and examples pointed at `raid-log`, `kpi-dashboard` and
  `status-report` as siblings still to come. `launch-coordination-checklist` named two `standing-standards`
  siblings where there are now three. Release step 7's forward-prose grep matched none of these words; it now
  matches "forthcoming" and "to be built".
- **`SECURITY.md` said the repository has no server and two dependencies.** The MCP server has shipped since
  `v0.6.0`, CI installs three Python packages, and one of the server's five tools writes a file. The page now
  says so, and names that tool as a risk to weigh before giving the server to an agent.
- **`CONTRIBUTING.md` still said new types are "pulled in on demand"**, grow-by-pull under different words,
  which the earlier sweep missed because it searched for the phrase. It now points to the maintainer's
  choice, as the chooser and the agent guide do.
- **Smaller stale figures:** `STATE.md`'s gate row said it passes on all 31 bundles and quoted the 31-bundle
  `sections.json` totals; the site plan said the site serves 30 bundles; and the build-out plan still said
  grow-by-pull governs Tier-2, with no note that it was retired.
- **A retrieval brief credited the wrong paper with "ready-ready".** The coinage is in Jakobsen and
  Sutherland's later paper, not the 2008 three-author one, where the string does not occur. Caught by the
  raw-text check before anything was written from it.

## [0.12.0] - 2026-09-23

### Added

- **[`launch-coordination-checklist`](templates/launch-coordination-checklist/), the 31st bundle** and the
  third `standing-standards` member, `classification: tool`, by
  [ADR 0053](docs/internal/decisions/0053-launch-coordination-checklist-joins-standing-standards-as-a-tool.md).
  **Admitted on a retrieval rather than a prior**: Appendix E of Google's *Site Reliability Engineering* is
  titled "Launch Coordination Checklist", the catalog name verbatim. **It teaches the practice around that
  checklist rather than the checklist itself**, because the appendix is "circa 2005" and licensed CC BY-NC-ND
  4.0, so no template may adapt its items. The family's own membership test, which its contract called
  ambiguous for this type, is settled by the type's origin: "In 3.5 years, one LCE ran 350 launches through
  the LCE Checklist." Pairs with pm-skills `deliver-launch-checklist`, whose per-launch copy is what this
  standing checklist supplies.
- **Every quotation in the research log was checked against the source's raw text**, not against the
  retrieval tool's summary. **19 of 193 were not in their sources and were removed**, including one that
  invented a patient's identity inside quotation marks and one attributed to the paired pm-skills skill that
  the skill does not contain.
- **The first build-cost report at `high` confidence covering a whole build**: 7,108,920 weighted
  token-equivalents, **$14.22 at API list rates**, all 15 agents on Sonnet.
- **The bundle's spec in [`tier2-specs.md`](docs/internal/tier2-specs.md), written with its admission source
  retrieved rather than assumed**: Appendix E was fetched and its ten areas and 31 items counted from the
  page's HTML, because an automated summary of the same page reported nine areas while listing ten.
  `deliver-launch-checklist` joins [`tools/known-skills.txt`](tools/known-skills.txt) so the pairing resolves.

### Fixed

- **Why the measured builds drafted on Opus is answered, by none of the three causes suspected.** Those
  builds never ran `.claude/workflows/build-bundle.js`; the drafting scripts they did run were written per
  bundle and pinned no model. Recorded in
  [ADR 0056](docs/internal/decisions/0056-build-cost-is-measured-and-ingestion-is-separate-from-verification.md)
  and [`tier2-specs.md`](docs/internal/tier2-specs.md).
- **The build workflow sent its templates agent to `buildout-specs.md` for every type**, which holds Tier-1
  specs only, so a Tier-2 build's section list came from nowhere. It now names `tier2-specs.md` for a Tier-2
  type, the hole that file's own preamble described.
- **The review's chaining lens was never given the sibling examples it is meant to check against.** Its
  file list held only the bundle's own example and full template, the lens obeyed the list, and thread
  consistency went unreviewed while the review brief said otherwise. The lens said so in its own return
  on this build; it now reads the sibling examples its example cites.
- `tier2-specs.md` said a build costs "700K to 1M tokens", an estimate nobody had measured; it now cites
  the measured figure.
- **The four-lens review's 11 findings, all verified and applied**: a companion quotation whose words had
  been changed inside the quotation marks, an unsourced date span, rubric row titles written as sentences,
  and a worked example that reused the distinguishing details of four of its own template's GOOD
  illustrations.
- **Prose counts that had drifted beside correct markers**, several from builds before this one:
  `what-the-gate-proves.md` quoted 94 assertions against a marker of 104 and 20 research logs against 25;
  `CONTRIBUTING.md` quoted 20 logs and 796 sources; `STATE.md`'s gate row quoted four stale self-test counts;
  and `library.json` said "26 of the 27" bundles ship a full variant, a figure from the 27-bundle library.
- `release-notes` stops promising `future:launch-coordination-checklist`; the promise is kept.

## [0.11.2] - 2026-09-22

A correctness patch. **The build-cost reports `v0.11.0` shipped overstated every build by about two
times**, and every document that quoted them is corrected. No template, bundle, MCP tool or install
route changed.

### Added

- **A list-price figure in every build-cost report.** Each report now prices every API response at
  its own model's Anthropic API list rate, per stage, per model and per deliverable, beside the
  weighted total. The price table lives in `tools/gen-bundle-build-report.py`, dated 2026-09-22 and
  sourced to the published pricing page. **The weighted unit could never be money**: a weighted token
  on Opus costs more than one on Sonnet, and its standard ratios are not exact for Opus 5.5 (cache
  reads at 0.05x input) or Fable 5.1 (0.025x). A model missing from the table is reported as
  unpriced, never as free. The figure is a yardstick for comparing builds, not a bill.
- **One-hour cache writes are weighted and priced at 2x input**, not 1.25x. None of the 735 workflow
  transcripts on disk contains one, so no report moves; a harness that changed its cache duration
  would otherwise be under-counted silently.

### Changed

- **Build-report schema `2.0.0`.** Every usage count is per API response rather than per transcript
  record, so `turns` now means responses. No report remains at `1.0.0`.

### Fixed

- **Every build-cost report counted each API response two to three times.** The harness writes one
  transcript record per content block of a response - thinking, text, each tool call - and every
  one of those records repeats the response's whole `usage` block. The generator summed records. In
  the session that built `test-summary-report` and `spike-report`, 3,243 records carried usage for
  1,262 responses. Output came out nearly right, because intermediate records carry the streaming
  count so far; cache reads and writes were counted two or three times. The generator now counts
  each message id once, and **all 22 reports were re-ingested from the same transcripts with every
  agent's bundle, stage, model and attribution identical**; only the counts moved, by 1.9 to 2.6
  times. Corrected, a whole build is **about 10M to 12M weighted token-equivalents, or $33 to $41 at
  API list rates** (`test-summary-report` 12,123,040 and $41.22; `spike-report` 9,881,764 and
  $33.21), not 21M to 25M.
- **Three claims built on those numbers.** The estimates were low by roughly 10 to 20 times, not 20
  to 30. The review is not "under half of research": corrected, it is 67 percent of research on
  `test-summary-report` and 54 percent on `spike-report`. And cache reads are about half the weighted
  cost, not "roughly a tenth", so a raw sum overstates a build by about five times rather than an
  order of magnitude. **Drafting is still the largest stage**, and in dollars it is over two thirds
  of each build, because its five agents resolved to Opus while the other ten resolved to Sonnet.
- **Every report said the orchestrator's own spend "is reported per session in INDEX.md". Nothing
  reported it.** The sentence, and the generator's docstring that said the same, now say it is not
  reported.
- **Corrected in place**: `STATE.md`, `docs/internal/bundle-pipeline.md`, the `/build-bundle`
  command, `bundle-builds/README.md` and the WP-55 roadmap row.
  [ADR 0056](docs/internal/decisions/0056-build-cost-is-measured-and-ingestion-is-separate-from-verification.md)
  carries a dated Correction under [ADR 0011](docs/internal/decisions/0011-madr-v4-at-docs-internal-decisions.md)'s
  rule, since the numbers were wrong and the decision was not, and its index row says so. The `v0.11.0`
  release note and its `RELEASE-NOTES.md` section are left as they shipped, each with a dated
  pointer here.

**Nothing gated any of it.** The CI check verifies the index against the reports and never the
reports against their transcripts, which is the weakness ADR 0056 accepted in writing. It was found
by pricing the numbers. The re-ingest was possible only because the transcripts still existed; the
maintainer's machine now keeps them indefinitely.

## [0.11.1] - 2026-09-22

A documentation and correctness patch. Nothing user-facing changed shape: no template, no bundle, no
MCP tool and no install route is different. What changed is what this repository says about itself.

### Added

- **[`docs/explanation/the-site.md`](docs/explanation/the-site.md), because the library published a
  website and never told a human reader it exists.** `README.md`, `CONTRIBUTING.md` and all four
  Diataxis directories carried **zero mentions** of it: no link, no explanation, no how-to. The only
  human-readable material was internal planning. The new page covers the generate-build-guard-deploy
  chain, what each of the five guards catches, and the honesty gate's three conditions. A README
  callout now links the live site, and `bundle-pipeline.md` Phase 6 tells a bundle author that their
  content gets published and that the honesty gate can fail `site.yml` even when `run-gate.py` is
  green.
- **[ADR 0056](docs/internal/decisions/0056-build-cost-is-measured-and-ingestion-is-separate-from-verification.md),
  recording the decision `v0.11.0` shipped without.** Build cost is measured from harness transcripts,
  and **ingestion is deliberately separate from verification**: the CI gate checks an index it can
  re-derive and never the reports it cannot, because the transcripts are machine-local and absent on
  the runner. A report is therefore trusted because it was generated once rather than because it can
  be re-derived, which is weaker than every other generated artifact here and is now stated rather
  than implied. Records the three rejected layouts (a ninth bundle file, a section in hand-authored
  `_history.md`, fields on `manifest.json`) and the open question about the drafting model tier.
  **That the release shipped before its own decision record is the gap this entry closes.**

### Changed

- **`site.yml` stated a wrong reason for refusing `withastro/action`, and the correction is left
  visible.** The comment said the action "runs astro build directly with no pre-build hook and would
  skip the generator entirely". **It does not.** Its build step is
  `run: ${{ inputs.build-cmd || '$PACKAGE_MANAGER run build' }}`, so by default it runs
  `npm run build`, which fires `prebuild` and therefore the generator, exactly as this workflow does.
  Verified against the action's own `action.yml`. **The decision to refuse it was right for a better
  reason**: the action bundles `actions/upload-pages-artifact` into itself, so it leaves no seam
  between `astro build` and the upload, which is precisely where every guard has to run for the
  artifact that is checked to be the artifact that ships. This was found by adversarially verifying
  the new documentation page against source, which returned fifteen findings in total.

### Fixed

- **[ADR 0055](docs/internal/decisions/0055-retire-the-zero-fills-disclosure.md)'s sweep missed three
  surfaces, two of them the most visible in the project.** That record stopped publishing a real-fill
  count "on any public surface" and its own table enumerated **prose**, so `README.md`'s shields.io
  badge reading `real fills - 0 (honest)` survived it, through the same blind spot `check-counts.py`
  documents about badge URLs. Removed, with README's `Real usage | 0 fills` row. The **live landing
  page** also still promised "until a real usage cycle is recorded", a graduation rule that same ADR
  replaced with the maintainer's judgement; removed. Three further surfaces (`plugin.json`'s
  description, `CONTRIBUTING.md`, `what-the-gate-proves.md`) are **left in place deliberately** and
  recorded here rather than swept: the third sits in a limits section where removing it would reduce
  honesty rather than increase it, which is a posture call for the maintainer.
- **`STATE.md` said the build workflow "runs its research and review fan-outs".** It runs three
  stages, and the missing one is the drafting fan-out that writes seven of the eight bundle files.
  This is the same two-versus-three error corrected in `bundle-pipeline.md` in `v0.11.0`; the
  correction did not reach the cell in `STATE.md` that repeats the claim. Nothing gates a sentence
  against the script it describes.

## [0.11.0] - 2026-09-22

### Added

- **What a bundle costs to build is now measured rather than estimated, and lives in
  [`bundle-builds/`](bundle-builds/).** One report per bundle per `template_version`, as a readable
  `.md` and a machine-readable `.json`, plus a generated `INDEX.md` list view and a hand-authored
  `README.md` stating what the numbers are and are not. **22 reports were backfilled**, covering
  every bundle whose transcripts still exist on the machine that built them.
- **[`tools/gen-bundle-build-report.py`](tools/gen-bundle-build-report.py).** It joins three things
  the Claude Code harness already writes and nothing had ever read: the run journal mapping each
  subagent to its label, phase and the file it wrote; the per-agent transcript carrying model and
  usage per turn; and the per-agent sidecar carrying the requested model tier. Reports break a build
  down by stage, by resolved model, by requested tier and by deliverable.
  **Ingestion and verification are separate commands on purpose.** `--ingest` reads transcripts and
  writes reports, and runs only where the transcripts are. `--check` verifies the index against the
  committed reports and is CI-safe. Transcripts are machine-local and pruned eventually, so a
  measurement whose source can disappear is captured at the moment it is true and the committed JSON
  is the source of truth thereafter.
- **A 32nd CI step, "Build-report index freshness."**

### Changed

- **The two per-bundle cost estimates are replaced by the measurement.**
  [`bundle-pipeline.md`](docs/internal/bundle-pipeline.md) said "roughly 0.6-1M tokens" and
  [`build-bundle.md`](.claude/commands/build-bundle.md) said "roughly 700K-1M". Neither cited a
  measurement and **both were wrong by between 20 and 30 times**: measured, a bundle costs **21M to
  25M weighted token-equivalents** (input x1.0, cache write x1.25, cache read x0.1, output x5.0).
  The runbook also said the cost was "dominated by research fan-out and the four-lens review";
  measured on `test-summary-report`, drafting is the largest single stage at 10,206,549, research is
  9,032,973, and the review is 5,411,031, which is under half of research.
- **Every workflow agent label now carries its bundle type**
  ([`build-bundle.js`](.claude/workflows/build-bundle.js)). A label read `draft:companion`, which
  says what an agent did but not what it did it for, so the report tool had to infer the bundle from
  each agent's own prompt. That worked for drafting agents, which write a file under
  `templates/<type>/`, and failed for the research and review fan-outs, which write nothing and name
  sibling types in the same breath as their own: one research run was billed to the sibling it was
  comparing against. Labels now read `test-summary-report/draft:companion`. It costs nothing at
  runtime.

### Fixed

- **`STATE.md` said "Twenty-seven bundles" under the heading "Built and true today".** There are
  thirty, and its own generated marker says `bundles=30` nine lines above. The cell was stale by
  exactly the three Tier-2 bundles that shipped in `v0.8.0`. **This is the third instance of this
  defect in that one table**: the Decision records cell four rows down carries its own correction
  note from 2026-09-15, and `CHANGELOG.md` already records the mechanism by name, a count that
  defeats a numeric grep by being spelled as a word. Nothing gates prose against a marker nine lines
  above it.
- **`STATE.md` reported the governance gate "passing on all 27 bundles".** Thirty.
- **`risk-register`'s companion called `raid-log` "the next governance-docs member to be built"**
  (`risk-register_companion.md`). `raid-log` has been built and shipping for weeks, and the same
  section links into it four lines above. Nothing checks a companion's prose against which sibling
  bundles exist.
- **`bundle-pipeline.md` said the build script runs "its two fan-outs".** It has three stages,
  dispatched at `build-bundle.js` lines 135, 190 and 368, and the missing one was `draft`, the
  five-agent fan-out that writes seven of the eight bundle files. The build command had documented
  all three correctly for some time, so the runbook was behind its own command.
- **`README.md` reported the current version as `v0.8.0`**, two releases behind the shields.io badge
  in the same file.

## [0.10.0] - 2026-09-21

### Changed

- **The MCP server now returns a uniform `{ok, data?, error?}` envelope, and responses arrive as
  typed `structuredContent`** ([ADR 0054](docs/internal/decisions/0054-the-mcp-server-returns-a-uniform-envelope.md)).
  **A breaking change to a shipping wire format**, taken now because nothing external calls the
  server. `ok` means the call completed and never a domain verdict: a document that fails validation
  is `ok: true` with `data.valid: false`, and a strip refusal is `ok: true` with `data.refused: true`.
  `error` is an object carrying a closed `code` enum plus the existing hint fields, and the nested
  per-part `error` inside `get_template` becomes `{present: false, reason: ...}`, because a bundle
  shipping no `example` is a fact about the bundle rather than a caller error.

  **The spike that designed this was not sufficient, and that is the part worth keeping.** It drove
  FastMCP **in process**, saw `structuredContent` populated on both branches, and concluded the shape
  worked. A real client *also validates output against the declared `outputSchema`*, and the first
  implementation failed **every single call** with `Output validation error: None is not of type
  'object'`: the SDK serialises the absent branch as an explicit `null` that the schema did not admit,
  and in-process calls skip that validation entirely. Fixed with `NotRequired[Optional[...]]`.
  Proving the mechanism works is not proving the path works, which is DF-7's shape again.

  An intermediate draft also swapped the measured `NotRequired` spelling for `total=False`
  inheritance to keep the module importable on Python 3.10. The schemas looked identical, both
  reporting `required: ["ok"]`, and it failed at run time for a third reason. **Substituting an
  untested equivalent for a measured one costs**, so the measured spelling stands with a fallback.

  `tools/test-mcp-server.py` grows to 48 assertions, including one that drives a **real stdio
  session** and asserts populated `structuredContent` on both branches of every tool. It is
  mutation-tested: reverting the nullable branch turns it red with the diagnostic above.
- **[ADR 0055](docs/internal/decisions/0055-retire-the-zero-fills-disclosure.md): the zero-fills
  disclosure is retired, and the ban on calling a bundle proven is kept.** This library no longer
  publishes a real-fill count on any public surface, and no longer requires one. Removed from the
  site landing page, all 30 generated bundle pages, the bundle index, `README.md`, `AGENTS.md`,
  `STATE.md`, site-plan clause 13.4, site-s0-spec AC-17, and the `status` row of all nine family
  contracts, which had gated `stable` on "one real usage cycle is recorded".

  **The load-bearing half is kept.** No page may call a bundle **proven**, **verified** or
  **validated**; that ban is still enforced by `gen-site.mjs --check` between `astro build` and
  `upload-pages-artifact`, still mutation-tested, and every bundle stays `beta`. The distinction the
  decision rests on is that **declining to volunteer a negative number is a different act from
  asserting a positive one**, and only the second would be a claim this library cannot support.

  **No bundle is promoted by this change.** Graduation to `stable` becomes the maintainer's judgement
  that a bundle has settled, replacing a rule that waited on an event outside the project's control.
  **The cost, named:** a reader can no longer tell from the site how much real-world use these
  templates have had. ADRs 0039, 0043 and 0047 each affirmed the disclosure and are superseded on
  this point, not rewritten.

### Fixed

- **The MCP server could never start from a `git clone`, and had not since it shipped.**
  `.mcp.json` located the server with `${CLAUDE_PLUGIN_ROOT}`, which Claude Code sets **only for a
  plugin-provided MCP config**. The same file is also discovered as a **project-scoped** config when
  the repository is opened as an ordinary working directory, and in that context the variable does
  not exist, so the path never resolved and the process could not launch. `claude mcp list` reported
  `Missing environment variables: CLAUDE_PLUGIN_ROOT`, which is the `CONNECTION_CLOSED` seen at
  session start.

  The path is now `${CLAUDE_PLUGIN_ROOT:-.}/tools/mcp_server.py`, which resolves to the plugin
  directory when installed and to the repository root when cloned. Backwards compatible.

  **The server itself was never broken**, which is why nothing caught it: `--selftest` passed, and
  the 2026-09-06 verification drove the server with its own script and proved the *server* works.
  Nothing exercised the *config*. Proving the thing works is not proving the thing can be reached.
- **`docs/internal/tier2-specs.md` listed two bundles as unbuilt that shipped in `v0.8.0`**
  (`project-milestone-retrospective`, `test-summary-report`), and listed `pi-release-retrospective`
  as merely unbuilt when it was **refused on its own evidence** by ADR 0049.
- **`docs/how-to/installing.md` said the MCP server addresses 58 template variants.** It is 63.

## [0.9.0] - 2026-09-21

### Added

- **[ADR 0053](docs/internal/decisions/0053-launch-coordination-checklist-joins-standing-standards-as-a-tool.md):
  `launch-coordination-checklist` joins `standing-standards` as a `tool`.** Unblocks a spec stalled
  since 2026-09-11. The catalog category `Release / Deployment / Runbooks` names both candidate
  families' territory in one string, and the straddle was real. **What resolved it was the family's own
  falsifier, not its membership test**: [ADR 0032](docs/internal/decisions/0032-adopt-standing-standards-family-contract.md)
  conceded that `standing-standards` groups by rhythm rather than by job, and wrote down the condition
  under which it would be wrong, a candidate matching the cadence but **not consulted at the moment of
  action**. A launch checklist is consulted at the moment of action. Classified `tool` rather than
  `foundation` on the contract's own cut, an instrument you execute rather than a standard you are
  judged against. Not `delivery-docs`, because that contract obliges every member to state its position
  in a chain carrying one unit of product work and this carries none. The pm-skills counter-argument,
  which files the paired skill under `deliver`, is recorded rather than omitted. **The spec is
  unblocked; the build is not scheduled**, since ADR 0021 leaves Tier 2 grow-by-pull.
- **[ADR 0054](docs/internal/decisions/0054-the-mcp-server-returns-a-uniform-envelope.md): the MCP
  server returns a uniform `{ok, data?, error?}` envelope.** Closes the open decision in
  [`ag2-mcp-spec.md`](docs/internal/ag2-mcp-spec.md) section 5 that was blocking `structuredContent`,
  the protocol's typed response channel. **The annotation was never the fix**: adding one was measured
  to *cause* a regression, because the SDK validates returns against the schema while every tool's
  error shape differs structurally from its success shape, so annotating raises `ToolError` on every
  refusal path. **The overload this ADR found**: `ok` already means three different things in the
  shipped server, so the obvious envelope would render an invalid document as
  `{ok: true, data: {ok: false}}`; the inner fields are renamed `data.valid` and `data.refused`. Three
  annotation shapes were **spiked against the installed SDK** on both the success and the refusal path
  before the decision was written. Breaking change to a shipping wire format, taken now because nothing
  external calls the server. **Implementation is a separate PR**; the `mcp<2` port stays out of scope.

- **[`site-s0-spec.md`](docs/internal/site-s0-spec.md): S0 of the site, with twenty numbered
  acceptance criteria.** Written **after** building a throwaway Astro scaffold rather than before, which
  is why section 4 carries four findings the tracked plan does not: (1) `pm-skills`, the named reference
  implementation, runs its guards in a **separate workflow from its deploy**, so the artifact that is
  checked is not the artifact that ships and a guard failure does not stop a deploy - this spec puts the
  guards between `astro build` and `upload-pages-artifact` instead; (2) clause 14.8's
  `engines.node >=22.12.0` floor is **below what the dependency tree demands**, because `undici@8.10.2`
  requires `>=22.19.0`, so the floor is misleading rather than broken; (3) Starlight emits
  `rel="shortcut icon"`, not `rel="icon"`, so a favicon guard written the obvious way reports a false
  failure; (4) `.gitattributes` covered **none** of the five file shapes the site introduces, and
  `.nvmrc` is the dangerous one because CI reads it through `node-version-file`. Also records the URL
  and branding calls, and the decision to ship **no root `package.json`** - the donor only has one to
  hold a `js-yaml` devDependency this repository has no equivalent of.
- **[ADR 0051](docs/internal/decisions/0051-site-dependency-updates-follow-the-family-dependabot-pattern.md):
  site dependency updates follow the family Dependabot pattern, and no `npm audit` gate is added.** The one
  part of taking on Node that [ADR 0046](docs/internal/decisions/0046-the-site-is-astro-starlight-under-pattern-s.md)
  did **not** settle: `site-plan.md` section 9's sixth item, for which this repository has **no
  `.github/dependabot.yml` at all**, not even for the GitHub Actions it already uses. Adopts `pm-skills`'
  configuration for `npm` at `/site` - weekly, grouped, `minor` and `patch` only, majors as individual pull
  requests. **No `npm audit` gate**, refused on actionability rather than safety: a static-site dependency
  tree is mostly build-time, an advisory a maintainer can only wait out should not block a docs deploy, and
  the predictable end state of such a gate is `|| true`, which is DF-7's shape from the other direction.
  **Deliberately not claimed:** that the site has no client-side surface, because Starlight ships browser
  JavaScript. Binds nothing until the toolchain exists.

### Added

- **[ADR 0052](docs/internal/decisions/0052-the-site-is-a-standalone-property-at-the-github-io-path.md):
  the site is a standalone property at `product-on-purpose.github.io/product-lifecycle-templates`.**
  Closes `site-plan.md` section 14 item 4, which turned out to be **one question in the plan and two in
  practice**: branding could wait, the URL could not, because clause 14.7 requires `site` and `base` to be
  set once before anything is built. Standalone is **decision A-4 of the family standard applied rather
  than a new choice** - A-4 already picked per-plugin sites over a portal, and there is no
  `product-on-purpose.github.io` umbrella repository to be a section of. **The family is genuinely split
  on the URL half:** `pm-skills` and `agent-skills-toolkit` serve from `github.io`,
  `thinking-framework-skills` from a `productonpurpose.com` subdomain, so this picks the less branded side
  and says so. Acceptable because **GitHub Pages redirects the `github.io` URL once a custom domain is
  configured**, making it one of the few reversible decisions in the site track.
- **S0 PR 1: the site skeleton.** `site/` with a hand-rolled Starlight config (the shared preset still
  does not exist), `.nvmrc` pinning 24, a committed lockfile, two hand-authored narrative pages, and
  `.github/dependabot.yml` per ADR 0051 - which also gives **GitHub Actions** its first dependency
  coverage in this repository, since there was no `dependabot.yml` at all before. No generator and no
  guards yet; those are PRs 2 and 3.
- **`engines.node` is `>=22.19.0`, a recorded departure from clause 14.8's `>=22.12.0`**, because
  `undici@8.10.2` in the pinned Astro set requires it. Filed upstream as
  [agent-plugins#105](https://github.com/product-on-purpose/agent-plugins/issues/105); this value
  re-aligns to the clause if the clause moves.

### Fixed

- **Dependabot no longer proposes bumps to the pinned Astro set.** The `site-dependencies` group limits
  itself to `minor` and `patch`, which is ADR 0051's intent - majors arrive individually and get read by
  hand. **That is not sufficient, and PR #159 proved it within an hour of the config landing**, proposing
  `@astrojs/starlight` `0.41.11 -> 0.42.1` while `pm-skills` sits on `~0.41.7`. **Every package in the
  pinned set except `sharp` is `0.x`**, and semver permits breaking changes in a `0.x` minor, so the
  version range clause 14.8 most wants held still is exactly the one the group rule waves through.
  `astro`, `@astrojs/*`, `astro-mermaid` and `sharp` are now ignored outright; they move only in a
  deliberate family-wide bump. **Also worth stating: the green checks on #159 were not evidence.** The
  gate does not build the site until `site.yml` lands in S0 PR 3, so nothing in CI could have caught a
  break.
- **Two more stale counts, and the reason the marker did not help.** `docs/internal/plan-inventory.md`
  said "Twenty-seven researched bundles" and "none of the 27 bundles" in live present tense. **Its
  `counts:` marker was correct and sat 65 lines above them.** A marker's job is to make a changed number
  impossible to miss so an author re-reads the document, and that signal decays with distance: one marker
  at the top of a long file does not draw anyone to prose two thirds of the way down. The section now
  carries its own. **This is the fourth pass over the same defect in one session** - seven found, then
  twelve, then these two by the wrap's own hygiene sweep.
- **`.gitignore` ignores only the generated subpath, not the whole content tree.** The first draft
  ignored `site/src/content/docs/` wholesale, which would have made **every hand-authored narrative
  page untrackable** - and silently did: the spike branch's own landing and family pages were never
  committed. `pm-skills` settles the question by ignoring five specific generated paths while tracking
  **127 hand-authored pages in the same directory**. Caught by reading the donor's `.gitignore` rather
  than any prose about it. `site-s0-spec.md` AC-3 is corrected in the same change.
- **`.gitattributes` gains `*.mdx`**, missed on the first pass of the very block added to fix this
  class of bug two days earlier. Twice now the list has been extended while leaving out a shape
  sitting in the same commit.

### Removed

- **The two `future:solution-brief` tags are retired.** `templates/prd/prd_meta.yaml` and
  `templates/rfc/rfc_meta.yaml` both promised readers a type with **no catalog entry at all**, so it had
  never faced [ADR 0030](docs/internal/decisions/0030-templating-scope-markdown-documents.md)'s admission
  test and could not be specced or built. Open since 2026-07-21. **Retiring was chosen over adding a
  catalog entry** because admitting a type on the strength of two `related_templates` tags rather than on
  evidence is the expensive order, and the one `prototype-brief` already proved wrong by failing 0030 with
  zero named sources after a full research pass. A promise is not evidence.
- **`tools/test-check-i.py`'s fixture no longer points at a real type.** It used `future:solution-brief`
  to prove that `future:` on a genuinely unbuilt type resolves. A fixture aimed at a real type rots the
  moment that type is built or retired, and leaves a misleading grep hit meanwhile. It now uses a
  synthetic name nothing can ever build. 45 assertions still pass.

### Fixed

- **Twelve live claims still said the library has 26 or 27 bundles, in ten documents, including both
  shipped skills and the install guide.** The 2026-09-15 sweep corrected `README.md`; nothing else. The
  sharpest was [`docs/how-to/installing.md`](docs/how-to/installing.md), which told a new user their
  install had worked if the agent named 27 bundles - so a **correct** install looked broken.
  `plt-fill-template/SKILL.md` disagreed with itself, saying 30 on one line and 27 twenty-three lines
  later. `AGENTS.md` carried three stale numbers in one sentence (27 bundles, 241 sections, 181
  frontmatter sites, against a tree holding 30 / 264 / 201).
- **Five of those sat directly beneath a `<!-- counts: bundles=30 -->` marker that was correct and
  green.** That is `check-counts.py`'s own stated blind spot - it gates markers and cannot read the
  sentences around them - observed live rather than in the abstract. Two of the twelve evaded every
  numeric grep by spelling the number as a word ("Twenty-seven bundles exist today"), which is why the
  first sweep of this found seven and the second found twelve.
- **`tools/check-counts.py` gains two facts, `sections` and `frontmatter`**, read from `sections.json`,
  so the three-number sentence in `AGENTS.md` is gated rather than retyped and trusted. Mutation-checked
  by restoring the old values and confirming the gate exits non-zero with `sections says 241, the tree
  says 264`. Dated records (ADRs, release notes, eval results, and every "then in the library" clause)
  were deliberately left alone: a release note states what was true at that release, and gating it
  against today's tree would force a correct record to become a false one.
- **Three documents said the Node toolchain was an open maintainer decision. It was decided on
  2026-09-11.** ADR 0046 chose Astro plus Starlight from five options, **none of which supplies Astro
  without Node**, said so in its TL;DR, fixed the version set, and listed the second toolchain in its
  Consequences under "Bad, and stated plainly" - this repository's form for an accepted cost. Item 1 of
  `site-plan.md` section 14 was annotated as closed by that record; item 2 was not - and **both landed in
  the same commit**, `b534fd1`, so one change decided Node and asked for permission to decide it. Nothing
  drifted between documents written at different times; the commit disagreed with itself, which is why no
  later sweep caught it, and the question was carried as a maintainer blocker for four days. Corrected in
  place per [ADR 0011](docs/internal/decisions/0011-madr-v4-at-docs-internal-decisions.md)'s rule that a
  factual error is fixed where it sits and only a changed decision takes a new number.

- **Three surviving copies of the usage gate, regrown as a sequencing preference, removed.**
  [ADR 0047](docs/internal/decisions/0047-the-usage-precondition-leaves-the-language-too.md) recorded that
  the precondition [ADR 0043](docs/internal/decisions/0043-the-usage-gate-becomes-advisory.md) repealed had
  regrown in `site-plan.md` **section 10.1** as "a preference, not a prohibition". **Three copies survived
  that sweep**, all removed here: ADR 0046's More Information carried a paragraph headed **"Sequencing is a
  preference, not a gate"** - the same hedge, in the decision record that *adopts* the plan, where it would
  have outlived the plan's own text; `STATE.md` went on citing a section 10.1 that ADR 0047 had already
  rewritten; and `site-plan.md` section 14 item 3 asked the maintainer to confirm or overrule a rule that no
  longer existed. A repo-wide sweep on 2026-09-15 found no fourth. **A rule that regrows in a new document
  was never repealed, only moved**, and repealing it in one document is not repealing it.

- **`STATE.md` said "forty-five ADRs (through 0045)" while its own gated marker said 50.** DF-5 for the
  seventh time, and the precise shape `STATE.md` line 324 already records from the `adrs=34` to `adrs=35`
  bump: `check-counts.py` gates the marker and cannot read the prose beside it, so the gate ran green
  across a six-record gap.

- **`README.md` told readers the library has 27 bundles, in twelve places, while its own gated marker two
  lines away said 30.** The most-read file in the repository was a release and a half out of date. Fixed:
  the badge, the two install snippets, the skill-without-bundles note, the "still on credit" paragraph, the
  family listing, the gate-passing claim, and the At a glance table, which additionally said **`v0.6.0`**
  as the current version (it is `v0.8.0`) and **45 ADRs** (51). The Tier-2 description said "the other two
  bundles, `rfc` and `epic`"; there are **five**, and the three Tier-2 bundles shipped in `v0.7.0` and
  `v0.8.0` appeared nowhere. **One claim was stale in kind, not just in number:** the catalog paragraph
  still said "Grow-**by-pull** governs Tier-2 and Tier-3: built when a real team asks", which
  [ADR 0039](docs/internal/decisions/0039-maintainer-discretion-replaces-the-pull-gate.md) and
  [ADR 0041](docs/internal/decisions/0041-maintainer-preference-sets-the-build-order.md) replaced with
  maintainer discretion and preference, and which had gone on inviting a request the library no longer
  waits for. Verified against `manifest.json` and `atlas/catalog-data.json` rather than against the prose:
  30 bundles, 9 families, 58 variants, 25 Tier-1 plus 5 Tier-2.

## [0.8.0] - 2026-09-14

### Added

- **The `test-summary-report` bundle: the library's 30th, and `qa-docs`' fourth member.** Sizes
  `[lean, full]`. It closes the family's worked chain - the plan schedules the case, the case that fails
  produces the bug report, and this reports the verification as a whole - and it keeps a promise the shipped
  `test-plan` bundle makes in **four places** with no `future:` tag to catch it.
  **The paywall was solved legitimately.** ISO/IEC/IEEE 29119-3 is sold, not published, and this library's
  own earlier research recorded that nobody had read it. An official **15-page free preview** carries the
  standard's own Clause 3 definition - "test completion report / test summary report" - and its table of
  contents. Both were read verbatim. **The normative text of clause 7.4 and Annex G were not**, and the
  bundle says so every time it cites the outline: those are subclause **headings from a contents page**, not
  requirements. **The section design rests on ISTQB CTFL v4.0.1**, current and free and read, not on the
  standard's authority.
  **The bundle teaches a dispute rather than a settled genre.** A named school - Bach, Kaner, Bolton, and
  James Christie as the campaign's original instigator - organised **Stop 29119**, which petitioned ISO to
  withdraw Parts 1 to 3 of the very standard defining this document.
  **My own spec was overturned.** It called a standalone **Release Recommendation** "the load-bearing
  section". Neither readable structural source has one, and the real filled reports mostly do not either;
  explicit go/no-go language appears mainly in **vendor templates**, the weakest tier. The act stays, the
  heading goes: the ship call now sits under **Evaluation Against Exit Criteria**, beneath the graded
  criteria that justify it.
  **The review caught a synthesis defect no other check could have.** The research log's prose claimed the
  design rested on CTFL v4.0.1 while its own Sources section carried only the superseded 2018 edition: the
  de-duplication pass had **collapsed three distinct ISTQB syllabus editions**, and the standard's 2013 and
  2021 pages, because their author and title strings agree for sixty characters. Four sources restored, 68
  unique becomes **72**. A verification pass over source entries does not verify the prose citing them.
- **[ADR 0050](docs/internal/decisions/0050-qa-docs-admits-a-fourth-member.md): `qa-docs` admits a fourth
  member, and the exclusion clause is what governs a candidate.** The contract answers membership **twice,
  differently**: its role inventory ends "or reports a verification that **failed**" - which is the bug
  report - while its exclusion clause, the sentence written to test a candidate, reads "not to plan,
  specify, or **report the verification of a product increment**", with no failure qualifier. A test summary
  report matches the second exactly. ADR 0026 has **no fourth-member clause**, unlike ADR 0022, so nothing
  had settled this and building on it silently would have set the precedent unnoticed.
  **The generalisable rule:** where a family contract's exclusion clause and its role inventory disagree,
  the exclusion clause governs a candidate. Amending the contract instead was rejected on ADR 0048's
  ground: changing a rule inside the record that applies it makes the change indistinguishable from the
  outcome it produces.
  **It removes the family objection only.** ADR 0030's scope test is separate, answerable only by research,
  and open when the record was written - if that fails, the type still does not ship, exactly as
  `pi-release-retrospective` did not despite `process-docs` naming it by id.

### Added

- **The `project-milestone-retrospective` bundle: the library's 29th, and `process-docs`' third member.**
  Sizes `[lean, full]`, because the research found two genuine genres: team-authored retrospectives (short)
  and accountability-grade reports (long, quantified, tracking previously-identified issues). Full adds a
  **Previously Identified Issues** section for the second. **Admitted twice over** - the strongest admission
  any Tier-2 candidate has had - by CALL's written after-action report and PMBOK Sixth Edition's lessons
  learned register. Note the inversion: the *foundational* Army source, TC 25-20 (1993), is the **weaker**
  one, because it defines the AAR as a **verbal** discussion and prescribes writing only for the observer's
  own prep notes.
  **Two departures from the spec, both forced by research.** Scope and Period now also names **who reads
  this and what they decide with it**: the gap dimension found that naming the audience and the document's
  next use changed the *content* of every real filled document read, not just its cover page - the IRS
  relabelled its findings "opportunities" rather than "lessons" because they fed a pending decision, and a
  naive what-went-well template has no field for that. And the quantification rule is **"quantify something
  material", not "quantify in money"**: three government sources lead with currency but the Kubernetes
  retrospective quantifies a defect rate and a schedule slip, so demanding dollars would overfit to
  public-money accountability documents.
  The criticism of this document type is carried at its true width: **anti-deposit-and-forget, not
  anti-documentation**. Every fetched-and-verified critic still recommends writing something; their fix is
  always a different *kind* of document. Both peer-reviewed findings survive, including one that publishing
  minutes can make participants self-censor.
- **[ADR 0049](docs/internal/decisions/0049-pi-release-retrospective-fails-the-admission-test.md):
  `pi-release-retrospective` fails the admission test and does not ship.** SAFe's own Inspect and Adapt
  Facilitator's Guide, read in full and freely available, names the outputs as a predictability score, tacit
  understanding, and improvement **backlog items** - no document anywhere. The two vendor candidates are a
  **4-column board** (which ADR 0030 already refused for `wireframe`) and a template scoped to a single-team
  release. **The structural finding is worth more than the refusal:** *cadence retrospectives feed a
  backlog; terminal retrospectives produce a document* - the Scrum Guide describes the Sprint
  Retrospective's output exactly as SAFe describes I&A's. One research pass, two opposite verdicts, and the
  difference is principled: the discriminator is whether the work is **over**. Evidence:
  [`pi-release-retrospective-admission-evidence.md`](docs/internal/pi-release-retrospective-admission-evidence.md).
- **`sprint-retrospective-notes` gains the pairing it had silently declined.** It shipped with
  `pairs_with: []` while pm-skills' `iterate-retrospective` names "the end of a sprint, project, or
  milestone" in its own description. Pairing the new bundle while leaving the sibling bare would have made
  the family internally inconsistent. `incident-postmortem` stays unpaired: that skill is about cadence
  retrospectives and says nothing about event-triggered failure learning.

### Added

- **The `spike-report` bundle: the library's 28th, and the fourth `decision-docs` member.** Single-size
  `[lean]`, six sections, `methodology: agile` - the family's first non-generic member, which its contract
  explicitly permits. The fourth role is **investigates**: an RFC proposes a decision, an ADR records one,
  an SDD describes the design, and a spike report investigates the question preceding all three.
  **It carries an obligation no other bundle does** - teach the dispute, do not resolve it - because its
  own canon argues against writing it at all.
  **The four-lens review found two fabricated quotations in the first draft**, both plausible, both citing
  a real source that does not contain them, one with an invented publication date attached. Both deleted
  rather than re-sourced, per the fix rule. Four further claims were corrected for overstating the log,
  including a corpus count given as "roughly fourteen" against a logged 11. Recorded in the bundle's own
  history rather than quietly fixed.
  Two departures from the spec, both forced by research: **Time Box is folded into Scope** (a dedicated
  time-box heading belongs to pre-spike planning artifacts, not to the report of a completed spike), and
  **What This Does Not Settle survives** on the blinded gap dimension's finding that an explicit non-scope
  statement is the most consistent element real filled reports supply and no blank template asks for.
- **[ADR 0048](docs/internal/decisions/0048-one-named-source-clears-the-admission-test.md): one named
  source clears ADR 0030's admission test, and `spike-report` is admitted on that reading.** The first
  candidate to land between a clean pass and a clean failure. **Exactly one** qualifying source (Microsoft's
  Code with Engineering Playbook, which says the deliverable "should be a document" and ships a template)
  against **the term's own inventors**, whose c2 account describes the output as throwaway **code**.
  The real question was never about spikes: does ADR 0030 require one source or a preponderance? **The text
  says "a named source", singular** - and answering that silently by building the bundle would have set the
  precedent without anyone noticing it had been set. **It does not reopen `prototype-brief`**, which failed
  with **zero**; one and zero are different numbers and that is the whole distinction. An admission argued
  on preponderance-of-practice *would* have reopened it. Raising the bar to two sources is a legitimate
  alternative, rejected on timing rather than merit: changing a rule inside the record that applies it makes
  the change indistinguishable from the outcome it produces. **The obligation it creates:** the bundle must
  **teach the dispute, not resolve it** - a bundle presenting the written artifact as settled practice would
  be making a claim this evidence does not support.

## [0.7.0] - 2026-09-12

### Added

- **A tracked site plan and the decision that adopts it: [ADR 0046](docs/internal/decisions/0046-the-site-is-astro-starlight-under-pattern-s.md).**
  `docs/internal/site-plan.md` replaces an untracked 2026-07-17 proposal that contradicted itself (a
  same-day banner reversed its section 3 and the body was never updated) and that **cites the family site
  standard zero times** while conflicting with it on the framework, the content mount and the deploy shape.
  The site is Astro plus Starlight under Pattern S, generated into gitignored pages by a dependency-free
  Node `.mjs` generator, deployed through the Pages artifact flow with composable steps.
  **Nothing is built.** Three things the revision establishes that no earlier version had: this Python-only
  repository would take on **npm, a lockfile and a permanent second dependency surface**; the shared
  `astro-docs-preset` the standard assumes **does not exist**, so the config is hand-rolled and migrated
  later; and the conformance checklist is **explicitly provisional**, because Section 14 has not landed in
  the Standard this repo pins (`v1.10.0` carries sections 1 through 12). The proposal's "1 to 2 days" is
  withdrawn rather than adjusted, against a measured donor of 1,496 lines.
- **[ADR 0047](docs/internal/decisions/0047-the-usage-precondition-leaves-the-language-too.md): the usage
  precondition leaves the language too, and the honesty gate stays.** ADR 0043 removed the usage permission
  gate on 2026-09-03 and the prose never followed, so `roadmap.md` and `STATE.md` went on calling M3 "the
  binding constraint" - and on 2026-09-11 a **new** sequencing rule gating the site on WP-31 was written
  into `site-plan.md` by an agent that had read ADR 0043. **A rule that regrows in a new document was never
  repealed, only moved.** That language is gone; nothing in this repository waits on a usage signal.
  **What deliberately did not move:** the honesty gate. All 27 bundles stay `beta`, no bundle is called
  proven on a green gate, and zero real fills is still published as zero. Also records two maintainer
  evaluations: `docs/releases/v0.6.0.md` does **not** count as the first real usage cycle, because it is
  stamped `filled_by: agent:claude-opus-5` and every participant in that loop is inside the house; and
  distribution submissions wait on judgment rather than on any gate.
- **The `spike-report` research ran, and its admission verdict is "barely, and it is the maintainer's call".**
  [`docs/internal/spike-report-admission-evidence.md`](docs/internal/spike-report-admission-evidence.md):
  **72 unique sources, 61 fetched-and-verified**, six dimensions. **Exactly one named source publishes a
  spike report as a written document** - Microsoft's Code with Engineering Playbook, which says the
  deliverable "should be a document" and ships a fill-in template, both verified against the raw markdown in
  the GitHub repository. **The term's own inventors publish the opposite**: Ward Cunningham's c2 account,
  crediting Kent Beck, describes the output as throwaway **code**, and Mike Cohn describes an activity.
  SAFe's readable text never says "document" or "report", and the widely repeated "documented finding"
  phrasing traces to training-vendor content marketing. **This is not the `prototype-brief` shape** - that
  failed with zero qualifying sources; this has one, standing against the canon. **No bundle was drafted**,
  because "whether a type is in scope at all" is a maintainer decision.
  **The blinded gap dimension earned its place.** It found that an explicit, named non-scope section is the
  single most consistent element real filled spike reports supply and a naive four-part shape omits - under
  four different headings across four unrelated projects - while the structure dimension found that **not
  one blank template asks for it**. Every template omits it; the good filled reports include it anyway. That
  independently defends the one section the spec was least sure about, written before the research ran and
  blinded from it. The same research **weakens** the spec's `Time Box` section, which belongs to pre-spike
  planning artifacts rather than to the report of a completed spike.
- **Three more Tier-2 specs: the retrospective pair and the test summary report.**
  `project-milestone-retrospective` and `pi-release-retrospective` are named **by exact catalog id** in the
  `process-docs` contract as likely future members, so there is no family question; they are specced as
  **one build job**, because they share almost their whole research base and two fan-outs would pay for the
  same pages twice. `test-summary-report` carries the strongest inbound demand in the catalog and it is
  self-inflicted: **four places in the shipped `test-plan` bundle send a reader to a test report this
  library does not have**, with no `future:` tag recording the promise, which is why no gate ever flagged
  it. Its admission rests on ISO/IEC/IEEE 29119-3, which defines a "Test Completion Report" - one of the
  type's catalog aliases verbatim - and **which nobody here has read, because it is paywalled**, as the
  `test-plan` research log already established. That constraint is written into the spec rather than
  discovered mid-build. Two things are flagged as maintainer calls rather than assumed: whether `qa-docs`
  admits a fourth member (ADR 0026 has no fourth-member clause, unlike ADR 0022), and whether all three
  `process-docs` retrospectives should pair with `iterate-retrospective` when the built sprint bundle
  currently pairs with nothing.
- **Two types recorded as un-speccable, so the gap is visible.** `launch-coordination-checklist` is promised
  by a `future:launch-checklist` tag but straddles two families, and a family assignment is not a
  spec-writer's call. `solution-brief` is promised **twice** and **has no catalog entry at all**, so it has
  not passed ADR 0030's admission test and cannot be built.
- **A Tier-2 spec sheet, and the first entry in it: `spike-report`.** `docs/internal/tier2-specs.md`
  exists because the build runbook has a hole: it names "the type's spec in `buildout-specs.md`" as
  required reading, and that file is the **Tier-1 floor** sheet by its own heading, so the first Tier-2
  build had no spec and would have been the open-ended design task a spec sheet exists to prevent. The
  entry settles the per-type judgment (`decision-docs`, `phase: develop`, single-size `[lean]`,
  `methodology: agile` - the family's first non-generic member, which its contract explicitly anticipated)
  and records what is **not** settled: ADR 0030's admission test, which only the research pass can close,
  with `prototype-brief`'s failure as the standing precedent that a catalog entry is necessary and not
  sufficient. **A spec is not a decision to build**; build order is the maintainer's under ADR 0041.
- **`develop-spike-summary` added to `tools/known-skills.txt`**, verified present in pm-skills on
  2026-09-11 per that file's own update procedure.
- **WP-32 (demand capture) is built: the pull queue has labels, issue forms, and a rules page.** Five of the
  six deliverables in `pull-queue-spec.md`. The three labels (`new-type`, `usage`, `correction`) now exist
  on the remote, where the repository previously carried only GitHub's nine defaults, so the labels the
  intake templates had been declaring since 2026-08-07 could not be applied and nothing could be filtered.
  The three `.md` templates become **issue forms** with every word of their prose preserved in `markdown`
  blocks and the five fields the demand rule consumes as discrete inputs; `document_written_today` is
  required, because a request from someone who writes no such document is a preference and a request from
  someone who writes one badly is a pull. [`docs/reference/pull-queue.md`](docs/reference/pull-queue.md)
  states the rule and the four catalog states and links three live filtered views, reachable from
  `README.md`, `CONTRIBUTING.md` and `choosing-a-template.md`. **All three views are empty, and the page
  publishes that rather than omitting it.**
  **D6 could not be built as written, which is a finding rather than a gap:** it asked for `adr` to be
  seeded as `state: queued`, and by the time the `state` field shipped, `gen-atlas.py` derives state from
  disk and hard-errors on an override contradicting a built bundle - so `queued` on a built type would have
  been a false value in a generated file, the exact defect the field was added to remove. The self-pull
  example lives on the queue page instead. Mutation-checked per the spec's own acceptance criterion: moving
  a bundle directory aside makes `gen-atlas.py --check` exit non-zero, proving the value is derived.
- **`README.md` said the project was at `v0.5.0`.** `v0.6.0` shipped 2026-09-06.
- **The `interview` / `batch` / `manual` fill-method vocabulary is defined, five weeks after it started
  being enforced.** `tools/strip-template.py` has gated `--fill-method` against those three values since
  it shipped, and the only description of them anywhere in the repository was the word "how". A value a
  gate enforces and no document defines is one every caller guesses at, and two agents filling the same
  way stamp different words. Defined in the tool's own docstring beside the list it enforces, and
  summarised in `plt-fill-template`. The test is **where the content came from**, not who ran the command.

### Fixed

- **The MCP server's install advice installed a version the server cannot run, and the CI gate that
  should have caught it had never once checked.** The SDK released v2 on 2026-07-28, renaming `FastMCP`
  to `MCPServer`; `pip install mcp` has resolved to that ever since. The advice in `tools/mcp_server.py`
  (both the raised `ImportError` and the `--selftest` output) and in `docs/how-to/installing.md` is now
  `pip install "mcp<2"`, and the pin is documented as a hold until the server is ported to `MCPServer`,
  not as permanent advice. **Anyone who installed the MCP server during `v0.6.0` and found it would not
  start should run `python3 -m pip install "mcp<2"`; that is the entire fix.**
- **`.github/workflows/ci.yml` pinned to `mcp<2`, and `tools/test-mcp-server.py` gained `--require-sdk`.**
  CI installed `mcp` unpinned, so from the day WP-51 shipped it received a 2.x the server cannot import;
  the suite's one SDK-dependent assertion skipped, printed `OK 43 assertion(s) passed` and exited 0.
  `--require-sdk` makes that skip a non-zero exit, so the next SDK rename fails the build instead of
  shrinking the suite. Verified by running the suite against `mcp 2.2.0` and confirming it now fails.
  Recorded as **DF-7** in `STATE.md`.
- **Four documentation claims that had aged into being false.** `STATE.md`'s catalog-state counts read
  26/177/61 against a real 27/176/58, and the 61 was never accurate at any point; all four numbers are
  now facts `check-counts.py` recomputes from `atlas/catalog-data.json`, so the next drift fails CI.
  `docs/internal/plan-inventory.md` row 7 called the site track hard-gated on VL-1, which row 141 of the
  same file recorded as closed on 2026-08-14. `docs/internal/roadmap.md` said the MCP server was gated by
  a CI self-test, and said `catalog-data.json` carries no `state` field when all 205 types have carried
  one since 2026-08-22.
- **The `structuredContent` diagnosis in `ag2-mcp-spec.md` section 5 was wrong, and the correction is
  worth more than the original note.** It said the tools "carry no return annotation for FastMCP to build
  an output schema from", implying an annotation would fix it. Measured against `mcp 1.30.0`: `-> dict`
  produces **no** schema and **no** `structuredContent`, so the stated fix does nothing; `TypedDict` and
  Pydantic models both work. **But every tool's error return is shaped differently from its success
  return, and the SDK validates returns against the schema**, so annotating them raises `ToolError` on
  every refusal path - turning a clean refusal into a thrown error, which is a regression in the one
  behaviour the test suite calls load-bearing. Closing the gap needs a decision on the server's error
  contract (a uniform `{ok, error?, data?}` envelope), which is a breaking change to a shipping wire
  format and **is not made here**.
- **`STATE.md`'s WP-25 row said `tools/strip-template.py` does not exist.** True when verified 2026-08-14,
  false from 2026-09-05 when WP-50 shipped it in #125. The roadmap recorded that and this row did not, so
  the two disagreed for five weeks.
- **`user-persona` no longer points readers at a `prototype-brief`.** ADR 0035 refused that type on
  2026-08-05 - the same day this bundle shipped, which is how three references survived - and its finding
  was that *no named source publishes such a brief as a written document*, so the guide's row is deleted
  rather than redirected. Prose only; no template changed and no version bumped.

## [0.6.0] - 2026-09-06

### Added

- **WP-51 (AG-2, the MCP server): `tools/mcp_server.py`, five tools, served to any agent that installs
  the plugin.** `search_templates` ranks the catalog by intent, `get_template` fetches any of the 58
  variants, `get_grading_pack` returns the guide sections a grader needs, and `validate_fill` and
  `stamp_and_strip` **call** the two existing Python tools rather than reimplementing them, so agreement
  with the CLI is true by construction. Declared through a plugin-root `.mcp.json`; 44 assertions in
  `tools/test-mcp-server.py` run as CI step 29, and all five injected defects were caught before it
  shipped.

  **The stack was the open decision and it is [ADR 0045](docs/internal/decisions/0045-the-mcp-server-is-python-and-lives-in-this-repository.md): Python here, not the sketched TypeScript npm package.**
  The recommended install route already clones this repository, so there is nothing to embed - and an
  embedded copy of `templates/**` would be a fifth artifact that can drift, which is the defect class the
  whole gate exists to catch. The cost is named rather than minimised: two sibling repositories now serve
  MCP differently.

  **Building it falsified three more claims, and one of them was ours.** The taxonomy axis is `phase`
  XOR `classification` - 17 bundles carry one, 10 the other, none both - so the sketch's `phase` filter
  would have returned plausible results while **10 of 27 bundles were unreachable**. Only four of ADR
  0003's six phase values are used by any built bundle, so a teachable error listing six sends an agent
  hunting for bundles that do not exist. And **the 500-token discovery budget was set by our own
  refreshed spec without measuring the field list that spec prescribes**: three candidates cost 1,194.
  `sizing_guidance` averages 632 characters, is prose you read *after* choosing a bundle, and moved to
  `get_template`; the measured worst case is now 685.

  **Not validated:** no agent outside this repository has used it, and no assertion scores its ranking.
  The suite says so in its own output.

- **`tools/run-gate.py`, which runs what CI runs and says plainly what it did not.** The way to check
  this repository before pushing was to loop over `tools/check-*.py` and `tools/test-*.py`. That is 21
  scripts. **CI runs 31 steps** (30 when this was written). The difference was invisible, and "all gates pass" meant "the 21 things
  I happened to iterate passed", which is a different claim.

  It cost a red build on the repo-wide em-dash check, which is an **inline heredoc in the workflow**
  rather than a script under `tools/`, so no glob over that directory could ever have found it. The
  number was available the whole time: `check-counts.py` reads the CI step count from `ci.yml` and
  reports it.

  **The step list is derived from `ci.yml` and never from a directory listing**, so a step added to CI
  is a step this runs, whatever language it is written in. It runs 26 of 31 locally including the G2
  conformance gate, whose three runner variables are supplied rather than stubbed so the step runs for
  real instead of running a different command than CI runs.

  **It refuses to claim completeness it does not have.** Every skip is printed with its reason, the
  summary counts ran and skipped separately, and there is no output line saying everything passed. The
  four steps it skips by default are the three GitHub actions that provision the runner and the pip
  install; `--install` and `--offline` move the boundary and the summary follows.

  Verified by injection: an em-dash added to a tracked file makes it exit 1 naming the failing step and
  quoting its output.


- **[`docs/internal/ag2-mcp-spec.md`](docs/internal/ag2-mcp-spec.md): WP-51's spec, refreshed against the
  tree, replacing a sketch whose acceptance criteria no implementation could meet.** The 2026-07-12 sketch
  was verified by execution rather than by reading, and **seven of its claims are false**. Every false
  budget is too small, and each was written before the library had the bundles it now has.

  **Building the server in this same release found two more, and one of this spec's own** - see the
  WP-51 entry above. The figures in this entry are the SKETCH's payload measured against the tree; the
  shipped server's are different, because its candidate field list is not the one the sketch prescribed.

  **The correction that matters is that the token budget governs discovery, not retrieval.** The sketch
  treats "under 1,200 tokens" as a property of every response. Measured, `search_templates` returns three
  candidates in **368** tokens and eight in 1,154, while a template alone is **998 to 3,348** and template
  plus guide is 1,543 to 6,612. A template *is* the payload, so the honest design is not a smaller cap but
  a **priced menu**: every discovery response already carries `approx_tokens`, so an agent knows the cost
  before it pays. The default `parts` therefore becomes `["template"]`, not template plus guide, which was
  the single largest source of the sketch's budget error.

  Also corrected: the candidate field names (`id` and `summary`, not `bundle_id` and `one_line_summary`),
  the phase count (**six** per [ADR 0003](docs/internal/decisions/0003-phase-vocabulary.md), not eight),
  the removal of `sha256` and `conformance` and `state` (nothing in the tree computes or carries them),
  and the addition of `format` to `get_template`, without which 11 variants are unaddressable under
  [ADR 0028](docs/internal/decisions/0028-adopt-a-format-axis.md).

  **Two of the five tools already exist**: `validate_fill` is `tools/validate-fill.py` and
  `stamp_and_strip` is `tools/strip-template.py`, both shipped in the previous release cycle. The server
  wraps them rather than reimplementing them. **One prerequisite does not exist**: `alias-index.json`,
  which the sketch names as an embed input, and which should be a fifth generator.

  The spec is **blocked on one maintainer decision, stated as such**: the stack. The sketch says mirror
  `pm-skills-mcp` as a separate TypeScript npm package; this repository has no `package.json` and no JS
  build. Nothing measurable settles it.

### Changed

- **The roadmap's M5 table now reflects what shipped.** WP-53 was still listed as pending work after it
  landed, and WP-50 and WP-51 carried no status at all.

### Fixed

- **`validate-fill.py` could never pass a document filled from `adr` or `release-notes`.** Both declare
  an H1 that is entirely a placeholder - `{{title}}` and `{{product}} {{version}}` - and the validator
  matched declared sections by slugging their titles. Filling the document replaces the very text the id
  was slugged from, so it reported a section missing that was plainly there, and reported the real H1 as
  extra. **Two of twenty-seven bundles produced documents that structurally could not validate.**

  **It was found by using the tool, not by testing it.** The suite's fixtures were built from `prd`,
  whose headings carry no placeholders, and its "regression over all 58 variants" only asserted that each
  variant *resolves to a section list* - a different and much weaker claim than that a document filled
  from it validates. The first real document ever put through the tool was this release's own note, and
  it failed immediately. A declared section whose title is a placeholder is now satisfied by a heading at
  the same level, and the suite builds and validates a document for **every one of the 58 variants**,
  which fails if the fix is reverted.

- **Both install-time descriptions were false, and neither could be reached by the check that exists for
  exactly this.** `.claude-plugin/plugin.json` claimed **28 CI steps** against 30, and `library.json`
  claimed **26 bundles** against 27 and said every bundle ships a full template when 26 of 27 do. These
  are the first prose most users ever read: one is what Claude Code shows at install, the other is what
  the registry reads.

  `check-counts.py` never saw them because it reads `<!-- counts:  -->` markers in tracked **markdown**,
  and JSON cannot carry an HTML comment. **This had happened before** - the `v0.4.0` section of this file
  records `plugin.json` claiming 26 bundles and 25 CI steps - so under decision procedure 9 the recurrence
  gets a check rather than a third fix. `check-counts.py` now scans both descriptions by pattern. It
  caught both defects on its first run.

- **The README's gate row said "five self-tests" when there were eight.** No marker governs that phrase,
  so it survived three step additions. It now says nine, names the other steps it had been eliding, and
  points at `run-gate.py`.

- **`acceptance-criteria` was telling every document filled from it the wrong template version, and
  nothing checked.** Its 0.1.1 bump on 2026-08-21 updated the meta and the history and left both variant
  files stamping `source_template_version: 0.1.0`. The disagreement is invisible from every angle a
  reviewer looks: the meta is right, the history is right, and only the file a user actually copies is
  wrong. `release-notes` is also at 0.1.1 and its variants say 0.1.1, so the convention was never in
  doubt, just unenforced.

  **Gate check H now enforces it.** It already owned `template_version` (it fails a bump with no history
  entry), so the invariant lands there rather than in a new check: every variant's stamped
  `source_template_version` must equal the meta's `template_version`. Verified by injection, not by a
  green run, since fixing the only failure and re-running proves nothing.

  This stopped being cosmetic when WP-50 landed. `strip-template.py` stamps provenance and
  `validate-fill.py` reads it, so a template that lies about its own version now propagates that lie into
  every document filled from it and into the validator's own report.

  Found by a five-way verification of the M5 specs against the tree, which was looking for something else.

- **`RELEASE-NOTES.md` was two releases behind, and its standing claim about quality was stale.** The
  per-version sections stopped at `v0.3.1` while `v0.4.0` and `v0.5.0` were both tagged with pages under
  `docs/releases/`, and `INDEX.md` points readers here as the curated read. Both entries are backfilled
  from their release pages.

  **The standing "What this library does not claim" section still said quality was measured once and
  returned VOID.** That section is not a dated record, and it is the same section whose staleness cost
  `v0.3.1` a release. It now states the four runs accurately: three VOID, and the 2026-09-03 run clearing
  all four validity gates over **two scenarios of one bundle out of twenty-seven**, with a probe gap of
  exactly 0.00 that is ambiguous between "the template does not help" and "the scenarios were too easy".
  The honest position is narrower than "measured" and better than "unmeasured".

- **`docs/internal/releasing.md` is retired, and three things it carried alone were folded in first.**
  Two release documents existed. `docs/internal/release-process.md` is the one six documents
  cross-reference; nothing in the tree linked to `releasing.md`, and it held three passages the canonical
  document did not: the CHANGELOG compare-link step, whose absence is why `v0.5.0` shipped a footer still
  pointing at `v0.4.0`; the post-release sweep for forward-looking prose, which is the discipline behind
  the stale `future:` labels this same release fixed; and **what a release does not prove**, four honesty
  bullets distinct from the procedural "what the process does not do" that sat beside them. All three now
  live in `release-process.md` (sections 3, 7, and a new section), and step 1 was corrected at the same
  time: it named four gate scripts where CI runs thirty, and now calls `run-gate.py`. **Deleting a
  document is only safe after reading what it alone said.**

### Added

- **WP-50, the mechanical half of the LP-1 fill flow: `strip-template.py` and `validate-fill.py`.** The
  interview half already shipped as guidance inside `plt-fill-template`; what never existed was anything
  that could finish a filled document or check one. Both are standalone, both work on a document that has
  left this repository, and both are wired into the skill as step 6.

  **`tools/strip-template.py`** removes every guidance comment, collapses the gaps they leave, and stamps
  `filled_by`, `fill_method` and `fill_date` after the `source_template` / `source_template_version` pair
  that all 58 variants already carry. **It exits 2 without writing a file if any `{{placeholder}}`
  remains**, because a document shipping with a placeholder looks complete and is not;
  `--allow-placeholders` covers the partial-save case, where the comments are the resume state.

  The subtle part is scan order. The guidance comments *themselves* name placeholders: every preamble says
  "Replace each `{{placeholder}}`" and GOOD examples quote placeholder-shaped text. A tool that scans the
  raw file refuses every document forever, correct ones included, so the scan runs on the stripped body and
  the self-test asserts that ordering rather than leaving it as a comment.

- **`tools/validate-fill.py`, which [ADR 0044](docs/internal/decisions/0044-the-section-schema-is-a-second-generated-artifact.md)
  made possible.** It answers four questions against `sections.json`: is every declared section still
  present, is anything unfilled, is the guidance gone, does the document record where it came from. It
  finds the template from the document's own `source_template`, `size` and `format`. The LP-1 spec wrote
  "section-schema completeness **when available**" because it was not available; it is now, so the check is
  not optional here. **Neither tool grades**, and both say so: a document can pass every check and be empty
  prose under every heading.

  `tools/test-strip-template.py` (29 assertions) and `tools/test-validate-fill.py` (21 assertions) run in
  CI. The load-bearing case in the first is the refusal; in the second it is the **slug contract**, since
  the validator looks sections up by the id `gen-sections.py` wrote and two functions in two files must
  agree forever. If they drift the validator reports sections missing that are present, or reports a
  document complete because it matched nothing and found nothing missing. The test runs the real tree
  through both, which is the only way that failure is visible. **All 58 variants resolve their schema
  entry and find every declared section.**

- **[ADR 0044](docs/internal/decisions/0044-the-section-schema-is-a-second-generated-artifact.md): the
  section schema is a second generated artifact beside the manifest, and its parser is the guidance
  grammar's first mechanical reader.** Records WP-53's three measured departures from the 22-line AG-1
  sketch, and that the LP-1 spec's own "normative contract" regex extracts **zero of 353 `WHAT` fields**
  and 357 `WEAK` where there are 353. LP-1's flow is "show WHAT plus the ASK questions verbatim", so that
  contract implemented as written yields an interview with no questions, while six of eight field types
  extract correctly and hide the defect from any spot check.

### Fixed

- **The procedure-6 sweep the last three bundle-count changes skipped, and a counts marker so the fourth
  one cannot.** `tools/check-counts.py` validates a marker numeral and says in its own output that it
  cannot read the prose beside it. Three PRs bumped `bundles` 26 to 27 and left the sentences: CI stayed
  green while nine documents said twenty-six.

  **The worst instance was `README.md`'s "Project status" and "At a glance" block, frozen at `v0.1.0`,
  23 bundles, 7 families and a Tier-1 floor of "22 of 25, 3 remain to build"** while the badge at the top
  of the same file said `v0.5.0` and the floor had been complete since 2026-08-07. **The one row in that
  table that was still right was the ADR count, which is the only row a marker guards** - the tooling's
  own thesis, demonstrated against itself: a generated count stays fresh and a retyped one goes stale. A
  `<!-- counts:  -->` marker now sits above that table, so the next drift fails CI instead of an audit.

  Corrected across `README.md` (status block, at-a-glance, bundle badge, gate row, three prose counts),
  `AGENTS.md`, `STATE.md`, `docs/tutorials/getting-started.md`, `docs/internal/plan-inventory.md`, and
  `skills/plt-fill-template/SKILL.md` (whose description propagates to the generated `INDEX.md`,
  regenerated rather than hand-edited).

  **Dated records were deliberately left alone.** "The twenty-six bundles *then* in the library" is
  correct, and so are the counts inside ADRs, per-release notes and eval results. `check-counts.py`
  already exempts release notes on exactly this reasoning: gating a dated record against today's tree
  forces a correct statement to become a false one.

- **`sections.json` is now documented where an agent will find it.** It was mentioned in three files, none
  of them agent-facing, while its sibling `manifest.json` appears in twenty. `AGENTS.md` gains it as the
  second machine artifact - the manifest answers which bundle, the section schema answers what is inside
  it - including the caveat that it lists placeholder names, not substitution sites. `STATE.md` and
  `docs/explanation/architecture.md` gain it too; the latter said "Both generators" where there are now
  three. It is deliberately **not** added to `docs/tutorials/`, `how-to/` or `reference/`: those describe
  what a user consumes, and no shipped tool reads it yet.

- **The ADR index table was silently broken.** A blank line at `docs/internal/decisions/README.md:77` sat
  between the 0038 and 0039 rows. GitHub-flavored markdown ends a table at a blank line, so records 0039
  through 0043 were rendering outside it as plain text. `check-adr-index.py` validates that every record
  is listed, not that the listing renders as one table, so it passed.

- **`.claude-plugin/plugin.json`'s install-time description** claimed 26 bundles and 25 CI steps (27 and
  28), promised every bundle ships a lean *and* a full template (`sprint-retrospective-notes` ships lean
  only), and still said efficacy "was measured on 2026-08-08 and the result was VOID". The last is now the
  framing [PR #120](https://github.com/product-on-purpose/product-lifecycle-templates/pull/120) already
  established in eleven other documents: four runs, three VOID, the fourth clearing every validity gate
  on two scenarios of one bundle, which is too narrow to carry a library-wide claim.

- **`CHANGELOG.md`'s compare-link footer** had no `[0.5.0]` entry and pointed `[Unreleased]` at `v0.4.0`,
  so the "unreleased" diff silently included everything in `v0.5.0`.

### Added

- **WP-53, the AG-1 section schema: `sections.json`, generated from the templates themselves.** For every
  bundle, every format, the ordered sections with heading level, the sizes carrying each, the guidance
  fields its comment declares, whether the shipped body holds a table, and its placeholders, plus the
  frontmatter fill sites that precede them. 27 bundles, **241 sections and 181 frontmatter sites**.
  Frontmatter is included because LP-1 collects it before interviewing anything, so a completeness check
  reading sections alone would pass a document whose `author` and `status` are still `{{placeholder}}`;
  it is keyed per size because 13 bundles carry more frontmatter in `full` than in `lean`. Built by [`tools/gen-sections.py`](tools/gen-sections.py) with a `--check` drift mode in
  CI, the same discipline as `gen-manifest.py`. Consumers are LP-1's completeness check, LP-2's structure
  layer, and an AG-2 `validate_fill`.

  **It is also the grammar check.** Nothing else in this repository reads the Approach A guidance comments
  mechanically: checks A through K prove files exist, nest, cite and validate, and none of them opens a
  comment and asks whether it parses. So a malformed comment now fails a build that would previously have
  passed, and the generator raises rather than skipping the section, because a section missing from the
  schema makes a downstream completeness check pass for the wrong reason.

  **The grammar was measured, not taken from the methodology.** All 58 variant files carry exactly 353
  guidance comments, and the schema accounts for every one: 4 at H1, 342 at H2, 7 at H3. Three findings
  changed the design. A field label sits at **indent exactly 5**, not merely "a label followed by two
  spaces": three lines in `okrs` are table rows inside a ROW HINT whose first cell is literally `WEAK` plus
  two spaces, and the loose rule reads them as a second WEAK field, giving 356 where the tree has 353.
  Sections are **not only H2**: `release-notes` and `adr` attach guidance to the H1, `adr` and `sdd` to H3s.
  And the 58 preambles are excluded by structure rather than heuristic, since a guidance comment opens
  `<!-- LABEL` and a preamble opens with a newline.

  **Three departures from the 2026-07-12 AG-1 sketch, each forced by the current tree.** The sketch's
  `in_lean`/`in_full` booleans cannot address four bundles that ship three or four variants under the
  format axis ([ADR 0028](docs/internal/decisions/0028-adopt-a-format-axis.md)) or the one that ships a
  single variant, and two section titles appear in more than one *format* with genuinely different guidance
  text, so keying by title alone would merge documents that share only a heading; sections are grouped per
  format and carry `in_sizes`. The sketch's single `has_table` is split into `has_table` and
  `has_row_hint`, because the two signals **disagree on 10 of 353 sections** and one boolean makes those
  ten silently wrong. And the schema ships beside `manifest.json` rather than embedded in it: embedding
  measured **4.6x**, taking the manifest from about 10,850 to about 49,750 approx-tokens, while the AG-2
  spec beside AG-1 requires default responses under 1,200.

  A six-way parallel audit of the grammar ran alongside the build and is the reason two design calls are
  recorded rather than assumed. On table detection **three auditors reported that the ROW HINT signal and
  a real pipe table never disagree and three found cases where they do**; they disagree on 10 of 353
  sections, so the schema records both. On continuation indent three reported "fixed at exactly 11 spaces,
  no exceptions" and two found 15-space cases; the parser is therefore indent-agnostic below the label
  column. A majority of independent readers was wrong on both, which is why neither is a boolean taken on
  faith.

  `tools/test-gen-sections.py` runs in CI with 40 assertions. The load-bearing ones are adversarial and
  drawn from measured shapes rather than imagined ones, and the test caught two real defects while being
  written: a cross-drive `relpath` crash and a conflict between two intended behaviours.

### Changed

- **Check I now fails a `future:` reference whose target the library has built, and nine stale labels
  were swept.** `related_templates` may name a bundle that exists or prefix `future:` for one that does
  not. Only the second half was ever checked: `future:X` passed forever, including after X shipped. Nine
  of the thirteen `future:` labels pointed at built bundles (`sprint-backlog`, `product-roadmap`,
  `kpi-dashboard`, `status-report`, `raid-log`, `definition-of-done`, `incident-postmortem`, `bug-report`,
  `test-case`), and `user-persona` carried `future:prototype-brief`, a type
  [ADR 0035](docs/internal/decisions/0035-prototype-brief-fails-the-admission-test.md) refused.

  **The check is the deliverable; the sweep is what it caught.** This is the third correction of the same
  defect. [ADR 0022](docs/internal/decisions/0022-adopt-decision-docs-family-contract.md) fixed
  `future:rfc` and `future:design-doc` and named the mechanism in its own text ("the `future:` prefix let
  [them] pass the gate silently"); 2026-07-30 fixed three more; neither built the check. Per
  [decision procedure 9](docs/internal/decision-procedures.md), a convention tested and failed becomes a
  check. `tools/test-check-i.py` runs in CI with 42 assertions, the load-bearing ones adversarial.

  **What this changes for the next build:** landing bundle X now breaks every `future:X` elsewhere, so a
  bundle PR must sweep the sibling metas that were waiting on it. Recorded as gotcha 1a in
  [`bundle-pipeline.md`](docs/internal/bundle-pipeline.md).

  Four `future:` references survive, all genuine: `future:spike-report`, `future:solution-brief` (twice),
  and `future:launch-checklist`.

- **[ADR 0043](docs/internal/decisions/0043-the-usage-gate-becomes-advisory.md): the usage gate becomes
  advisory, and the honesty gate does not move.** No usage signal gates any build. ADR 0041's forty-bundle
  falsifier is downgraded to a **soft reminder** that re-opens nothing, the roadmap's risk-table entry is
  reworded from an instruction into an observation, and **milestone M5 is no longer gated on an M3 usage
  signal**.

  **Building was already ungated by [0039](docs/internal/decisions/0039-maintainer-discretion-replaces-the-pull-gate.md)
  and [0041](docs/internal/decisions/0041-maintainer-preference-sets-the-build-order.md), and it did not
  feel ungated**, because each removed a gate and left a falsifier that re-imposed it at a threshold. A
  countdown running toward forty bundles is a gate wearing a reminder's clothes.

  **Half the decision is what does not move.** A bundle is still `beta` until a real usage cycle is
  recorded, is still never called "verified", "proven" or "complete" on a green gate, and zero real fills
  is still published as zero. **A library may grow without evidence. It may not claim without evidence.**

  **The prose that was being quoted was stricter than the criterion it introduced.** M3's acceptance
  criterion reads "whose author is not the library author, **or** whose content is a real work artifact";
  the summary above it says "zero fills by anyone but the library's author". The stricter summary is what
  had been quoted, including by this repository's own agent earlier the same day.

  Names its own cost: this removes the last structural pressure toward outreach.

### Added

- **[`docs/how-to/evaluating-a-template.md`](docs/how-to/evaluating-a-template.md), the method the gate
  never supplied.** A ten-minute checklist for turning one real use of a template into evidence: what
  counts as a real use, what to record before the experience fades, where it goes (`_history.md` for fills,
  the usage log for gradings), and a worked contrast between weak and strong feedback. **Optional by
  construction**, because a reminder with no method is guilt.

### Added

- **The first efficacy run that is not void**
  ([`2026-09-03_two-scenario.md`](evals/results/2026-09-03_two-scenario.md)). Two scenarios, `prd-001` and
  `prd-002`, 38 agents, 60 judge-artifact rows, 2,364,791 subagent tokens, 11 minutes. **All four validity
  gates pass** (hollow separation 3.00, discrimination 1.18, agreement 0.00, control sanity 3.08 and 3.00),
  and the cluster bootstrap is non-degenerate for the first time because it finally has two clusters to
  resample.

  **Rubric gap +1.18** (95% interval +1.10 to +1.26), **held-out gap +0.14** (+0.11 to +0.17), **probe gap
  exactly 0.00**. The probe result is the uncomfortable one and is published rather than buried: on these
  two scenarios a competent writer with no template answered a reader's questions as well as one with it.

  **What the protocol forbids, and this record obeys:** the held-out gap is **not a validity gate** and
  neither passes nor fails anything ([ADR 0038](docs/internal/decisions/0038-what-the-circularity-signature-obliges.md)),
  and its criteria are **selected on absence**, which biases the measurement toward null by construction. A
  small held-out gap is what the design predicts even for a template working correctly. The movement from
  the 2026-08-08 runs' **-0.03 spanning zero** to this run's **+0.14 excluding zero** is reported as a
  change in sign the interval supports, not as a pass.

  **Two intervals are zero-width and are labelled an artifact, not precision:** with two clusters a
  bootstrap draws from two values, and both scenarios returned identical overall and probe scores.

### Changed

- **Eleven documents claimed the efficacy evidence was "VOID twice" or absent.** Each now states the fourth
  run and its narrow scope, without swinging the library from "no evidence" to "measured": `AGENTS.md`,
  `docs/explanation/what-the-gate-proves.md`, `docs/tutorials/getting-started.md`,
  `docs/internal/distribution-plan.md`, `evals/usage-log/README.md`, both `SKILL.md` files, and
  `plt-grade-doc`'s grading procedure. **Two scenarios of one bundle is still not a library-wide claim**,
  and every updated sentence says so.

## [0.5.0] - 2026-09-03

### Added

- **The `epic` bundle, the library's twenty-seventh and the first built under the maintainer-preference
  build order.** Eight files in `templates/epic/`, admitted to delivery-docs by
  [ADR 0042](docs/internal/decisions/0042-epic-joins-delivery-docs.md). Two variants: lean (Title and
  Narrative Summary, Goal and Context, Scope, Child Stories, Acceptance Criteria) and full, which adds
  Out of Scope, Dependencies, and Link Upward.

  **The research is the part worth reading, because it argues against the easy version of this document.**
  Thirty sources, twenty-nine fetched and verified. The 2020 Scrum Guide contains **zero occurrences of
  "epic"**, confirmed by literal string search over the raw fetched HTML; XP substitutes a time-box
  splitting rule, the Kanban Method has no product-sized work unit at all, and LeSS Huge partitions one
  flat backlog into Requirement Areas. **Only SAFe formalizes the epic**, and heavily. Meanwhile the
  founding definition is one sentence in Cohn (2004) describing a *single oversized story destined to be
  split*, and Cohn himself names the modern container usage as a departure he did not author.

  **In its native habitat an epic is a tracker record, not a document**, and the bundle says so rather
  than pretending otherwise: every tracker surveyed ships it as typed fields on a work-item panel. The
  two named sources that publish it as prose are ProductPlan and SAFe's Lean Business Case, and the
  latter is where the bundle draws its sharpest boundary: **a cost estimate, a value-return figure, or a
  go/no-go recommendation belongs to `business-case`, not here.**

  The guide ships a scored 0/1/2 rubric of eight rows with a variant scope table, which takes the
  library to **16 scored-table and 11 checklist guides across 27**.

- **[ADR 0042](docs/internal/decisions/0042-epic-joins-delivery-docs.md): `epic` joins the delivery-docs
  family, and the first Tier-2 build finds a gate that two records did not remove.** The maintainer set the
  build order under ADR 0041 and chose `epic`. The build stopped before phase 0.

  **[ADR 0039](docs/internal/decisions/0039-maintainer-discretion-replaces-the-pull-gate.md) removed the
  gate on *whether* a Tier-2 type may be built, and ADR 0041 removed the rule that ordered it. Neither
  touched family membership**, which a family contract enumerates and which the contract says may only
  change by decision record. The `build-bundle` precondition that actually failed was "the type is on the
  build backlog", and no Tier-2 backlog existed:
  [`buildout-specs.md`](docs/internal/buildout-specs.md) covers the Tier-1 floor, which is complete, and
  nothing succeeded it.

  Amends [`contracts/delivery-docs.md`](docs/internal/contracts/delivery-docs.md) to **0.1.3**, placing
  `epic` in the section 1 chain sentence between the artifact that opens the chain and the stories that
  decompose it. The chain claim is **tested against research already fetched and verified in this
  repository** rather than newly asserted, per decision procedure 11, so the amendment needed no research
  pass of its own. The build is recorded in the `queued` block of
  [`atlas/state-overrides.json`](atlas/state-overrides.json), which shipped empty on 2026-08-22 and had
  never been used, rather than in a second backlog document.

  **The record names a cost it does not remove:** eight other families will each hit this same gate on
  their first Tier-2 admission, and it refuses to generalise the membership rule from one instance,
  because generalising from one instance is how the demand rule ADR 0041 replaced came to be written.

- **[ADR 0041](docs/internal/decisions/0041-maintainer-preference-sets-the-build-order.md): the
  maintainer's own preference and need set the build order, and external demand is an input rather than a
  rank.** Closes deliverable **D5** of [`pull-queue-spec.md`](docs/internal/pull-queue-spec.md), which had
  been the one thing sequencing the rest of WP-32 behind a maintainer decision.

  **The rewrite of section 4 on 2026-08-21 is what exposed the reason.** Turning the rules from permission
  wording into priority wording made visible that **both ordering rules metered a currency the library has
  none of**: rule 1 raised a type's rank on a named request, and the intake has received **zero issues**
  since it shipped 2026-08-07. Rule 2 valued the maintainer's own need at **one pull**, which is one unit
  of a currency whose total supply is one unit. **Ranking by an always-zero input is not ranking**; it
  presents one person's judgment as though a queue produced it.

  [ADR 0039](docs/internal/decisions/0039-maintainer-discretion-replaces-the-pull-gate.md) named this shape
  one level up: *"A gate that cannot open is not managing risk. It is preventing work."* This is the same
  shape applied to order rather than permission.

  **The record names its own cost rather than arguing it away.** It removes the last structural brake
  against building content nobody uses, which the roadmap's risk table warns about by name: *"fix outreach,
  do not soothe a stalled wedge by building more content."* ADR 0039's falsifier is restated and tightened
  rather than inherited quietly: **re-open at roughly forty bundles with still-zero external fills.**

  **Tier 3 is not reopened**, and the record names a tension it creates and does not settle: decision D4
  closed Tier 3 on the currency burden and says it "re-opens on a pull from a real regulated team", which
  is **a condition written in a currency this record no longer ranks in**.

- **Every catalog type now carries a generated `state`, so 179 unbuilt types stop reading as
  undifferentiated gaps.** This is `pull-queue-spec.md` deliverable **D4**, and
  [`pull-queue-spec.md`](docs/internal/pull-queue-spec.md) section 2 is why it matters, in its own words:
  *"Today the catalog's 205 types are undifferentiated to an outside reader: 26 are built and 179 look like
  gaps. Most are decisions."*

  **Distribution: 26 `built`, 177 `candidate`, 2 `out-of-scope`, across all 205 types.**

  **`state` is derived, not hand-written**, for the same reason `built` is: a fact kept honest only by
  memory drifts, and this one is public. `built` comes from the bundles on disk. `out-of-scope` and
  `queued` are decisions, so they live in the new
  [`atlas/state-overrides.json`](atlas/state-overrides.json) where **every entry carries a reason naming an
  ADR**. `candidate` is the default. **`prototype-brief` needs no entry**: ADR 0035 rejected it as a
  *proposed* type, so it was never added to the catalog and has no row to label.

  **Three guards, each mutation-tested rather than assumed.** Hiding a bundle directory makes
  `gen-atlas.py --check` **exit 1** and flips that type's `state` from `built` to `candidate`, which is
  section 5's acceptance criterion and the proof the value is derived. An override naming a type that has a
  bundle fails as a contradiction. An override naming an id the catalog does not have fails by name.

  The atlas renders a chip and a legend entry for the states that carry a decision. **`candidate`
  deliberately gets no chip**: it is the default, and 177 of them would be noise on a map whose job is to
  show what has been decided.

### Changed

- **`pull-gated` is now `candidate` throughout**, because the name asserted a demand gate ADR 0039 had
  already removed and ADR 0041 finished removing. The four states are `built`, `queued`, `candidate`,
  `out-of-scope`.


- **[`acceptance-criteria`](templates/acceptance-criteria/)'s checklist rubric is now a scored 0/1/2 table,
  which is the experiment [`guide-rubric-spec.md`](docs/internal/guide-rubric-spec.md) section 4 item 2 asks
  for and not an answer to it.** That item names this bundle as the candidate, "being the most-used", and
  instructs that one guide is converted and read before the rest follow. **Whether `prd`, `release-notes`
  and `user-stories` follow is still open and still stops for the maintainer.**

  Eight checklist items become **seven scored rows**. The housekeeping item ("all guidance comments
  deleted") was dropped rather than lost: **none of the fourteen already-scored guides carries such a row**,
  and both templates already say it in their own HOW TO FILL block. Thresholds are **10 of 14** for full and
  **9 of 12** for lean, stated in a scope table. `template_version` 0.1.0 to 0.1.1.

  **Two things found by converting, both reported rather than fixed.** Named anti-pattern 6, "criteria as
  afterthought", **has no rubric row and had none as a checklist item either**: a document written after the
  code can satisfy all seven criteria, so neither form can detect the failure that defeats the document's
  purpose. And **seven rows is one below the smallest scored sibling**, which run eight to twelve. Adding a
  criterion changes what the library asks of a document, so both are raised for the maintainer.

  **The scope of that spec item is wider than it states.** It names four guides against a 16-guide tree from
  2026-07-27; the tree now holds 26 and **eleven** carry a checklist, so eight were never in anyone's scope.

  **[`plt-grade-doc`](skills/plt-grade-doc/) needed no change**, which is the design working: it detects
  rubric form from the guide at run time rather than from a list, so this bundle silently stopped needing
  the grader-supplied scale and its report cards stopped carrying that caveat.

- **The gate caught two defects in this change that a human reviewer would have passed.**
  [`check-rubric-scope.py`](tools/check-rubric-scope.py) **failed** the first version, which scoped the
  lean variant in a sentence: it requires a **scope table** as soon as any row carries a variant marker and
  the bundle ships more than one variant. It also caught the first lean threshold of 8 of 12, which is 67
  percent, against the house convention `status-report` states that **both thresholds sit above
  two-thirds**. **The prose version read as complete.**


## [0.4.0] - 2026-08-21

### Added

- **[The first eval that could run](evals/results/2026-08-21_first-runnable.md), and the reason it could
  not before was one line in `.gitattributes`.** 20 agents, 0 errors, 4 arms, 36 judge rows, 11 minutes,
  one scenario (`prd-001`). **No verdict, and that is the correct outcome**: this measured the instrument
  and the price, not the templates.

  **The first cost figure this repository has ever had.** 1,229,196 subagent tokens, and **`budget.spent()`
  executed at runtime for the first time**, returning 411,179. That global has been recorded as "unproven
  at runtime" for three sessions. Both numbers carry the limits the harness prints beside them: turn-level
  and output-only, so an upper bound on roughly half the cost.

  **The hollow arm worked, which is the instrument's most important property.** A document with the right
  shape and no content scored **1.05** against the treatment's **4.53**, blind. A rubric a fluent empty
  document could pass would be worthless.

  **The circularity signature reproduced** on a harness that had never executed: **+1.14** on criteria
  drawn from the templates' own guide, **-0.08** on criteria drawn from neither. The 2026-08-08 re-run
  found +0.85 and -0.03. **Same shape, same sign.** The held-out gap is smaller than the -0.17 control
  replication delta, so it is inside judging noise: **VOID rather than negative**, for the third time.

  **One result points the wrong way and is recorded because it does:** the control arm answered 5.0 of 5
  retrieval probes and the treatment answered 4.5.

### Fixed

- **[`analyze.mjs`](evals/harness/analyze.mjs) told the reader a zero-width interval was a wide one.** Its
  closing line was hardcoded to "With N clusters the interval is wide, and that width is the run precision
  rather than a defect." On a single-scenario run it printed **"With 1 clusters the interval is wide"**
  directly beneath a table reading **`+1.14 to +1.14`**.

  The sentence encodes a true intuition, that fewer clusters means a wider interval, and **it inverts at
  n=1**: with one cluster every resample draws the same scenario, so `lower === upper === point` and the
  bootstrap is **degenerate rather than wide**. Under two clusters the script now refuses the reading
  explicitly and says no gap may be published from the run.

  **This defect could only surface on a single-scenario run, which is exactly what a first cautious
  execution looks like.** The six-scenario path was re-run against the 2026-08-08 raw rows to confirm the
  normal branch and its historical numbers are unchanged.

- **The first decision triage ran, 2026-08-21, and it found that this library's decision SLA has a
  loophole it had already documented once without noticing the documentation was general.** This is the
  monthly half of **VL-3 (maintenance cadence)**, started ahead of its M6 schedule. Recorded in
  [`STATE.md`](STATE.md) above the open-decisions table. **Running it does not resolve VL-3**: the cadence
  ADR is still WP-61 and still stops for the maintainer.

  **The SLA binds "any open decision whose stated resolution cost is under two hours".** VL-1 (business
  model) sat **43 days** against it, and the entry recording its resolution already says why: it carried
  no stated resolution cost, **so it never triggered**. That was written as a fact about VL-1. **It is a
  fact about the rule.** Two open questions are sheltering under it now, both with no stated cost:
  `guide-rubric-spec.md` section 4 item 2 (25 days) and `pull-queue-spec.md` section 4's anonymous-pull
  question (7 days). **An estimate is the trigger, so omitting the estimate is the exemption.**

  Not fixed, because amending the SLA is a change to how the library governs itself. The minimal repair is
  recorded for the maintainer: **treat an unstated cost as under two hours until someone says otherwise**,
  so silence costs attention rather than buying time.

  **One scope gap found by the same sweep.** `guide-rubric-spec.md` names **four** checklist guides needing
  a conversion decision. **The tree has twelve.** That spec's scope was set against a 16-guide tree on
  2026-07-27 and the tree now holds 26, so eight of the twelve were never in anyone's scope. The population
  grew out from under the spec rather than the spec drifting.

- **[`skills/plt-grade-doc/`](skills/plt-grade-doc/), the library's second skill and roadmap WP-30.** It
  takes a product document that already exists and grades it against that document type's own researched
  rubric, returning an itemized report card that quotes the document's own text as evidence.
  **[`plt-fill-template`](skills/plt-fill-template/) runs template to document; this runs document to
  rubric.** Its build spec had been complete and idle since 2026-07-10, and it is **the only item in the
  roadmap that delivers something to a person who has not adopted the library**.

  **It is built and not validated, and the two words are doing different work.** The skill ships, the
  gates pass, and one real document has been graded end to end. **Most of the build spec's acceptance
  criteria have not been run**: the type-detection target across a mixed set of ten documents, the
  wall-clock target, the Slack and GitHub rendering check, and the EV-3 write all need documents this
  repository does not have. They are listed as not-run rather than quietly dropped.

  **Two deviations from the build spec, both stated inside the skill rather than only in this file.**
  The spec calls the skill `grade-doc`; it ships as `plt-grade-doc` because
  [ADR 0036](docs/internal/decisions/0036-library-prefix-and-skill-under-skills.md) post-dates the spec
  and takes the `plt-` prefix. More substantially, **the spec assumed every guide carries a 0/1/2 scored
  rubric and twelve of the twenty-six do not**: they carry a checklist with no scale and no threshold,
  and [`guide-rubric-spec.md`](docs/internal/guide-rubric-spec.md) section 4 item 2 deliberately refuses
  to convert them mechanically. The skill supplies its own 0/1/2 scale for those bundles, **states in
  every report card's frontmatter that the scale is the grader's and not the guide's**, and routes the
  question back to that spec. That is [decision procedure 5](docs/internal/decision-procedures.md)
  applied rather than an unwritten rule applied silently, and each such report card is a data point the
  open decision needs.

  **The first run found a defect nothing in CI looks for.** Grading
  [ADR 0039](docs/internal/decisions/0039-maintainer-discretion-replaces-the-pull-gate.md) against the
  `adr` rubric scored it **C** and surfaced that
  [ADR 0021](docs/internal/decisions/0021-complete-the-tier-1-floor.md), the record 0039 amends, **had
  never been updated to point at it**, so a reader landing on 0021 got the superseded rule with no
  forward pointer. `check-adr-index.py` checks that every record has an index row; nothing checks that a
  record links the ones that changed it. **The pointer is added here**, and the grading is kept unedited
  in [`worked-example.md`](skills/plt-grade-doc/references/worked-example.md) so the run that found it
  stays legible. **The document graded was deliberately not one of this library's own worked examples**,
  which would have been circular.

- **[`evals/usage-log/`](evals/usage-log/), empty and honestly so.** Where the EV-3 feedback record from
  a real grading lands: type, date, variant, scores and five answers, **never the document**, and never
  without recorded consent. It is separate from [`evals/results/`](evals/results/) on purpose, and a
  usefulness average from it is not an efficacy number. **The first file in it is the roadmap's M3 exit
  criterion**, and `STATE.md` keeps saying zero real fills until one appears.


- **[`docs/internal/distribution-plan.md`](docs/internal/distribution-plan.md)**, the executable plan for
  roadmap **WP-33** (wedge outreach), built from research that fetched and read every venue rather than
  recalling it. **Its central finding contradicts the brief it was written against.** The largest and
  best-fitting venue, `hesreallyhim/awesome-claude-code` (52,325 stars), states in its own `CONTRIBUTING.md`
  that the submit-then-get-users sequencing is backwards: *"If 'getting on the list' is any part of a
  promotional strategy for your project, you should be prepared to have a backup plan."* The plan is
  sequenced to respect that rather than ignore it.

  **The two ecosystems are not alike.** Product management has almost no live surface: four
  "awesome-product-management" lists were last pushed between 2019 and 2023, the one live general PM list
  forbids self-promotion, no maintained `awesome-adr` exists, and no PM community or newsletter was found
  with a public non-gated submission path. The Claude and agent-skills ecosystem is young and mostly
  ungated, and where a maturity bar exists it is framed as *age-plus-activity or stars*, never stars alone.
  **That distinction is what makes this library eligible today at one star**: it clears
  `awesome-claude-code`'s written bar (14 days plus continued commits) outright.

  Records what must **not** be submitted and why, including one venue whose stated criteria this library
  fails today by its own honest caveat (`VoltAgent/awesome-agent-skills` requires "real community usage"),
  and one that shows integrity red flags. Also records the tension the README's `real fills: 0 (honest)`
  badge creates: it will cost acceptances, removing it would abandon the thing that makes the library worth
  finding, and the recommendation is to keep it and lose the acceptances **on purpose**.

  **Every act of submission stops for the maintainer.** Each one opens an issue or a pull request on someone
  else's repository under this project's name, and is not cleanly reversible.

- **[`.claude/agents/blind-probe-author.md`](.claude/agents/blind-probe-author.md)**, a scoped subagent that
  satisfies the eval protocol's section 6 blinding rule **by construction rather than by instruction**. It
  is given **no filesystem tools at all**, no `Read`, `Grep`, `Glob` or `Bash`, so it cannot open
  `templates/`, `evals/rubrics/` or `manifest.json` because it has nothing to open them with. An agent told
  not to look can look; an agent with no read tool cannot. Path-level restriction is not something agent
  configuration can express, so tool removal is the enforceable form. **It exists because the rule
  disqualified the only author available:** probe hardening was authorised on 2026-08-10 and deliberately
  not done, since the agent holding the authorisation had spent the session reading the very material the
  rule excludes. **Authorisation is not competence to do the task correctly.** The agent carries its own
  limitation in its instructions and is required to restate it in every output: it is an *approximation* of
  a blind author, sharing a model family with the agents that wrote the templates, and no report may claim
  the stronger "written by someone who has never seen this library".
- **Spend recording in the eval harness.** The first two runs recorded **no cost data whatsoever**, so the
  question "what does a re-run cost?" had no answer for three sessions and the Workflow grant kept being
  requested for an amount nobody could state. `output-eval.workflow.mjs` now emits a `spend` block into its
  raw output, with both of its limits attached in the file: `budget.spent()` is **turn-level** output
  tokens rather than this workflow alone, so it is an upper bound; and it counts **output only**, while for
  this harness input is likely the larger half. An upper bound on half the cost beats the nothing that was
  there. `judgeRows` is emitted alongside it.

- **[ADR 0039](docs/internal/decisions/0039-maintainer-discretion-replaces-the-pull-gate.md): the maintainer
  may build any template; grow-by-pull becomes an input, not a gate.** Amends
  [ADR 0021](docs/internal/decisions/0021-complete-the-tier-1-floor.md) for Tier 2 and Tier 3. With the
  Tier-1 floor complete, zero external users, and **zero issues ever filed**, a strict pull gate was not a
  gate but a stop: 151 Tier-2 and 27 Tier-3 candidates could never be built, because no population existed
  from which a pull could arrive. That is the chicken-and-egg ADR 0021 named, one tier up and with no
  scheduled escape. **The load-bearing half does not change**: coverage and real usage stay separate honest
  numbers, "zero real fills" stays visible, and every bundle still faces the full pipeline, the four-lens
  review, and ADR 0030's admission test. **Discretion is about which types get built, never about the
  standard they are built to.** Records its own accepted cost plainly, that coverage-first is now guarded by
  judgment rather than by rule, and carries a falsifier: re-open at roughly forty bundles with still-zero
  external fills.
- **[ADR 0040](docs/internal/decisions/0040-free-and-open-source-no-paid-tier.md): free and open source
  under Apache-2.0, no paid tier.** Closes **VL-1**, open **43 days** against a three-day SLA, which never
  triggered the SLA because it carried no stated resolution cost. It had blocked the site track from
  choosing a domain or a call to action. Open core was rejected for now because it needs entitlement
  machinery before it has content, and the tier that would most plausibly carry a price is separately closed
  as "no". Names its own cost: the maintenance is funded by the maintainer's time indefinitely with no
  mechanism that scales it, which is **the counterweight to ADR 0039** having just removed the rule that
  limited how many bundles may be built.
- **[`.claude/README.md`](.claude/README.md)**, stating that the directory is maintainer-internal, why the
  build harness is a slash command rather than a skill, and the one rule that matters: **do not create
  `.claude/skills/`**, because anything placed there ships to every installer. That is not hypothetical; it
  is what [ADR 0037](docs/internal/decisions/0037-keep-the-build-harness-off-the-published-skill-surface.md)
  was written to fix.

- **[`docs/internal/pull-queue-spec.md`](docs/internal/pull-queue-spec.md)**, the executable spec for
  WP-32 (demand capture). It exists because [ADR 0021](docs/internal/decisions/0021-complete-the-tier-1-floor.md)
  demand-gates Tier 2 and Tier 3, and the Tier-1 floor is now complete, so **the demand gate is the only
  gate left on new content and it has no door in it**. Written after verifying that the work is **half
  built, not unbuilt**, which both the roadmap's M3 table and a planning review had wrong: the three
  intake templates in `.github/ISSUE_TEMPLATE/` shipped 2026-08-07. What is missing is the mechanical
  half. **Zero issues have been filed**, the three labels those templates declare do not exist in the
  repository, `docs/reference/pull-queue.md` does not exist, and `atlas/catalog-data.json` still carries
  `built` with no `state`. One decision inside it stops for the maintainer: the demand rule.
- **[`docs/internal/plan-inventory.md`](docs/internal/plan-inventory.md)**, a dated inventory of what is
  planned, what is specified, and what is neither. It answers three questions that took a working session
  to reassemble from seven documents, two of them untracked. Its findings: **there is no forward-looking
  release plan** (no document names the next version or what earns it, and both patch releases so far were
  cut as corrections rather than shipped as increments); **four of six build specs are complete, idle, and
  untracked**, living in the gitignored audit package where no check can see them go stale; and every
  roadmap item that would deliver value to a person who has not adopted the library is unbuilt.

- **`tools/check-version-agreement.py`**, CI step 22, gating the version across `library.json` (library and
  every declared component), `.claude-plugin/plugin.json` and each declared skill's `metadata.version`.
  Listing clause **L4** requires them to agree and names its verification method as "review"; cutting
  `v0.3.1` meant hand-editing that string in six places, one of which is half of a URL. Mutation-checked
  three ways. Two of the six are deliberately not duplicated: `INDEX.md` is the Standard's own **G4**
  (verified by mutation rather than assumed), and the README badge is `check-readme-version.mjs`, which
  ships in `agent-skills-toolkit` and which CI **cloned and then never invoked**. It is now invoked.
  **CI steps: 24 to 25.**
- **[ADR 0038](docs/internal/decisions/0038-what-the-circularity-signature-obliges.md), `proposed` and not
  accepted** - the first record in this library to sit unaccepted. What the measured circularity signature
  obliges. It proposes a rule rather than a template edit, and states that **"the eval said so" is not an
  admissible reason** for changing a template.

  **Substantially revised 2026-08-10, withdrawing its own first recommendation.** That draft proposed
  adopting three of four properties; it rested on a number the protocol never gated, and treated four
  things as one kind of thing. The revision proposes an **element admission test** (E1 sourced, E2 or
  labelled as the library's own with a falsifier, E3 homed in the right artifact, E4 sized to lean) and a
  **three-track triage** routing any candidate property to a rubric row, a house convention, or a template
  element. **Two of the four leave the scope conversation at step 1**, because "this document should not
  contradict itself" makes no claim about the world and so needs no source.

### Changed

- **[`pull-queue-spec.md`](docs/internal/pull-queue-spec.md) section 4 rewritten from permission wording
  into priority wording, closing the WP-32 build task that file named at its own top.**
  [ADR 0039](docs/internal/decisions/0039-maintainer-discretion-replaces-the-pull-gate.md) was accepted on
  2026-08-14, the day the spec was written, and it made the demand rule a priority signal rather than a
  precondition. **The rules had been left in their original permission wording** with a note asking the
  reader to mentally reinterpret all five, which is the kind of instruction that survives exactly as long
  as the reader who was told it.

  **Only the wording moved. No rule gained, lost or altered a threshold.** Rule 4 (Tier-3 regulated) is
  now marked in its own text as **the one rule here that is still a permission rule**, blocked on decision
  D4's deliberate no rather than on pull count, instead of relying on a reader to carry that exception
  down from the section header. Rule 5 gained the corollary the reframing creates: **a rank is not a
  schedule**, and an ordered queue reads as a delivery plan to whoever filed the request at the top of it.

  **What did not happen, and why it is worth naming.** The spec's deliverable **D5 would promote section 4
  into an accepted ADR, and D5 stops for the maintainer** under
  [`decision-procedures.md`](docs/internal/decision-procedures.md), because it amends how ADR 0021's gate
  operates and that is a scope decision. **Rewording a spec to match a decision already taken is build
  work; promoting it into a decision record is not**, and the two were kept apart deliberately. The spec's
  own sequencing puts D5 first, so D1 through D4 and D6 remain sequenced behind a maintainer decision
  rather than behind effort.

- **The `npx skills add` install was rerun 2026-08-21, the first run made with two skills present, and
  [`roadmap.md`](docs/internal/roadmap.md) records it in full beside the 2026-08-08 original.** WP-30
  shipped a second skill on 2026-08-19 and [`installing.md`](docs/how-to/installing.md) then published a
  falsifiable prediction about what an install would report. **Nobody had watched it happen.** Run against
  `skills@1.5.23` in an empty directory: discovery returns exactly `plt-fill-template` and `plt-grade-doc`,
  the install succeeds into `.agents/skills/` with a `.claude/skills/` symlink, and the payload is
  **8 files, 48,412 bytes** with no `manifest.json` and no `templates/`.

  **The 2026-08-08 leak is closed, and not by the check written for it.** That run exported the
  maintainer-internal `.claude/skills/build-bundle/`; `build-bundle` is now a command and a workflow,
  neither of which sits on the CLI's search path.
  [`check-export-surface.py`](tools/check-export-surface.py) still earns its place for the reason its own
  docstring gives: the next leak will not be `build-bundle`.

  **The limitation recorded with that run turned out to be live.** The check simulates the CLI from a copy
  of its prefix list read from `skills@1.5.22`; this run used `1.5.23`. The export surface matched, which
  was first recorded as "nothing has drifted". **That was the wrong inference, and re-reading the list the
  same day proved it: `1.5.23` carries a thirty-third prefix, `.posit/assistant/skills/`.** See the Fixed
  entry below.


- **The eval protocol's two open instrument questions are both decided (2026-08-14), completing option D of
  [ADR 0038](docs/internal/decisions/0038-what-the-circularity-signature-obliges.md).**

  **The held-out gap is deliberately NOT gated**, and the reason is recorded so that the next person must
  beat the reason rather than simply pick a number: **a template that does exactly what it says and no more
  may be working correctly**, so there is no defensible value at which a held-out gap becomes a failure.
  Setting a target would assert that these templates *ought* to improve properties they never mention, and
  nothing establishes that they ought to. The number stays reported, since a non-gated number is not a
  suppressed one and removing it would hide the circularity signature itself. It may not be used as a pass
  or a fail, and no scope decision may be driven from it alone.

  **Held-out criteria are now drawn independently and coverage is measured afterwards.** The old method
  (search the templates for absences, then measure those absences) biased toward null by construction and
  was close to circular in its own right. The new order is: draw from the decision-usefulness literature
  without reading the template, *then* measure how many the template covers, *then* score. **This converts
  coverage from an artifact of the selection method into a finding**: "the template addresses 6 of the 20
  things the literature says matter" is a real sentence, where the old method made coverage near zero by
  construction. **Stated so it is not discovered later: this makes the next run incomparable with the first
  two on the held-out axis.** The rubric axis and the gates stay comparable.

  Also recorded: **the probe set and the held-out set are not independent instruments** (`prd-001` probes 2
  and 5 measure the same properties as two held-out criteria), and this is fixed *as part of* the rewrite
  rather than before it, because fixing overlap against criteria about to be replaced is work against a
  moving target.
- **[ADR 0038](docs/internal/decisions/0038-what-the-circularity-signature-obliges.md) accepted 2026-08-14**,
  ending the only period in this library's history when a decision record sat unaccepted. **Option C, adopt
  nothing, was rejected consciously rather than skipped**, which is what the record asked for. What is
  adopted is the rule plus the instrument fix; **no template changes as a result.** Both follow-through
  items it committed to are done in this same change: the test is written into
  [`decision-procedures.md`](docs/internal/decision-procedures.md) as **procedure 12**, so it is citable
  from any bundle rather than living inside one ADR about one eval, and the gap question is added to
  [`bundle-pipeline.md`](docs/internal/bundle-pipeline.md) as **standing research dimension 6**. That second
  one is the part that makes it systematic: *"what does a good document of this type do that this bundle
  does not ask for?"* had been asked exactly once, accidentally, three bundles into twenty-six, as a
  byproduct of building an evaluation. The dimension carries the rule that a null result is a real result
  and gets recorded, and the constraint that it must not read the bundle's own rubric before searching, for
  the same reason held-out eval criteria must not be drawn from the template.
- **`STATE.md`: D4 (regulated-industry appetite) and VL-1 (business model) both closed**, leaving D1 (the
  Layer 1 generator, correctly gated on a usage signal) and VL-3 (maintenance cadence, scheduled at M6) as
  the only open entries in that table. Three positions previously carried implicitly are now recorded under
  "Open by choice, not by oversight": the **sidecar-asset scope** question is deliberately left open, since
  deciding it now would be writing a rule with no subject; the **family-wide rubric-threshold rewording** is
  **scheduled** and explicitly not to be re-argued per bundle, after three independent reviewers raised it;
  and the **2026-08-05 agentic-era research is parked with its three false premises named**, rather than
  promoted or deleted.
- **[`docs/internal/roadmap.md`](docs/internal/roadmap.md) refreshed to 2026-08-14, in place rather than
  rewritten.** Its status column dated 2026-07-28 had claimed 18 of 27 Tier-1 types were built and that
  `v0.2.0` was the next release, **through three tagged releases**, while every counts marker in the file
  matched the tree. That is the blind spot `check-counts.py` prints on every run, costing something for
  the second time: **the check compares markers and cannot read the prose around them.** M2 is now
  recorded as done with its real exit (four releases and Gold tier, not `v0.2.0`), M3 and M4 carry dated
  per-work-package status blocks, section 4's calendar is marked overtaken with what actually consumed
  weeks 3 through 6, and section 6 records **which of its own risks fired**. Two of them did. The
  roadmap-goes-stale risk fired *and its tripwire missed it*, because the signal it watches is "STATE.md
  older than the last tag", which stayed green while this file drifted; the two are different documents.
  The historical projections are preserved rather than edited, per the correction convention this
  repository uses on decision records.
- **[`STATE.md`](STATE.md)'s "Next milestone" section reconciled with the tree.** It still said "M2, the
  machine layer, is under way" and tracked WP-25 through WP-28 toward `v0.2.0`, **while its own header
  block three screens above said the Tier-1 floor was complete**. The file contradicted itself, and the
  half that was wrong is the half that says what to do next. M2 is now recorded as complete with its real
  exit, the four WPs are broken out with verified status, and the direction is M3. **Auditing those four
  rows found a deliverable that was silently dropped:** WP-25's fill tooling was never built.
  `tools/strip-template.py` does not exist and `filled_by` appears in **zero** files under `templates/`,
  which nothing had recorded. WP-26's `fetch_status` column was superseded by
  [ADR 0029](docs/internal/decisions/0029-gate-the-research-log-contract-not-its-layout.md) rather than
  forgotten, and two of WP-27's named files do not exist, one of them covered elsewhere under a different
  name. **This is the same class as DF-5 (prose drifts where no marker sits)**, whose last recorded
  instance was in this same file, and it is the first time the drift was in the section that tells a
  reader what to work on rather than in one that describes what exists.
- **One of the eval's three judge seats now runs a different model from the generator.** Until now every
  seat and the generator were the same model, so nothing separated the scorer from the writer in either
  completed run; the mitigation had been skipped deliberately to protect comparability with the pilot, and
  that reason expired when the pilot's headline was withdrawn. **Stated as a partial mitigation**: every
  model reachable from the harness is a Claude model, so a shared-vendor idiosyncrasy is untouched. The
  per-seat model is emitted on every row as `judgeModel`, making "does the diverse seat actually disagree"
  a measurable question rather than an assumption.
- **`check-workflow-prompts.py` now parses every workflow script**, not just heuristically scanning it,
  and its docstring's claim that "no check in this repository can stand in for" proving a script loads is
  **corrected in place** as too strong. The reason nobody had done this: `node --check` on a `.mjs`
  workflow script reports a SyntaxError on a **completely correct file**, because the top-level `return`
  every workflow body ends with is legal inside the runtime's async wrapper and illegal in ESM. Wrapping
  the body first reproduces the runtime's framing. **The two checks are complementary and neither is
  redundant**: the 2026-08-05 defect's stray backticks *rebalanced* into valid syntax, which a parser
  cannot see by construction, while the heuristic cannot see an unbalanced brace. Both branches
  mutation-tested.
- **[`eval-protocol.md`](docs/internal/eval-protocol.md) records that the held-out gap has no validity
  gate**, and, separately, **who the judges are** - a validity-relevant fact the protocol had never
  stated. The protocol defines four gates and none of them is about it, so a value like `-0.03` is
  **neither a pass nor a fail** and no decision can be driven from it without inventing a threshold at the
  moment of deciding. Two further properties are recorded with it: the gap measures **spillover**, which
  was never established as a reasonable expectation, and held-out criteria are **selected by searching the
  templates for absences**, which biases the measurement toward a null result. Two candidate fixes are
  named and **neither is adopted**, because changing the instrument is a maintainer decision.

### Fixed

- **`.gitattributes` pinned `*.js` to LF and not `*.mjs`, and the eval harness had therefore been
  unrunnable on a Windows checkout since it was written.** Launching it failed with "script contains
  control characters that would be hidden in the approval dialog". Both files under
  [`evals/harness/`](evals/harness/) were **pure CRLF in the working tree**: 515 lines in
  `output-eval.workflow.mjs` and 158 in `analyze.mjs`.

  **The rule that missed it names this exact failure in its own comment**, three lines above the pattern:
  "Workflow scripts are read from disk and passed through a permission dialog that rejects control
  characters, so a CRLF checkout makes them unrunnable. Keep them LF on every platform." It was written
  for `.claude/workflows/build-bundle.js`, which `*.js` covers, and **the harness that most needed it has
  a different extension**.

  **The committed blobs were always LF.** `core.autocrlf` normalized on the way in, so nothing in the
  repository was wrong and nothing in CI could see it: the defect existed only in what a Windows checkout
  produced, which is the only place the Workflow tool reads from. **`git diff` was clean the entire time.**

  This is the most likely mechanical reason no eval had ever run.
  [`check-workflow-prompts.py`](tools/check-workflow-prompts.py) parses both scripts and passes, and says
  so in its own output: "not proven here: that a script actually RUNS... the runtime contract [is] only
  proven by invoking the Workflow tool." **The gap it names is exactly the gap this lived in.**

- **`skills@1.5.23` added a thirty-third search prefix and
  [`check-export-surface.py`](tools/check-export-surface.py) did not know about it.** The check simulates
  the CLI's export surface from a verbatim copy of its hardcoded `PRIORITY_PREFIXES` list, read from
  `skills@1.5.22` on 2026-08-08. `1.5.23` carries `.posit/assistant/skills/` and the copy carried
  thirty-two prefixes.

  **This is the failure that check predicted about itself, firing.** Its docstring says: "if upstream adds
  a directory or walks the whole tree, this check goes stale in the dangerous direction: it keeps passing."
  **Upstream added a directory, between one patch release and the next.** The check kept passing, correctly
  in outcome and blindly in mechanism: the surfaces matched only because this repository has no `.posit/`
  directory, which is a fact about this tree and not about the check. Anyone adding one would have shipped
  its contents on the next `npx skills add`, past every gate here.

  **The same-day sequence is the part worth keeping.** The retest recorded the version gap as a stated
  limitation and inferred from a matching export surface that nothing had drifted. **A matching surface is
  not a matching list**, and only re-reading the list showed the difference. The record merged in #107 has
  been corrected rather than left standing.

  The list is re-read from `1.5.23` and **verified position by position rather than as a set**, because the
  order is the CLI's priority order and a set comparison would have accepted the new prefix in the wrong
  place. It was in fact inserted three positions late on the first attempt, and the ordered comparison
  caught it. `CLI_VERSION_READ` and the docstring's counts now read `skills@1.5.23, read 2026-08-21`.

- **Four documents told a reader the `npx skills add` install is about a quarter of its real size, and the
  install retest is the only thing that could have found it.** Each said "about 12 KB", true when one skill
  shipped and false from the moment the second did on 2026-08-19. The measured payload is **8 files and
  48,412 bytes**. Corrected in [`installing.md`](docs/how-to/installing.md), [`AGENTS.md`](AGENTS.md),
  and [`STATE.md`](STATE.md)'s present-tense claim about what the install delivers. **Fixing the count
  exposed the singular framing wrapped around it**, so the same page's plugin row ("the skill **and** all
  26 bundles") and its "what the skill does about it" paragraph, which described only
  [`plt-fill-template`](skills/plt-fill-template/)'s fetch, now cover both skills.
  [`plt-grade-doc`](skills/plt-grade-doc/) runs the same two-request pattern against a guide rather than
  a template. Dated records of the 2026-08-08 run keep their
  original figures, because they are correct as history.

  **The fix applied to [`plt-fill-template/SKILL.md`](skills/plt-fill-template/SKILL.md) was to delete the
  number rather than update it**, copying the equivalent row in
  [`plt-grade-doc/SKILL.md`](skills/plt-grade-doc/SKILL.md), which carries no figure and therefore cannot
  go stale when a third skill ships. A number that no check reads is a liability wherever restating it
  buys nothing.

  **This is the third recurrence of one defect class**, and the reason it keeps recurring is exact: **not
  one of these sentences names a skill**, so `grep plt-grade-doc` returned clean on every one of them. The
  string that finds them is the component count, not the component name.

- **One sentence in [`installing.md`](docs/how-to/installing.md) inverted its meaning when the second skill
  shipped.** It read "It was written the day the install reported two", explaining
  [`check-export-surface.py`](tools/check-export-surface.py). On 2026-08-08 two was the **defect**: one
  declared skill and a maintainer-internal build harness leaking beside it. After WP-30, **two is the
  correct answer**, so the sentence read as though the check exists to prevent the thing it now permits.
  It is dated and says which two.

- **[`roadmap.md`](docs/internal/roadmap.md) still described
  [ADR 0038](docs/internal/decisions/0038-what-the-circularity-signature-obliges.md) as "`proposed`, the
  first unaccepted record in this library".** It was **accepted 2026-08-14**, and both
  [`STATE.md`](STATE.md) and this file already say so. All 40 records are accepted. A status recorded in
  three places drifted in exactly one of them.

- **M3 was framed as "next" in three places that then reported three of its parts as moved.** Both
  [`STATE.md`](STATE.md) lines (the "Direction" stamp and the milestone paragraph beneath it) and
  [`roadmap.md`](docs/internal/roadmap.md)'s M3 status cell said the milestone had not started while
  listing the D2 retest, the WP-32 intake half, and WP-30 itself as delivered. **M3 is under way.** The
  previous session's hygiene sweep proposed two of these three and missed the first, which is the same
  lesson that sweep recorded about itself: **a drift report is an ungated claim.** The "Direction" stamp
  moved with the content it stamps, so the fix does not seed the next drift.


- **Four internal planning documents were stale in ways that told a reader the wrong thing, and the
  hygiene sweep that found three of them did not fix any.** All four were introduced on 2026-08-14 and
  2026-08-15 by the work that closed the decisions they now misreport.

  **[`STATE.md`](STATE.md) said "Last updated: 2026-08-08" while its milestone section, its decisions
  table and three of its "Open by choice" entries all changed on 2026-08-14.** The field now carries the
  correct date and describes what changed: M2 closed, M3 named as the binding constraint, and the split
  of one status row into four, which is how **WP-25's fill tooling was found never to have been built**.
  **No check in this repository reads that field**, which is why it went five days stale on the one file
  that outranks every other, and the entry now says so.

  **[`plan-inventory.md`](docs/internal/plan-inventory.md) called the pull queue's demand rule an open
  decision that "stops for the maintainer".** It was taken on 2026-08-14 by
  [ADR 0039](docs/internal/decisions/0039-maintainer-discretion-replaces-the-pull-gate.md), which made
  the queue a priority signal rather than a precondition. The same file **omitted
  [`distribution-plan.md`](docs/internal/distribution-plan.md) from its spec inventory**, which is the
  one job that document has.

  **A count in that file was wrong on the day it was written, and was found by sweeping rather than by
  being told.** Section 1 said "six executable build specs" and the prose under the section 4 table said
  "four of the six build specs are untracked". **The table has carried seven rows and five untracked
  entries since it was created**, so both numbers were wrong before anything drifted. Nothing checks a
  count written in prose, which is the standing limitation `check-counts.py` prints on every run.

  **[`pull-queue-spec.md`](docs/internal/pull-queue-spec.md) still declared itself blocked on a decision
  that had been taken the same day it was written**, and its section 4 rules still read as permission
  rules. The status line is corrected, the superseded premise is **marked in place rather than
  rewritten** because it is the argument ADR 0039 answers, and section 4 now states that its rules set
  priority rather than permission. **Rewriting those five rules is left as open WP-32 build work and is
  named as such**, because it is a build task rather than a decision. Its rule 4 also still described
  **D4 (regulated-industry appetite) as pending** after D4 closed as a deliberate no on 2026-08-14.

- **The 2026-07-10 audit's flagship content review is applied, five weeks late, in the half that could be
  applied without inventing sources.** It is the only substantive critique anyone has written of this
  library's *advice quality* rather than its governance, and it had sat untouched.

  **CR-5, the traceability gap, contained a trap in its own proposed fix.** The `prd` example declared
  six functional requirements against four stories: **FR-2 (list and switch views) is a `Must` and had
  no story at all.** The review proposed adding the line *"every Must/Should FR must map to at least one
  story"*, which **would have shipped a document stating a rule its own content broke.** Applied in the
  other order: the missing FR-2 story first, then the rule, which is now true. FR-6 stays uncovered and
  is named as a deliberate `Could` rather than left a silent gap. The guide's full-variant rubric gains
  the matching line.

  **CR-7, two of four notes.** The `user-stories` example carried **two `## Story` headings at the same
  level as their own parents**, so its outline read flat in a library that teaches structure; inner
  headings demoted to `###`. The `prd` companion named a "solution brief" this library does not
  template; **half that reference became resolvable since the review was written**, because PR/FAQ now
  ships as a `product-vision` format, so it links there and the solution brief is flagged out of scope.

  **CR-6 recorded as the review asked:** catalog entry 29 signals `S/M/L` and the bundle ships two
  variants. Legal under [ADR 0002](docs/internal/decisions/0002-variant-model.md), which lets the type
  decide, but documented nowhere until now. A true four-section `S` variant is **deferred until a real
  user asks**.

  **Held, with reasons, not overlooked.** CR-1, CR-2, CR-3 and CR-7's fourth note all add teaching
  claims about how practitioners work, and **the review supplies no sources for them**; writing them
  from its summary would be this library's dominant defect committed on purpose. **CR-4 is now gated by
  a rule that post-dates it**: adding an "Alternatives considered" section is an *element* addition, so
  it faces [decision procedure 12](docs/internal/decision-procedures.md), whose E1 clause wants a named
  source found by a search capable of returning "no". The review asserts "the strongest real PRDs" carry
  such a block and names none. **This is the first candidate to meet procedure 12 since it was adopted,
  and it does not pass on the evidence available.** Not rejected; unresearched.

  No `template_version` changes: the edits are to an example, a guide rubric, a companion
  cross-reference, and a history entry.

- **A claim this repository published about someone else's software was wrong.**
  [`roadmap.md`](docs/internal/roadmap.md) recorded that `skills add <repo>@<ref>` "prints the ref and
  clones the default branch anyway", concluding that nobody pinning a version through that CLI gets one.
  **`@` is not the ref separator. `#` is, and it works**, shown by a five-cell probe in which `#v0.2.1`
  returns a skill existing only at that tag and `#v0.1.0` correctly finds nothing in a tree with no
  `SKILL.md`. Withdrawn, and nothing was filed upstream because there was nothing to file. It is the third
  finding withdrawn in two days for the same reason: **one observation with no control beside it**.

## [0.3.1] - 2026-08-08

A documentation patch. No bundle content changed, no structure changed, and no gate check was added.

### Fixed

- **The `v0.3.0` tag shipped documentation that its own contents contradicted.** The doc-honesty sweep
  landed one commit *after* the tag, so the tagged tree the marketplace pins carried `AGENTS.md`,
  [`what-the-gate-proves.md`](docs/explanation/what-the-gate-proves.md),
  [`getting-started.md`](docs/tutorials/getting-started.md) and `STATE.md` all still telling readers
  **"there are no efficacy evaluations"**, inside a tree that contains `evals/results/` holding two of
  them. Those corrections are unchanged from `main`; this release is what publishes them.
- **`RELEASE-NOTES.md` still said template quality "has not been measured"** in its standing *"What this
  library does not claim"* section, three headings below its own `v0.3.0` entry reporting that two
  independent runs returned VOID. The sweep edited this file and missed its trailer.
- **[ADR 0036](docs/internal/decisions/0036-library-prefix-and-skill-under-skills.md) called the install
  retest one that "has never been run", and said it "stays open"**, in two places, after that retest had
  been run and its consequences written into the adjacent
  [ADR 0037](docs/internal/decisions/0037-keep-the-build-harness-off-the-published-skill-surface.md).
  Marked in place with a dated correction rather than rewritten, because both statements were true when
  written.
- **Three of the four version headings in this file were not links.** `## [0.3.0]`, `## [0.2.1]` and
  `## [0.2.0]` are shortcut reference links with no matching definition, so they render as literal
  bracketed text, while `## [0.1.0]` renders as a link. `[Unreleased]` also still compared against
  `v0.1.0`. Nothing caught it: `check-links.py`'s `LINK_RE` matches inline `[text](url)` only, so a
  reference-style link is invisible to it.

### Changed

- **Version to `0.3.1` in all six places it is written**: `library.json` twice (the library and its one
  component), `.claude-plugin/plugin.json`, `skills/plt-fill-template/SKILL.md` `metadata.version`,
  `INDEX.md` (regenerated, not hand-edited), and the `README.md` shields.io badge. Listing clause **L4**
  requires the registry entry, the release tag, `library.json` and every native manifest to agree. The
  skill's `metadata.version` is **not cosmetic**: the skill fetches its templates from the release tag
  matching it, so a stale value points every installed copy at the wrong tree.

### Why this is a separate release

A published tag is not moved. The precedent is `v0.2.0` to `v0.2.1`, cut for exactly this shape and
recorded in [`release-process.md`](docs/internal/release-process.md). The alternative was leaving every
plugin user installing a tree that disagrees with itself about the one property this library is most
careful about.

## [0.3.0] - 2026-08-08

### Added

- **A `## TL;DR` block on every decision record.** Each is derived from the record's own decision section
  rather than its title, and the Status bullet carries any correction, amendment or supersession the record
  contains, so a reader who stops at the summary cannot walk away with a superseded decision.
- **An architecture pair under `docs/explanation/`**: [`architecture.md`](docs/explanation/architecture.md)
  for a reader who wants the shape in one sitting, and
  [`architecture-detailed.md`](docs/explanation/architecture-detailed.md) for someone extending the library.
- **Folder READMEs** for `templates/`, `.github/workflows/`, `docs/releases/` and each Diataxis quadrant.
  The `templates/` inventory is generated from each bundle's own `*_meta.yaml`, so its axis and variant
  columns cannot drift from the tree.
- **`RELEASE-NOTES.md`** at the repository root: the curated user-facing read, distinct from this file,
  which stays the full record.

- **The efficacy eval gained a matched treatment arm, and the pilot's headline finding was withdrawn.**
  The pilot's arms differed in **two** things at once: the control received seven discipline points, two
  naming decision-usefulness properties, and the treatment received a template and a guide and no
  discipline instruction at all, while held-out criteria scored exactly those properties. A two-variable
  difference cannot be attributed to one variable. The new **T+** arm receives the identical discipline
  block, byte-identical rather than paraphrased and held that way in CI, and judging is split into two
  panels per scenario so every gap is computed inside one comparison set.

  **Run twice, independently. The held-out gap goes from -0.51 unmatched to -0.03 matched**, with the
  matched interval spanning zero, and the two runs agree within 0.13 on every quantity. The alarming
  finding was the harness. **What replaces it is the circularity signature, now measured**: +0.85 on the
  templates' own rubric criteria beside nothing at all on criteria drawn from neither. Both runs remain
  **VOID** on discrimination. [The result](evals/results/2026-08-08_matched-rerun.md).
- **Bootstrap confidence intervals** ([`evals/harness/analyze.mjs`](evals/harness/analyze.mjs)), closing a
  protocol requirement the pilot recorded as unmet. It resamples **scenarios rather than judge-artifact
  rows**, because three judges scoring one document are not three independent observations.
- **`tools/check-export-surface.py`**, asserting that the set of skills an installer would export equals
  exactly what `library.json` declares, in both directions. See the install finding under Fixed.
- **`tools/check-eval-arm-parity.py`**, holding the two eval arm prompts byte-identical on their shared
  discipline block.
- **[`docs/how-to/installing.md`](docs/how-to/installing.md)**, the first real install guide: three routes,
  what each one actually delivers, and how to verify each worked.
- **[ADR 0037](docs/internal/decisions/0037-keep-the-build-harness-off-the-published-skill-surface.md)**,
  keeping the build harness off the published skill surface and gating the surface rather than trusting the
  layout.

### Changed

- **The four user-facing pages moved into the Diataxis quadrants** the Advanced Skill Library Standard
  requires, and every inbound link was updated. Anyone linking the old paths should re-point:

  | Was | Now |
  |---|---|
  | `docs/getting-started.md` | [`docs/tutorials/getting-started.md`](docs/tutorials/getting-started.md) |
  | `docs/filling-a-template.md` | [`docs/how-to/filling-a-template.md`](docs/how-to/filling-a-template.md) |
  | `docs/choosing-a-template.md` | [`docs/reference/choosing-a-template.md`](docs/reference/choosing-a-template.md) |
  | `docs/what-the-gate-proves.md` | [`docs/explanation/what-the-gate-proves.md`](docs/explanation/what-the-gate-proves.md) |

- **Every published `docs/**` page now carries the Standard's section 8.4 frontmatter taxonomy**
  (`title`, `description`, `audience`, `level`), including the two release notes, which keep their
  `release-notes` template frontmatter alongside it.

- **Convergent tier on the Advanced Skill Library Standard**, measured rather than declared. The library
  takes the component prefix `plt-` and its skill moves from the repository root to
  `skills/plt-fill-template/SKILL.md`, per
  [ADR 0036 (the library prefix and the skill's path)](docs/internal/decisions/0036-library-prefix-and-skill-under-skills.md).
  **This changes the installed skill's name** from `product-lifecycle-templates` to `plt-fill-template`;
  the plugin keeps its name. The move is not a compliance chore: the Agent Skills specification requires a
  skill's `name` to match its parent directory and the Claude Code plugin loader scans `skills/`, so a
  `SKILL.md` at a repository root is not discoverable by either. **Corrected before release:** the
  "never discoverable" inference was tested on 2026-08-08 and is **false for the skills CLI**, which looks
  for a root `SKILL.md` by design and short-circuits its subdirectory search on finding one. The move was
  still required by the Standard. `npx skills add` was run for the first time on 2026-08-08 and
  **succeeds**; what it found is below.

- **The first efficacy measurement, and it returned VOID.** `evals/` now holds a three-arm blind eval
  harness, a scenario bank authored blind to the templates, per-type rubrics split into rubric criteria and
  held-out criteria, and [the protocol](docs/internal/eval-protocol.md) written before any number existed.
  The pilot ran six scenarios across three bundles.

  **The instrument works and the result is not flattering.** The hollow arm, a template filled with fluent
  generic filler, scored 1.00 overall and answered zero of five retrieval probes, so the rubric measures
  substance rather than shape. Judge agreement and control sanity both passed. But the overall gap was
  **+0.19** against a 1.0 discrimination gate, so the run is **void**, and the held-out gap was
  **negative at -0.81**. **That -0.81 was withdrawn before this released**, in the same development cycle:
  see the matched re-run below. A confound this run introduced is stated in
  [the results](evals/results/2026-08-08_pilot.md) rather than left for a reader to find. **No number from
  the pilot appears in the README, a badge, or any bundle's metadata.**

### Fixed

- **The install shipped a maintainer-internal skill, and now cannot.** `npx skills add` was run for the
  first time on 2026-08-08 and reported **two** skills, installing both. The second was the build harness,
  whose own description says it is not for library users. Nothing was done wrong to cause it: a root
  `SKILL.md` short-circuits the installer's subdirectory search, this repository had one until v0.2.0, and
  removing it switched the search on. The harness is now a slash command at
  [`.claude/commands/build-bundle.md`](.claude/commands/build-bundle.md), invisible to the installer and to
  the Standard's component discovery, verified against the real repository. **The relocation is the small
  half**; `check-export-surface.py` is what stops the next one, most likely in `.codex/skills`, which is on
  the same hardcoded scan list.
- **The `npx skills add` route installed a skill that could not do what it said.** Twelve kilobytes land:
  the skill and its README, and none of `manifest.json`, the 26 bundles, or any file the skill's own links
  point at. Its step 1 is "Read `manifest.json` at the repository root", and after an install there is no
  repository. An agent in that position usually produces a fluent document anyway, from the skill's
  description rather than from a bundle, which is exactly the artifact this library exists to replace. The
  skill now **stops and says the library is absent** rather than improvising, and can fetch the manifest
  plus the one template it needs from the release tag matching its own declared version. The Claude Code
  plugin route clones the whole repository and never had this problem.
- **`check-counts.py` read fenced code blocks as live claims** and gated dated release notes against the
  current tree, which would have forced the v0.2.0 note's true sentence "the gate grew from 15 CI steps to
  20" to become false. Fences are now blanked and `docs/releases/` is exempt by directory, printed on every
  run.
- **`check-workflow-prompts.py` was not looking at the eval harness.** It globbed `.claude/workflows/*.js`
  and found one file, so the tool written because a broken harness is invisible until it runs was not
  reading the most recently written harness. Discovery is now by shape.
- **`STATE.md` was false in the section that ends "Keep this section honest".** Five clauses had been wrong
  for three weeks: no machine-consumption path, ships no `SKILL.md`, not installable, untagged, and 6 of 205
  types against a real 26. Every marker in the file was green throughout, because none of those clauses sits
  near a marker.
- **Stale README badges.** version 0.1.0, bundles 19, Tier-1 floor 18 of 25, families 5. The counts check
  cannot see numbers inside shields.io URL parameters, and its own docstring names this exact recurrence.
- **`bash.exe.stackdump`**, a 539-byte Cygwin crash dump committed in #53, was tracked at the repository
  root and shipped inside v0.2.0 and v0.2.1. Deleted and gitignored.

### Known gaps

- **Nothing from the efficacy eval may be quoted as a quality claim.** Two runs, both **VOID**. The
  templates score well above a strong generic-prompt control on the bundles' own rubric criteria and no
  better than it on criteria drawn from neither, which is the circularity signature. Three of 26 bundles.
- **The probe instrument is saturated.** The control answered 5.00 of 5 in both sessions of both runs, so
  the probe gap can now show harm and not help. Harder probes come before the next run.
- **`check-export-surface.py` copies an upstream constant.** The installer's scanned-prefix list is
  hardcoded in a package that ships often. If it grows, the check goes stale by continuing to pass. Its own
  output says so, and the honest mitigation is to re-read the list when the installer majors.

## [0.2.1] - 2026-08-08

### Added

- **`library.json`**, binding the Advanced Skill Library Standard at version `0.12` and declaring conformance
  at tier **universal (Bronze)**. Required by clause **L3** of the Product on Purpose marketplace listing
  contract: a repository with no `library.json` is "loose components" under the Standard and **is not
  eligible for a new listing**. The tier is not self-declared: the Standard's own gate
  (`agent-skills-toolkit/scripts/check.mjs`) was run against this repository and exits 0 at universal, with
  the remaining findings belonging to the convergent tier above the declared ceiling.

### Changed

- **`.claude-plugin/plugin.json` version to 0.2.1**, because listing clause **L4** requires the registry
  entry version, the release tag, `library.json` and every native manifest to agree.

### Why this is a separate release

`v0.2.0` was tagged before the listing contract was read, and its commit does not contain `library.json`.
A published tag is not moved to fix that. This patch adds the manifest and re-cuts, so the version the
registry pins sits on a tag whose tree actually contains what the tag claims.

## [0.2.0] - 2026-08-07

**The Tier-1 floor is complete.** 26 bundles covering all 25 templatable Tier-1 document types, nine
families, 20 CI steps, 20 gated research logs across 796 sources. This release also gives the library a
front door: its first user-facing documentation and its first installable surface.

### Added

- **`incident-postmortem` and `sprint-retrospective-notes` bundles, completing `process-docs`**
  (2026-08-07, #75). Landed together because the family contract says they exist to be contrasted. **Both
  turned on a full-text count of their own canon, and both counts were zeros**: the word "timeline" appears
  **0 times** in Google's SRE book chapter 15, existing only as a heading in a separately linked appendix
  (re-verified against the live page, not taken from the research pass); and the 2020 Scrum Guide contains
  **0** occurrences of "action item", "retrospective notes" and "notes", requires no written output at all,
  and in 2020 **softened** the 2017 requirement that an improvement reach the next Sprint Backlog into a
  permission. A requirement became a permission, which is the argument for the retrospective notes document
  existing.
- **`status-report` bundle, completing the Tier-1 floor** (2026-08-07, #78). The twenty-sixth bundle and
  the last Tier-1 type. **Exactly one methodology specifies this document** (PRINCE2's Highlight Report);
  GovS 002, the UK's live cross-government project standard, looks at it and deliberately declines to.
  Its weakness is **measured rather than argued**: across the records of 56 experienced project managers,
  reports were biased 60 percent of the time and more than twice as likely to be optimistic as
  pessimistic. **The build backlog is now empty.**
- **`SKILL.md` and `.claude-plugin/plugin.json`** (2026-08-07). The library becomes installable rather
  than clone-only. Until now `npx skills add` cloned the repository and installed nothing, because both
  the skills CLI and agentskills.io take exactly one unit, the skill, and this repository shipped no
  `SKILL.md`. One missing file, not an architecture problem.
- **The first user-facing documentation this repository has had.** `docs/getting-started.md`,
  `docs/choosing-a-template.md`, `docs/filling-a-template.md`, `docs/what-the-gate-proves.md`,
  `CONTRIBUTING.md` and `AGENTS.md`. Before this, all 62 documentation files lived under `docs/internal/`:
  the library documented how it governs itself far better than how to use it.
- **[`tools/gen-research-log.py`](tools/gen-research-log.py) and its 38-assertion self-test** (2026-08-07,
  #77), CI step 20. Generates a research log's source entries from the fan-out's own output, fixing two
  bugs that **destroyed evidence silently**: dedup on raw URLs filed one source under two numbers, and a
  merge that replaced rather than unioned left one entry holding 4 of its 10 verified quotes. Every
  assertion is mutation-checked, and the mutation was run rather than asserted.
- **Decision procedure 11, "a family contract asserts something about the world"** (2026-08-07, #79). A
  contract sentence is an OBLIGATION, a CLAIM or a POSITION, and must read as which. Contracts now carry a
  dated research-confirmation line recording what survived contact with their members' research.

### Changed

- **CI runs the gate on every branch, not only `main`** (2026-08-07, #74). PR #73 opened at 22:38 and its
  `pull_request` run did not dispatch until 23:01, so for twenty-three minutes the required check did not
  exist and the PR was merged with `--admin`, overriding the repository's own no-admin-merge rule. A push
  dispatches immediately, so a feature branch now has a green required check in about thirty seconds.
- **`check-counts.py` reads every marker in a file, not just the first** (2026-08-07, #77). An author who
  knew a sentence quoted a number previously had no way to pin it, which is why prose-count drift (finding
  DF-5) recurred eight times with identical geometry. It found a defect on its first run: `README.md` said
  "All nineteen bundles currently pass" against a tree of 25, 142 lines below a green and correct marker.
- **CI actions bumped to `checkout@v5` and `setup-python@v6`** (2026-08-07). The previous versions target
  Node 20, which GitHub deprecated and is force-running on Node 24.
- **`.gitattributes` pins `*.md`, `*.yaml`, `*.yml` and `*.json` to LF** (2026-08-07, #77).

### Fixed

- **Eight unsourced claims across seven family contracts** (2026-08-07, #76, #79, #80), each relabelled in
  place under procedure 11, **none changing an obligation**. Two of three failures were labelling rather
  than error: correct content stated as though the field had discovered it. `decision-docs` was the one
  contract found clean, and clean properly, with all eight of its assertions traced to named log entries.
  **The defect has a signature phrase**: "the most common real-world failure/confusion is", unsourced in
  all three contracts that used it.
- **A stale count in `README.md`** that no marker was tracking, and a self-contradicting cell plus a stale
  ADR count in `STATE.md` (2026-08-07, #74, #77). All were the DF-5 pattern: a sentence a hundred or more
  lines from the marker at the top of its file.

### Earlier in this release

Backfilled 2026-07-26 covering 28 commits since 0.1.0. This section was empty while nine bundles, five
family contracts and fourteen decision records landed, which is recorded as finding DF-3 (gated documents stay fresh, ungated ones drift) in
[`STATE.md`](STATE.md) rather than quietly corrected: the documents this repository gates for freshness
stayed fresh, and the ones it does not gate drifted.

### Added

- **`definition-of-done` and `runbook` bundles, completing `standing-standards`** (2026-08-06). The
  twenty-second and twenty-third bundles, landed together because they share a contract and because the
  family's set-valued gating only means something with both members present. **The first family whose two
  members take different values on the same axis**: `classification: foundation` for the standard you are
  judged against, `classification: tool` for the instrument you execute. That set has carried only a check-K
  fixture since ADR 0023; this is its first live subject.
  **Both members ship a named Review Trigger section** with an owner and a condition rather than a calendar,
  and the research established that obligation twice over independently: neither the Scrum literature nor
  the SRE literature supplies a condition-based trigger, and both reach for cadences.
  **`definition-of-done`** was researched against the 2020 Scrum Guide directly, because the family contract
  names "folklore presented as standard" as this type's citation hazard. Three things everyone says about a
  Definition of Done are **not in the Guide**: that it is a checklist, that it is the team's contract, and
  that it gets stricter over time. What the Guide does say is that the **Developers** conform, and that an
  organisational standard is a **floor** teams may raise and never lower. It ships `[lean, full]` against a
  spec that called for one size, because published DoDs vary about sevenfold and the variance tracks scope.
  **`runbook`** ships the incident-scoped shape rather than the 65-header service-operations manual, on the
  family contract's own definition. Its sharpest finding is that **Google's SRE canon does not use the word
  runbook**: across seven chapters searched by full text it appears three times, every one inside a
  contributed third-party case study, and four of the chapters most likely to discuss it contain zero
  occurrences of either word. The four circulating MTTR statistics for runbooks are quarantined, none
  traceable to a method, including the percentage figures widely attributed to Google, which do not exist in
  its text.
- **A correction to the merged `acceptance-criteria` bundle.** It stated that "the development team owns the
  DoD, with the Product Owner having final say", citing a Scrum.org page its own reference entry records as
  HTTP 403 and never read. The 2020 Guide does not support it, and "development team" is vocabulary that
  edition retired.

### Changed

- **`prototype-brief` does not ship, and `discovery-docs` closes at two members**
  ([ADR 0035](docs/internal/decisions/0035-prototype-brief-fails-the-admission-test.md), **accepted
  2026-08-05**). The type was ratified as a **provisional** member by ADR 0031, conditional on its own
  research passing ADR 0030's admission test that a named source must publish it as a written document. **It
  failed.** Six research dimensions and 29 sources found prototyping practice everywhere and a commissioning
  document nowhere: GOV.UK's guidance is built around a code toolkit, which is structurally why `wireframe`
  was rejected; Google Ventures' Sprint Brief is real and named but scopes an entire five-day sprint, with
  the prototype's own plan produced mid-sprint as a storyboard; Strategyzer's Test Card is a card for
  business-model assumptions; and every assumption-test ancestor, Lean UX included, stops at a canvas or a
  worksheet. All six dimensions converged although only the first was asked the admission question.
  Shipping it anyway would have meant presenting an adjacent artifact under this type's name, the defect
  that got V2MOM rejected. The backlog drops to five, the Tier-1 floor is unchanged because this type was
  never one of the 27, and catalog entry 54's note is corrected from asserting the brief ships. The evidence
  is preserved in [`prototype-brief-admission-evidence.md`](docs/internal/prototype-brief-admission-evidence.md)
  and the record states four falsifiable conditions that would reopen it.

### Added

- **`user-persona` bundle, the twenty-first and the second `discovery-docs` member** (2026-08-05). Eight
  files, 45 researched sources of which 33 were read in full, `phase: discover`, sizes `[lean, full]`,
  `pairs_with: []`. **It defines the Recurring Analyst**, referenced across 19 files in this repository with
  no bundle having defined her, and its example is now the earliest document in the library. **The research
  changed the build spec in four places**: the anti-persona ships as a separate document rather than a
  section, "Behaviors" gets no standalone heading because none of the six published formats read carries
  one, a bounded "Quotes/Evidence" block appears in none of them, and `buyer persona` leaves the aliases
  because it is a different artifact scoped to the purchase decision. **The type's own canon could not be
  read**: *The Inmates Are Running the Asylum* chapter 9, *About Face* and *The Persona Lifecycle* were all
  unreachable, so the bundle states nothing about what they say, and Cooper is quoted from his own later
  essays instead, including that he gave the term away. The template carries a declared **evidence tier**,
  following Nielsen Norman Group's three-tier ladder, and the circulated 900 percent persona statistic is
  taught as an example of a number that traces to one uncontrolled case study isolating nothing.
- **`check-workflow-prompts.py`, gating a harness failure nothing else could see** (2026-08-05). A backtick
  written as markdown inside a workflow prompt closes the prompt's own template literal and makes the script
  unloadable. It shipped through a green PR and passed `node --check` with exit 0, because the stray
  backticks rebalanced into expressions Node tolerates. Nothing in CI parsed the workflow scripts before
  this. The check says in its own output that it cannot prove a script loads, because only invoking the
  Workflow tool proves that. Second failure of this shape after CRLF, and recorded as gotcha 7.
- **`business-case` bundle, the twentieth and the first `discovery-docs` member** (2026-08-05). Eight files,
  43 researched sources, `phase: discover`, sizes `[lean, full]`, `pairs_with: []` because no pm-skills skill
  serves this type. **One format ships**: the Five Case Model, with the SAFe Lean Business Case **deferred on a
  stated retrieval gap** rather than rejected, since only a practitioner mirror was read and not Scaled Agile's
  own page. Its central teaching point is that every standard readable in full treats the case as a **living
  document** while most use is a one-time gate, and its honest core is that **product-management literature is
  hostile or silent**: no product source found makes a positive case for the artifact. **PMBOK 7 could not be
  retrieved** despite being named a key source for this type, so the bundle states nothing about it, and the
  circulated benefits-realisation statistics (McKinsey, KPMG, PMI, Standish) are **quarantined, not cited**.
  Its worked example is the first to extend the Acme Analytics thread **backward**, dated eight days before the
  FY26 product strategy whose plans spend the investment it argues for.
- **The last three family contracts, adopted** ([ADR 0032](docs/internal/decisions/0032-adopt-standing-standards-family-contract.md),
  [ADR 0033](docs/internal/decisions/0033-adopt-process-docs-family-contract.md),
  [ADR 0034](docs/internal/decisions/0034-adopt-communication-docs-family-contract.md), **accepted 2026-08-05**):
  `standing-standards` (definition-of-done, runbook) on a **set** of `foundation` or `tool`, the first family to
  pair those two values; `process-docs` (sprint-retrospective-notes, incident-postmortem) on `phase: iterate`;
  and `communication-docs` (status-report) on `classification: utility`. **Every family in the library now has a
  ratified contract**, which is what unblocks the remaining eight bundles: a contract is a hard maintainer stop,
  so an unattended run would previously have stalled at the fourth bundle. Each carries a family-specific
  obligation that is genuinely distinct rather than boilerplate - a **review trigger** with a named owner and a
  condition for standing-standards, **teaching by contrast** for process-docs, and the **no-new-facts rule** for
  communication-docs, where every figure in an example must be read from an artifact already in the library and
  disagreeing with it is a contract failure rather than a rounding difference. `tools/test-check-k.py` gains the
  fixture ADR 0032 requires for the foundation+tool combination, before its first member lands; the suite goes
  from 69 to 80 assertions.
- **The `discovery-docs` family contract, adopted**
  ([ADR 0031](docs/internal/decisions/0031-adopt-discovery-docs-family-contract.md), **accepted 2026-08-04**):
  `business-case`, `user-persona` and `prototype-brief` on `phase: discover`, registered in check K and
  latent until the first member lands. Two firsts. It is the first family to extend the library's worked
  thread **backward** in time rather than adding new ground: its persona defines the **Recurring Analyst**
  that sixteen files across the library already reference and no bundle has ever described. And it is the
  first contract ratified with a **provisional member** - `prototype-brief` ships only if its own research
  finds a named source publishing it as a written document, and the contract pre-commits to a two-member
  family being a legitimate outcome rather than a failure. Ratifying with the condition stated is the point:
  deciding membership after the research is when a negative answer is easiest to rationalise away. The
  contract also carries a chronology obligation, since every member points forward and the `product-roadmap`
  February-citing-June defect is easiest to repeat here, and it waives example-independence grandfathering
  entirely.
- **A templating-scope rule** ([ADR 0030](docs/internal/decisions/0030-templating-scope-markdown-documents.md),
  **accepted 2026-07-31**): this library templates artifacts whose primary form is a written document, and names the ones
  it will not template rather than leaving them silently unbuilt. Applied to catalog 52 (`wireframe`) and 54
  (`interactive-prototype`), both out of scope because their artifacts are visual and executable. Adds
  **`prototype-brief`** as a new type in `discovery-docs`: the brief that commissions a prototype is a
  document even though the prototype is not. Generalises ADR 0028's format-admission test from formats to
  types. Two counts follow and are kept apart: the **catalog floor** is 18 of 25 templatable, and the **build backlog** is 8 bundles (the 7 remaining originals plus `prototype-brief`, which is not one of the 27).
  `design-docs` is therefore never created.
- **Four family contracts, drafted and pending maintainer review**:
  [`discovery-docs`](docs/internal/contracts/discovery-docs.md) (business-case, user-persona,
  prototype-brief; `phase: discover`), [`standing-standards`](docs/internal/contracts/standing-standards.md)
  (definition-of-done, runbook; **a set** on `classification`, `foundation` or `tool`, the second family to
  need one), [`process-docs`](docs/internal/contracts/process-docs.md) (sprint-retrospective-notes,
  incident-postmortem; `phase: iterate`), and
  [`communication-docs`](docs/internal/contracts/communication-docs.md) (status-report;
  `classification: utility`, one Tier-1 member, stated rather than hidden).
- **[`decision-procedures.md`](docs/internal/decision-procedures.md)**, ten recurring judgment calls with the
  precedent that earned each one. Not an ADR: an ADR records what was decided, this records how to decide.

- **`okrs` (2026-07-30), the nineteenth bundle and the fourth `strategy-docs` member, completing that
  family** and with it one continuous worked thread from a product vision down to a bug report. One format
  ships: six candidates examined individually and five rejected, then nine further named goal-setting
  frameworks checked for a counterexample. Its honest core is a tested negative, that no study measures
  whether the OKR artifact improves outcomes, and that neither the goal-setting literature nor its published
  critics mention OKRs at all.
- **`tools/check-example-independence.py`, wired into CI**, gating a defect that had recurred four times and
  survived the convention adopted to prevent it. It failed 16 of 19 bundles on first run with **zero false
  positives on triage**, which is recorded as finding **DF-6 (worked examples reuse their own template's
  guidance text)** in [`STATE.md`](STATE.md). The 16 are grandfathered at measured ceilings that may only
  shrink, with 132 copied passages outstanding.
- **Catalog entry 6 corrected**: it had listed V2MOM as "Salesforce's named variant" of OKRs since the
  catalog was written, and Salesforce's own training material defines all five V2MOM components without
  mentioning OKRs once. Corrected with a dated note in the EC-2 pattern, across `catalog.md`,
  `catalog-data.json` and `buildout-specs.md`.

- **Nine bundles, taking the library from 6 to 15**, and completing three families:
  - `delivery-docs` completed: `product-backlog`, `sprint-backlog`.
  - `decision-docs` completed: `sdd`.
  - `governance-docs`, a new family and the first on the **classification** axis: `risk-register`,
    `raid-log`, `kpi-dashboard`.
  - `qa-docs`, a new family at phase `develop`: `test-plan`, `test-case`, `bug-report`. Their examples form
    the library's first **cross-family** chain, running from a risk to a test plan row to a test case to a
    defect to the regression that guards it.
- **Five family contracts**, each ratified before its members were built and enforced by gate check K:
  [delivery-docs](docs/internal/decisions/0020-adopt-delivery-docs-family-contract.md) (ADR 0020),
  [decision-docs](docs/internal/decisions/0022-adopt-decision-docs-family-contract.md) (ADR 0022),
  [governance-docs](docs/internal/decisions/0024-adopt-governance-docs-family-contract.md) (ADR 0024),
  [qa-docs](docs/internal/decisions/0026-adopt-qa-docs-family-contract.md) (ADR 0026),
  [strategy-docs](docs/internal/decisions/0027-adopt-strategy-docs-family-contract.md) (ADR 0027, the first
  to gate a **set** of axis values).
- **A second taxonomy axis**: a bundle declares `phase` XOR `classification`, never both, never neither
  ([ADR 0015](docs/internal/decisions/0015-second-taxonomy-axis-phase-xor-classification.md)). The Tier-1
  family map was resolved against it in
  [ADR 0023](docs/internal/decisions/0023-resolve-the-tier-1-family-taxonomy.md).
- **A format axis, orthogonal to size** ([ADR 0028](docs/internal/decisions/0028-adopt-a-format-axis.md)):
  optional `default_format` and `additional_formats` keys let one bundle ship a document in several shapes.
  Strict nesting now applies **within** a format and is never asserted across formats, because a canvas and a
  press release are siblings rather than parent and child. The default format keeps the plain filenames, so
  adopting it in an existing bundle is a metadata addition with no renames.
- **A machine-checkable metadata schema**, `tools/meta.schema.json`, validated in CI as gate check J
  ([ADR 0016](docs/internal/decisions/0016-adopt-machine-checkable-metadata-schema.md),
  [ADR 0017](docs/internal/decisions/0017-gate-may-use-jsonschema-for-meta-validation.md)).
- **A generated machine catalog**, `manifest.json`, committed to version control and kept fresh by the gate
  ([ADR 0018](docs/internal/decisions/0018-machine-catalog-generated-manifest.md)), plus a generated atlas.
- **Selection metadata** for agents budgeting context: authored `default_size` and `sizing_guidance`, and a
  generated heuristic `approx_tokens` with no tokenizer dependency
  ([ADR 0019](docs/internal/decisions/0019-selection-metadata-and-approx-tokens.md)).
- **Executable tests for gate logic that has no live subject**
  ([ADR 0025](docs/internal/decisions/0025-executable-tests-for-gate-logic.md)): `tools/test-check-k.py`
  (65 assertions) and `tools/test-check-formats.py` (64 assertions). Both run in CI and block merge. Both
  counts scale with the live tree, so they are read from the tools rather than quoted from memory.
- **Freshness gates** for the generated artifacts: `gen-manifest.py --check`, `gen-atlas.py --check`, and
  `check-adr-index.py`, each added after the corresponding drift was found in the tree rather than in theory.
- **A scope commitment**: complete the catalog's 27-type Tier-1 floor on a schedule, with grow-by-pull
  reserved for Tier 2 and Tier 3
  ([ADR 0021](docs/internal/decisions/0021-complete-the-tier-1-floor.md)). 17 of the 27 are built.
- **`product-roadmap`**, the eighteenth bundle and the third `strategy-docs` member. Ships three formats
  from eight researched: `now-next-later` (default), the GO goal-and-metric grid, and the themes format that
  carries vision and objectives inside the document. **The five rejections matter more than the three
  admissions**: the timeline form has no named product-management defender, the release plan is a different
  artifact, the release roadmap and Kanban board are a relabel and a source-less glossary entry, and the
  opportunity solution tree and Cagan's OKR alternative were excluded because their own authors do not
  present them as roadmaps. **This closes the evidence question the `default_format` backfill was waiting
  on** (D-E): ADR 0028's rule has now discriminated twice, 2 of 5 and 3 of 8. Its honest core is a confirmed
  evidence gap, and two circulating statistics were found and deliberately excluded as untraceable.
- **`product-strategy`**, the seventeenth bundle and the second `strategy-docs` member. Ships the Rumelt
  kernel (diagnosis, guiding policy, coherent action) as its default format at lean and full, plus a
  Playing-to-Win one-pager. Its honest core is a **tested negative**: no study measures whether writing a
  product strategy document improves product outcomes, and the bundle shows the search that establishes it
  rather than assuming either direction. Three further formats were researched and rejected under ADR 0028's
  rule, which is the first evidence that the rule discriminates rather than admitting everything.
  **It is also half the evidence the `default_format` backfill was waiting on**: format variation is not
  peculiar to `product-vision`.
- **`product-vision`**, the sixteenth bundle, the first `strategy-docs` member, and the first bundle to ship
  more than one format: canvas lean and full (the default), plus a narrative and a PR/FAQ at full only. Ten
  files rather than eight. A fourth shape, the positioning sentence, was researched and excluded on
  attribution grounds. Its example opens the Acme Analytics chain that runs down through the PRD to a
  regression test.
- **The research-log contract, now gated** by `tools/check-research-logs.py` (ADR 0029, built 2026-07-28).
  Every source in a checked log must carry a contiguous unique number, an identity, a URL or an explicit
  statement of why there is none, a tier, a retrieval status from the three-token enum, and a `Supports:`
  clause. All three numbered layouts are legal, because the contract is the rule and presentation is not.
  Covered by `tools/test-check-research-logs.py` (80 assertions, mutation-checked against seven deliberate
  breakages). **12 of 18 logs and 472 of 558 sources are gated**; the six table-layout logs are exempt by
  name with a measured reason printed on every run, and tracked as finding DF-4.
  **Building it disproved the finding it was built for:** the three logs ADR 0029 called status-less carry
  the contract in full, in a third numbered layout the original audit's regexes did not match. The ADR
  carries a dated correction rather than a silent edit.
  The honest-retrieval standard is this library's central quality claim, and until this landed nothing
  verified it: the requirement bound the research workflow's JSON schema, never the markdown that schema
  produces ([ADR 0029](docs/internal/decisions/0029-gate-the-research-log-contract-not-its-layout.md),
  finding DF-2). `Quotable:` and `Contested/time-bound:` remain optional, because the written standard says
  so.
- **Build-out documentation**: `docs/internal/buildout-specs.md` (the per-type spec sheet and progress
  tracker) and `docs/internal/bundle-pipeline.md` (the six-phase runbook, including the honest-retrieval
  standard and the adversarial four-lens review).

### Changed

- The gate grew from nine checks to **eleven** (adding check J, meta-schema validation, and check K, family
  contract conformance).
- Check A now rejects **any** undeclared `_template-*.md` file, and `bundle_files()` scans by pattern rather
  than by size vocabulary. Previously both iterated known size tokens, so a file such as
  `x_template-narrative-full.md` failed no check **and was read by no scan**, meaning it could ship without
  ever being checked for dashes, citations, or links (ADR 0028).
- The catalog's `phase` field was renamed to `stage`, to stop it colliding with the bundle metadata's own
  `phase` (TX-2).
- The README was restyled without changing its claims.

### Fixed

- **Three documentation-drift defects found while landing `business-case`**, each shipped by an earlier PR
  that updated a count without re-reading the prose around it. The README's headline statistics table had a
  fragment of **PR #46's own commit message** spliced into it ("strategy-docs member and the first bundle to
  ship more than one format"), leaving a sentence that never closed its parenthesis; `okrs` landed in PR #53
  with **no row in its family table** while the table's heading already claimed four bundles, and the prose
  still read "Three are built; `okrs` completes it"; and both `STATE.md` and `buildout-specs.md` still said
  the remaining work included **family-contract ratifications** after PR #65 adopted the last three. This is
  the defect class `check-counts.py` names in its own output: it compares markers and cannot read the
  sentences that quote them.
- `release-notes` gained a first-release mode, so the template no longer assumes a previous version exists
  (DF-1, template 0.1.1).
- The catalog's prose said "core 28-type must-have tier" against its own machine data's 27, in two places.
  Corrected with a dated note; the Tier-1 floor count and two stale gate counts were reconciled at the same
  time.
- `bug-report` research log entry [17] declared its retrieval status as `not retrieved` rather than the
  schema's enum token `not-retrieved`.
- `risk-register` research log entry [33] carried no URL. It is a print book, and the absence is now
  documented as deliberate rather than left looking like an omission.

## [0.1.0] - 2026-07-17

First tagged release. Status `beta`: gate-green and cited to raw sources, with zero fills by anyone
but the author.

### Added

- Six governed bundles across two families, eight files each, `template_version` 0.1.0:
  - `delivery-docs`: `prd`, `user-stories`, `acceptance-criteria`, `release-notes`. Their worked
    examples chain across one feature, so the family reads as one traceable set.
  - `decision-docs`: `rfc` (propose a decision) and `adr` (record it, in MADR v4).
- `tools/check-bundles.py`, the governance gate: nine structural checks per bundle. Eight are pure
  standard library; check G (frontmatter YAML) uses PyYAML and skips honestly when it is absent
  (ADR 0014).
- `tools/check-links.py`, the link gate: every relative link and in-page anchor across every tracked
  Markdown file must resolve, and no tracked file may link into `_local/` (ADR 0013).
- `tools/known-skills.txt`, the pinned skill-ID list that `pairs_with` is validated against.
- CI on every push and pull request, with `main` branch-protected on the gate.
- `templates/methodology.md` (v0.2.3): the authoring process, the citation standard, and the
  per-bundle Definition of Done.
- `atlas/atlas.html`: a self-contained interactive map of all 205 catalog types.
- A six-step consumer quickstart in the README.
- Fourteen decision records at `docs/internal/decisions/` in MADR v4.
- Apache-2.0 license.

### Changed

- Citation standard hardened after a full integrity pass (methodology 0.2.3, section 6): one entry per
  source, honest retrieval status, blocked and paywalled sources labeled in the reference itself, and
  print books labeled as such rather than hidden inside a combined entry carrying a sibling's URL.
- Gate widened from seven checks to nine: citations are now verified in both directions, heading
  nesting compares depth as well as text, the meta is scanned for unfilled placeholders, the history
  must document the version the meta claims, and `pairs_with` / `related_templates` must resolve.
- README claims reconciled against what is true (see Fixed).

### Fixed

- 28 citation defects across the four `delivery-docs` bundles, every one of which had been passing the
  gate green. Included two wrong dates (Gherkin as 2007 rather than 2008; a 2006 Cagan essay dated
  2007), two quotations from sources that could not be read (one paywalled, one unreachable), claims
  attributed to authors who do not make them, and uncited padding.
- README overclaims: deterministic agent selection (no such path exists), a family described as
  "complete" and "verified", a stale four-bundle list, and a `docs/decisions/` path that does not
  exist and is forbidden by the org's scaffolder.
- `tools/check-links.py` did not skip fenced code blocks, so a documented Markdown-link example was
  read as a real link.

### Known gaps

Named here because the release is `beta` and the gaps are the reason:

- **No machine-consumption path.** No metadata schema, so an agent cannot select a bundle
  deterministically.
- **Not installable or listable.** `npx skills add` clones this repo and installs nothing, and
  agentskills.io has no template resource type: both take exactly one unit, the skill, and this repo
  ships no `SKILL.md` (decisions D2 and D3, resolved 2026-07-17).
- **No efficacy evals.** Template quality is argued, not measured.
- **No real usage cycle.** Every filled artifact in the repo is an authored example.
- **The gate cannot check citation truth.** It proves a citation resolves, never that the source
  supports the claim. The 28 defects above were all invisible to it.

[Unreleased]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.31.0...HEAD
[0.31.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.30.1...v0.31.0
[0.30.1]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.30.0...v0.30.1
[0.30.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.29.0...v0.30.0
[0.29.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.28.1...v0.29.0
[0.28.1]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.28.0...v0.28.1
[0.28.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.27.0...v0.28.0
[0.27.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.26.0...v0.27.0
[0.26.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.25.0...v0.26.0
[0.25.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.24.0...v0.25.0
[0.24.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.23.0...v0.24.0
[0.23.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.22.1...v0.23.0
[0.22.1]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.22.0...v0.22.1
[0.22.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.21.0...v0.22.0
[0.21.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.20.1...v0.21.0
[0.20.1]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.20.0...v0.20.1
[0.20.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.19.0...v0.20.0
[0.19.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.18.0...v0.19.0
[0.18.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.17.0...v0.18.0
[0.17.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.15.0...v0.16.0
[0.15.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.14.0...v0.15.0
[0.14.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.11.2...v0.12.0
[0.11.2]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.11.1...v0.11.2
[0.11.1]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.11.0...v0.11.1
[0.11.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/product-on-purpose/product-lifecycle-templates/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/product-on-purpose/product-lifecycle-templates/releases/tag/v0.1.0

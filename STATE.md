# STATE

> **The single source of current truth for this repository.** Update this file in the same commit as any milestone exit, release, or status change.
>
> Plans and briefs are dated projections. Where they disagree with this file, **this file wins**.
>
> This file exists because of audit finding G-01: the implementation plan's progress table said "Not started" for all seven phases while two of them were demonstrably complete, and it went stale within a week of being written. A plan that lies about the tree is worse than no plan. The fix is not "remember to update the plan"; it is to have one short file that is cheap to keep honest and that outranks everything else.
<!-- counts: bundles=61, tier1=25, tier1remaining=2, statebuilt=61, statecandidate=152, stateoutofscope=2, commoncandidates=46, adrs=96, cisteps=35, checkk=174, checkformats=150, checklogs=123, logsgated=55, sourcesgated=2193 -->

**Last updated:** 2026-12-26 (**the disputed eval scenario keys, K1, are settled.** The blind review run's removals are
applied: 10 of the 30 probes and 4 of the 17 distractors. A probe score is now the share of a scenario's own probes, by
a protocol amendment the maintainer approved. K2, K3 and K4b still block a sixth run, which also needs a new smoke
run, because the judge's prompt and schema changed. Unreleased.)

The previous entry read: 2026-12-26 (**v0.31.0 tightens fill completion and ships the expanded eval harness**). The CLI and MCP now reject uppercase and mixed-case placeholders and unterminated guidance. The number of bundles and their variants stays the same. See [the release note](docs/releases/v0.31.0.md).

The previous entry read: 2026-12-25 (**`v0.30.1` removes the plugin's quality tier**, as a patch release cut from the
`v0.30.0` tag. `library.json` declares no tier and moves to Standard 0.18, and CI clones agent-skills-toolkit
v1.24.0. It checks the 13 core rules, with U4 kept as an error, plus the house rules G4, S3 and S8 that
`askit.config.json` names. The skills behave the same.)
The previous entry read: 2026-12-05 (**the efficacy eval harness is rebuilt as version 2**, by ADR 0096, which stays
proposed. Each writer and judge now receives its inputs inside its prompt, with no tools, no instruction files and
no advisor. A launcher starts each run from an empty folder, and a transcript check voids any run where an agent
received more. A smoke run passed that check on 2026-12-05. The check fails the September and October runs, rule
by rule, as the fix plan records. A sixth run also waits on four known problems the plan names K1 to K4, and the
maintainer kept the launch policy provisional until they are fixed. A blind review run that settles the disputed
scenario keys (K1) is built and held, unlaunched, for the maintainer's decisions in
[its plan](docs/internal/eval-blind-review-plan.md). *(Updated 2026-12-07: it ran once and was admitted, and its
rules remove 10 of the 30 probes. A later pull request changes the keys.)* Unreleased.)
The previous entry read: 2026-12-03 (**`v0.30.0` ships the two Strategyzer canvases**, `business-model-canvas` and
`value-proposition-canvas`, as a minor release that brings the library to 61 bundles. The release trigger run on
2026-12-02 printed no block, and each canvas's fill request loaded the fill skill on 5 of 5 runs. Strategyzer's
permission is still deferred, by ADR 0095. It also ships the `decision-docs` contract's corrected member list. No
MCP tool or install route changed.)
The previous entry read: 2026-12-02 (**`value-proposition-canvas` lands as the 61st bundle**, the seventh `discovery-docs` member at `phase: discover`, single size, catalog entry 215, by ADR 0095, closing #390. The skill descriptions gained the "Value Proposition Canvas" trigger, which needs the paid trigger run before the next release. Unreleased.)
The previous entry read: 2026-12-01 (**`business-model-canvas` lands as the 60th bundle**, the ninth `strategy-docs` member at `classification: utility`, single size, placed second in the chain before `lean-canvas` by ADR 0094, closing #389. Unreleased.)
The previous entry read: 2026-11-30 (**`v0.29.0` ships the four-skill split, by family group**, as a minor release
the maintainer approved on 2026-11-29. ADR 0093 is accepted with it. The release trigger run printed no block,
and its empty-folder data-dictionary request fell from 13 to 9 of 15, which the new rule reports. It also ships `user-research-plan` 0.2.0
and a fix that lets the trigger suite run from a checkout on a different drive from the temp folder. No MCP tool
or install route changed.)
The previous entry read: **the skills split into four, by family group, as ADR 0093 records**, in a pull
request the maintainer reads before it merges. `plt-fill-template` and `plt-grade-doc` keep the 28 product-group
types, and `plt-fill-engineering-doc` and `plt-grade-engineering-doc` take the 31 engineering-group types, so each
description has room again. The engineering pair is generated from the product pair. The trigger test blocked
this shape three times, every loss on two requests with an empty test folder; with the material pasted in, both
wordings scored 15 of 15. Those pasted requests now block, and the empty-folder pair reports. Unreleased.)
The previous entry read: **`user-research-plan` 0.2.0 carries the diary block ADR 0092 ruled**, as a
Diary Entries section in the full variant only. It asks when participants make an entry and the minimum entries
owed for the incentive, the two of NN/g's nine diary items with no other home. The guide gains rubric row 12.
Closes issue #368. Unreleased.)
The previous entry read: **the skill-trigger suite is in the repository**, at `evals/skill-triggers/`.
One command runs the test a description change needs, and its scorer blocks a release when a fragile request
drops 3 or more runs in 15. That completes the parts of ADR 0093 that hold whatever the split shape. The shape
still waits on its confirming test. Unreleased.)
The previous entry read: **both skill descriptions are now generated from the manifest.** Each bundle's
meta carries a required `trigger_name`, and `tools/gen-skill-descriptions.py` writes both descriptions from it and a
hand-chosen order table. The output matches the v0.28.1 text character for character, so no trigger moved. Two CI
steps check it, making 34. ADR 0093 records the design and stays proposed until a confirming test picks the split
shape. Unreleased.)
The previous entry read: **`v0.28.1` ships both skill descriptions naming competitive analysis**, as a
patch the maintainer approved on 2026-11-26. Three names shorten to fit the cap, after a trigger test the
maintainer approved on 2026-11-25. The descriptions measure 1,013 and 1,021 characters, so the next bundle
meets the cap again. No bundle, template, MCP tool or install route changed.)
The previous entry read: **both skill descriptions now name competitive analysis**, after a trigger test
the maintainer approved on 2026-11-25. Not released yet.)
The previous entry read: **`v0.28.0` ships `competitive-analysis`, the 59th bundle**, as a minor release
the maintainer approved on 2026-11-25. The bundle is at 0.1.1 after a Codex review's verified findings, and the
`strategy-docs` contract is at 0.5.1, which the maintainer accepted on 2026-11-24. Neither skill's description
names competitive analysis yet, because both sit at the 1,024-character cap and which trigger or phrase gives way
is the maintainer's call. No MCP tool or install route changed.)
The previous entry read: **`v0.27.0` ships `design-principles` and `product-principles`, the 57th and 58th
bundles**, as a minor release the maintainer approved on 2026-11-22. Both bundles are at 0.1.1 after a Codex
review's verified findings. Both skills now name design or product principles, with no trigger removed. No MCP
tool or install route changed.)
The previous entry read: **`product-principles` lands as the 58th bundle**, the tenth
`standing-standards` member, by [ADR 0090](docs/internal/decisions/0090-product-principles-joins-standing-standards-as-a-foundation.md).
It ships one size, `lean`, carries catalog entry 214, and closes issue #360. The same pull request bumps
`product-strategy` to 0.1.1, because its one-pager's Product Principles guidance now points at the new
bundle. No release yet.)
The previous entry read: **`design-principles` lands as the 57th bundle**, the ninth
`standing-standards` member, by [ADR 0089](docs/internal/decisions/0089-design-principles-joins-standing-standards-as-a-foundation.md),
accepted 2026-11-14 after the maintainer read the contract change. It ships one size, `lean`, carries catalog
entry 213, and closes issue #359. No release yet.)
The previous entry read: **`v0.26.0` ships `platform-device-support-matrix`, the 56th bundle**, as a minor
release the maintainer approved on 2026-11-13. Both skills now name a browser or device support matrix, with no
trigger removed. Several counts outside the gated markers were corrected. No MCP tool or install route changed.)
The previous entry read: **`platform-device-support-matrix` lands as the 56th bundle**, the eighth
`standing-standards` member, by [ADR 0088](docs/internal/decisions/0088-platform-device-support-matrix-joins-standing-standards-as-a-foundation.md),
accepted 2026-11-09 after the maintainer read the contract change. It ships one size, `lean`, carries catalog
entry 212, the first new catalog row since 211, and closes issue #353. The four-lens review corrected the research
log's reading of GOV.UK's review history, and ADR 0088 carries a dated note on it. No release yet.)
The previous entry read: **`product-discovery-plan` (#331) is declined, for now**, by
[ADR 0087](docs/internal/decisions/0087-product-discovery-plan-is-declined.md), after reads of Cagan's later books and Torres's
*Continuous Discovery Habits*. The `project-brief` guide gains a paragraph on a brief for a discovery effort. Every
candidate admission sweep 7 judged is now ruled on. No release yet.)
The previous entry read: **`v0.25.0` ships `requirements-traceability-matrix`, the 55th bundle**, as a minor
release the maintainer approved on 2026-11-07. Both skills now name the traceability matrix, with no trigger
removed. No MCP tool or install route changed.)
The previous entry read: **The requirements traceability matrix's build-cost report is published**:
$10.92 at API list rates for the usual 15 agents, all on Sonnet 5.5. Sonnet 5.5 reads cache at half Sonnet 5's
price, so that dollar figure is not directly comparable with earlier Sonnet builds; the weighted total is. The
report generator's price table gained Sonnet 5.5, and every row was re-checked against the source that day.
The maintainer accepted, on delegation, the reading that decision D4 (Tier-3 regulated content) does not reach
the bundle. No release yet.)
The previous entry read: **`requirements-traceability-matrix` lands as the 55th bundle**, the eighth `governance-docs` member and the
first built Tier 3 type, by [ADR 0084](docs/internal/decisions/0084-requirements-traceability-matrix-joins-governance-docs-as-an-eighth-member.md). It carries catalog entry 37 and closes issue
#261 (bundle: requirements-traceability-matrix). It states no regulation's requirements, so this library reads decision D4
(Tier-3 regulated content) as not reaching it, and ADR 0084 records that reading. No release yet.)
The previous entry read: **The Lean UX Canvas's build-cost report is published**: $17.52 at API list
rates for the usual 15 agents, all on Sonnet. The report generator had billed admission sweep 7, a run that
judged five candidates, to `lean-ux-canvas`; a run whose labels name two or more candidates now counts toward
no build, and no other report changed. No release yet.)
The previous entry read: **`v0.24.0` ships `lean-ux-canvas` and `lean-canvas`, the 53rd and 54th
bundles**, as a minor release the maintainer directed on 2026-10-30. Both skills now name both canvases, the
template chooser lists all 54 bundles, and the Lean Canvas's build-cost report is published: $22.96 at API
list rates for 16 agents. The Lean UX Canvas's report is held back, because the generator counted an earlier
admission sweep into it. No MCP tool or install route changed.)
The previous entry read: **`lean-canvas` lands as the 54th bundle**, built the same day its spec
was admitted, by [ADR 0083](docs/internal/decisions/0083-lean-canvas-joins-strategy-docs-as-a-seventh-member.md). It
joins `strategy-docs` at `classification: utility`, second in the chain between `product-vision` and
`product-strategy`, so the family now has seven members, all built. It carries catalog entry 5, and closes issue
#337 (bundle: lean-canvas). No release yet.)
The previous entry read: **`lean-ux-canvas` lands as the 53rd bundle**, built the same day its spec
was admitted, by [ADR 0082](docs/internal/decisions/0082-lean-ux-canvas-joins-discovery-docs-at-discover.md). It
joins `discovery-docs` at `phase: discover`, the family's second bounded cadence exception (`design-brief` holds
the first), so the family now has six members, all built. It carries catalog entry 211, so the researched catalog
counts 211 types, and closes issue #330 (bundle: lean-ux-canvas). Ash Maurya's Lean Canvas (#337, catalog entry 5)
remains specced and admitted but not yet built. No release yet.)
The previous entry read: **Two canvases are specced and admitted, at the maintainer's request.** Jeff
Gothelf's Lean UX Canvas (#330) would join `discovery-docs` at `phase: discover` by ADR 0082, with a second bounded
exception to the family's cadence clause. Ash Maurya's Lean Canvas (#337, catalog entry 5) would join
`strategy-docs` at `classification: utility` by ADR 0083. Both records amend a family contract,
and the maintainer accepted both after reading the diffs, then ruled every spec choice as recommended. Both types carry priority P2 and are queued to build. No bundle or catalog row was added. Not in
any release yet.)
The previous entry read: **`v0.23.0` ships `user-research-report`, the 52nd bundle**, as a minor release
the maintainer directed on 2026-10-29. It completes `research-docs`, so every one of the eleven families has all
its founding members built. The release also carries the family contract at 0.1.1, the skills' trigger lists
naming a user research report, and the bundle's build-cost report: $38.54 at API list rates for 23 agents, all on
Sonnet. The MCP server now addresses 103 template variants. No MCP tool or install route changed.)
The previous entry read: **`user-research-report` lands as the 52nd bundle and the second `research-docs`
member**, at `phase: discover`, built through the `build-bundle` workflow on the maintainer's go of 2026-10-27.
It ships lean and full, carries catalog entry 18, and closes issue #317 (bundle: user-research-report). Both
founding members of `research-docs` are now built, so all eleven families are complete. The family contract moves
to 0.1.1: its Members line records the report, and two dated notes give Gilad's and NN/g's qualifiers on lines the
contract quotes. The spec section gains dated notes on ten places the build's research weakens. Not in any release
yet.)
The previous entry read: **`v0.22.1` pins Standard 0.17**, as a patch release the maintainer directed on
2026-10-29. `library.json` moves from Standard 0.12 to 0.17, `INDEX.md` is regenerated, and the CI conformance
gate clones agent-skills-toolkit v1.22.0 instead of v1.10.0. The toolkit grades this plugin Gold at 0.17 with 0
errors and 0 warnings. No bundle changed.
The previous entry read: **`v0.22.0` ships `user-research-plan`, the 51st bundle**, as a minor release the
maintainer directed on 2026-10-26. It also carries the `research-docs` family (ADR 0081), catalog entry 210, and
the skills' trigger lists naming a design brief and a user research plan. Three changes merged on 2026-10-26 ship
with it. The fifth efficacy run is published: void on discrimination, with a matched held-out gap of -0.30
(-0.61 to -0.04) on criteria selected for absence. Eight bundles take seven sourced proposals from the
2026-10-23 resource crawl, each one patch version up. The build runbook gains a terms-of-use rule, under which
14 excluded sites are read only by hand. The research-log check now gates 1,869 sources.)
The previous entry read: **`user-research-plan` lands as the 51st bundle and the first `research-docs`
member**, at `phase: discover`, built through the `build-bundle` workflow on the maintainer's go of 2026-10-24. It
ships lean and full, carries catalog entry 210, whose size moves from S to S/M, and closes issue #316 (bundle:
user-research-plan). The library now has eleven families, and `research-docs` has one of its two members built.
The spec section gains dated notes on six sentences the build's research weakens. Not in any release yet.)
The previous entry read: **The user research plan and the user research report are specced.** One section
of the internal spec page sets both `research-docs` members, each in two sizes, with examples that plan and
report the 2026-05 Reporting friction study. The maintainer took all ten of the spec's recommendations, and the
plan is built first. No bundle, catalog row or ADR was added, so every count stays as it was. Not in any release
yet.)
The previous entry read: **ADR 0081 adopts `research-docs`, an eleventh family contract, for the user
research plan and the user research report.** An admission sweep admitted entry 18, the user research report, and
both types gained build-candidate issues, #316 and #317. No existing contract admitted
either type. The maintainer read the contract diff and accepted it the same day. Its check K entry is latent until a member
lands. Both issues carry priority P2. Entry 18
gains the alias "usability test report". No bundle was added. Not in any release yet.)
The previous entry read: **The user research plan becomes catalog entry 210, and the catalog counts 210
types.** An admission sweep found the user research plan and the usability test plan to be one type, and the
maintainer agreed on 2026-10-23, keeping "usability test plan" as an alias. The row is a Tier 2 candidate with no
family and no build-candidate issue yet. No bundle was added. Not in any release yet.)
The previous entry read: **`v0.21.0` ships `design-brief`, the 50th bundle**, as a minor release the
maintainer directed on 2026-10-22. It also carries catalog entries 208 and 209, the maintainer's confirmation of
ADRs 0079 and 0080, the parked opportunity statement, and the build-report fix that stops billing a bundle's
spec work to its build. Two counts were corrected at release: the MCP server addresses 99 template variants,
not 97, and the README counts twenty-five Tier-2 types, not twenty-four.)
The previous entry read: **`design-brief` lands as the 50th bundle, the fifth `discovery-docs` member and
the second at `define`**, built through the `build-bundle` workflow on the maintainer's go of 2026-10-22. It
ships lean and full, carries catalog entry 209, and closes issue #294 (bundle: design-brief). The catalog
counts 209 types, and `define` now holds two bundles. `project-brief` gains a dated routing note, with its
version unchanged. Not in any release yet.)
The previous entry read: **The maintainer confirms ADRs 0079 and 0080, parks the opportunity statement,
and records Cagan's Product Opportunity Assessment as catalog entry 208**, in a walk on 2026-10-22.
`problem-statement`'s guide gains a paragraph for a net-new initiative, and its template moves to 0.1.2.
The catalog counts 208 types, and the design brief's planned row becomes entry 209. No bundle was added.
Not in any release yet.)
The previous entry read: **`v0.20.1` ships as a patch with no new bundle**, as the maintainer directed on
2026-10-22. It carries the `problem-statement` alias change, catalog entry 207, the design brief's spec with
ADR 0079, and ADR 0080. Both records were accepted on the maintainer's delegation. Issue #294 (bundle:
design-brief) is relabelled `status:queued` and `family:discovery-docs`, and its build needs its own go.)
The previous entry read: **ADR 0080 adds a fifth admission check: does a software, UX or technology
team write or use the document.** It is recorded as a dated note on ADR 0030, and the maintainer accepted it
the same day on delegation. No bundle, catalog row or contract changed, and the ADR count moves to 80. Not in
any release yet.)
The previous entry read: **The design brief is specced, and ADR 0079 moves `discovery-docs` to 0.5.0.**
The spec admits `design-brief` at `phase: define`, in the Design Council's concept-handoff sense, in two sizes
by the maintainer's ruling. The maintainer accepted the amendment the same day on delegation, without a read of
the contract diff. No bundle or catalog row
was added, so the counts stay at 49 bundles and 207 types, and the ADR count moves to 79. Not in any release
yet.)
The previous entry read: **The opportunity statement becomes catalog entry 207, and the catalog counts
207 types.** The `problem-statement` change for decision sitting items D6 and D9 removed "opportunity
statement" from that bundle's aliases, added "point of view statement", and moved the template to 0.1.1.
No bundle was added, so the bundle count stays at 49. Not in any release yet.)
The previous entry read: **`v0.20.0` ships `test-strategy` and `positioning-statement`, the 48th
and 49th bundles**, as a minor release the maintainer directed on 2026-10-21. It also carries the build-report
fix: the generator now counts the agents a build runs through the Agent tool, when the same session built
that bundle in a workflow, so the two new reports read $35.11 and $30.25 at API list rates. The maintainer
confirmed ADRs 0070, 0074, 0075, 0076 and 0078, accepted on delegation, in one batch the same day.)
The previous entry read: **`positioning-statement` becomes the 49th bundle and the sixth
`strategy-docs` member**, by
[ADR 0076](docs/internal/decisions/0076-positioning-statement-joins-strategy-docs-as-a-sixth-member.md), at
`classification: foundation`, placed third in the chain between `product-strategy` and
`north-star-metrics`. It is the internal, present-tense record of how this product stands against a named
alternative, for a specific target customer, now: not the vision (future-facing), not messaging (built on
top of this once it is settled), and not a battlecard or a positioning map. It ships in one size, lean,
carrying Purpose and Boundary, The Statement, The Components, Why This Positioning, and When We Revisit It.
The research log records 59 sources and 297 quotations, each checked against the source's raw text.
Catalog entry 13 drops the alias "positioning map", corrects the named source so it no longer credits
Geoffrey Moore (whose "for/who/that" wording no research pass could locate inside *Crossing the Chasm*
itself), and sets the owner to "PMM / PM". Not in any release yet.)
The previous entry read: **`test-strategy` becomes the 48th bundle and the seventh
`standing-standards` member**, by
[ADR 0075](docs/internal/decisions/0075-test-strategy-joins-standing-standards-as-a-foundation.md), at
`classification: foundation`. It is the standing document that sets the default testing approach for every
project inside one organization or program: which levels, types, tools and environments apply by default,
and the rule by which each project's own test plan either follows that default or states a reasoned
deviation. It ships in one size, lean, carrying Purpose and Scope, Test Levels and Types, Standard Tooling
and Environments, Governance and Policy Alignment, How Project Test Plans Inherit or Deviate, Roles and
Responsibilities Across Projects, and Review Trigger. The research log records 43 sources and 291
quotations, each checked against the source's raw text. Catalog entry 103 now ships lean only, reads its
purpose as organization-or-program scope rather than organization-wide-only, and carries the alias
"organizational test strategy" in place of "QA strategy" and "test approach". Not in any release yet.)
The previous entry read: **`trade-study` becomes the 47th bundle and the fifth `decision-docs`
member**, admitted with no contract change under
[ADR 0022](docs/internal/decisions/0022-adopt-decision-docs-family-contract.md)'s consequence for a further
member that keeps the family's phase and size shape. It compares named technical alternatives against
weighted criteria, scores a do-nothing baseline, and records the recommendation the comparison supports;
the decision itself is recorded elsewhere, normally in an ADR. Lean carries Problem and Decision Framing,
Criteria and Weights, Alternatives, Scoring Matrix and Recommendation; full adds Sensitivity Analysis, Risk
and Benefit, Dissent or Independent Review, and References. The research log records 31 sources and 263
quotations, each checked against the source's raw text. Catalog entry 66 now ships lean and full, names
RFC and SDD as relationships, and drops an unread BABOK citation. The same change fixes check E, which had
cut this bundle's companion body at line 289 of 617. Not in any release yet.)
The previous entry read: **`use-case-specification` becomes the 46th bundle and the tenth
`delivery-docs` member**, by [ADR 0072](docs/internal/decisions/0072-use-case-specification-joins-delivery-docs.md). It writes down, for one primary
actor and one goal, a numbered main success scenario plus the alternative and exception paths that branch
off it. Lean is Cockburn's casual form in coverage, with one line of prose for each known deviation; full is
his fully dressed form, adding Scope and Level, Stakeholders and Interests, Extensions, Related Information,
and Open Issues and Schedule. The research log records 27 sources and 238 quotations, each checked against
the source's raw text. Catalog entry 35 now reads methodology-agnostic, in lean and full, with User Story as
its relationship, and the user stories guide's routing sentence now links to it. Not in any release yet.)
The previous entry read: **`v0.18.0` ships `data-dictionary`, the 45th bundle**, as a minor
release the maintainer directed on 2026-10-15. It also carries both skill descriptions naming every built
document type, the release process's three-audience documentation check, and the GitHub release pages
corrected to open without raw frontmatter.)
The previous entry read: **`data-dictionary` becomes the 45th bundle and the seventh
`governance-docs` member**, by
[ADR 0073](docs/internal/decisions/0073-data-dictionary-joins-governance-docs-as-a-seventh-member.md), at
`classification: utility`. It is the standing reference to what the fields of a dataset or table mean,
so that different teams compute the same number from them. Each table opens with its grain and key, and
each field row carries its type and nullability, definition, allowed values and missing codes, source,
sensitivity and owner; full adds dataset metadata, relationships, validation rules, and review and
sign-off. The boundary with the tracking plan is drawn on subject, and the boundary with the KPI
dashboard's metric formulas is labelled the library's own position, because three sources put formulas
inside a data dictionary. The research log records 46 sources and 333 quotations, each checked against
the source's raw text. Catalog entry 141 now states field meaning as its purpose, with "codebook" as its
alias, and the tracking plan gains the alias "event dictionary". Not in any release yet.)
The previous entry read: **`v0.17.0` ships `north-star-metrics` and `business-continuity-plan`,
the 43rd and 44th bundles**, as a minor release the maintainer directed on 2026-10-15. It also carries
the specs for `trade-study`, `use-case-specification` and `data-dictionary`, ADRs 0070 to 0074,
admission sweep 6, and the preamble wording fix in five family contracts.)
The previous entry read: **`business-continuity-plan` becomes the 44th bundle and the sixth
`standing-standards` member**, by
[ADR 0071](docs/internal/decisions/0071-business-continuity-plan-joins-standing-standards-as-a-tool.md),
at `classification: tool`. It is the standing plan that keeps an organization's critical business
processes going through a significant disruption. It names who may activate the plan, each critical
process's recovery objectives and manual workaround, the activation sequence, and how the plan is
exercised and kept current. Lean points to a separate disaster recovery plan; full carries Disaster
Recovery as its own section, structured on California's SIMM 5325-A. The research log records 32
sources and 296 quotations, each checked against the source's raw text. Catalog entry 135 now carries
sourced aliases, contents and methodology, and the runbook and production readiness review entries name
it as a relationship. Not in any release yet.)
The previous entry read: **`north-star-metrics` becomes the 43rd bundle and the fifth
`strategy-docs` member**, by
[ADR 0070](docs/internal/decisions/0070-north-star-metrics-joins-strategy-docs-as-a-fifth-member.md).
It is the document that names the one metric showing customers get the value the strategy promises,
says why that metric, and names the input metrics a team can move; the formula and targets belong to
`kpi-dashboard`, not to this bundle. It sits third in the `strategy-docs` chain, between
`product-strategy` and `product-roadmap`. Classification `foundation`, catalog entry 8. Not in any
release yet.)
The previous entry read: **`v0.16.0` ships `experiment-design-doc`, `experiment-readout`,
`tracking-plan` and `problem-statement`, the 39th to 42nd bundles**, as a minor release the maintainer
directed on 2026-10-11. It also carries the `experimentation-docs` family contract, ADRs 0066 to 0069,
the site build as a second required check on `main`, and corrected catalog entries 140 and 143.)
The previous entry read: **`problem-statement` becomes the 42nd bundle, the fourth `discovery-docs`
member and the library's first `phase: define` bundle**, by
[ADR 0069](docs/internal/decisions/0069-problem-statement-joins-discovery-docs.md), under
[ADR 0068](docs/internal/decisions/0068-define-means-problem-framing.md)'s reading that `define` means
problem framing. It says which problem is worth solving, who has it, and the evidence that it is real,
before anyone names a solution. It also names who decides whether to pursue it, and by when. It ships lean
and full by the maintainer's ruling. The full variant adds four sections that recur in the sectioned forms
its research read. The research log records 43 sources and 264 quotations, each checked against the
source's raw text. A gap-fill pass after drafting found constraints labelled in engineering-design sources;
the bundle routes them to `project-brief`, and one engineering paper dissents. The example is dated
2026-01-09 and frames the problem that the project brief and business case later answer. Catalog entry 206
is new, so the catalog now counts 206 types. Not in any release yet.)
The previous entry read: **`experiment-readout` and `tracking-plan` become the 40th and 41st
bundles**: the readout completes `experimentation-docs`, by
[ADR 0066](docs/internal/decisions/0066-adopt-experimentation-docs-family-contract.md), and the tracking
plan is the sixth `governance-docs` member, by
[ADR 0067](docs/internal/decisions/0067-tracking-plan-joins-governance-docs-as-a-sixth-member.md). The
readout reports one concluded test against the plan its design doc fixed: what ran, the results with their
uncertainty, the validity checks, and the decision with its owner, including what a null result rules out
and what it does not. Its example reports the design doc's own Saved Views test as a null with the point
estimate above control, and says which of the design doc's two disagreeing commitments governs the
decision. The tracking plan is the standing catalog of the analytics events a product records, with why
each is collected, where it comes from, who owns it and whether it is still live; it stands upstream of
the KPI dashboard. Every quotation in both research logs was checked against the source's raw text. The
research corrected both specs in dated notes, among them Eppo's metric columns and Twilio Segment's fourth
column, both now read verbatim. Not in any release yet.)
The previous entry read: **`experiment-design-doc` becomes the 39th bundle and the first
`experimentation-docs` member**, by [ADR 0066](docs/internal/decisions/0066-adopt-experimentation-docs-family-contract.md).
It is the plan for one experiment, fixed before the test runs: a falsifiable hypothesis, the population and
how it is split, the primary and guardrail metrics with their baselines, the minimum detectable effect and
the sample size or duration it implies, and a decision rule with an action for a win, a null result and a
guardrail breach. Its research drew on three lineages: product experimentation vendors, academic
preregistration and UK public-sector evaluation. It corrected the spec in four dated notes covering five
points. The Atlassian template's order is now read in raw text, GrowthBook's skills repository is
MIT-licensed, OSF's help article is offered under CC0, OSF names no default template, and the OKRs period
sits at line 4. The worked example sizes its test against roughly 230 accounts (illustrative) and shows the
arithmetic, which puts the smallest lift it is sized to detect at about 18 points. Every quotation in the
research log was checked against the source's raw text. Not in any release yet.)
The previous entry read: **`v0.15.0` ships `change-log`, `production-readiness-review` and
`project-brief`, the 36th to 38th bundles**, as a minor release the maintainer directed on 2026-09-30. It
also carries the shared examples' corrected 2.4.0 release date, build-cost reports that count only build
agents, and catalog 71's rewrite.
The previous entry read: **`project-brief` becomes the 38th bundle and the third `discovery-docs`
member**, by [ADR 0063](docs/internal/decisions/0063-project-brief-reopens-discovery-docs.md).
It is the short document that asks a named approver for authority to start finding out whether and how to
proceed, before anyone commits to building anything: the mandate, measurable objectives, a named list of
exclusions, an outline justification with an illustrative estimate of time and cost, and the decision
requested. It builds the lightweight PRINCE2 and UK government sense of the name and names the heavier NSW
Health, Treasury Board of Canada and Irish NTA sense as out of scope. Its research corrected the spec in
three dated notes covering seven points. GovS 002 has no glossary entry for the term. Decision Requested and
Project Approach are sourced rather than the library's own position. An outline estimate of time and cost
belongs inside the justification. And the example may not cite the prototype's 71 percent result, which no
document dates before the brief. `business-case`'s example carries a dated correction, because the brief
now precedes it. Every quotation in the research log was checked against the source's raw text. Not in any
release yet.)
The previous entry read: **`production-readiness-review` becomes the 37th bundle and the fifth
`standing-standards` member**, by [ADR 0062](docs/internal/decisions/0062-production-readiness-review-joins-standing-standards-as-a-tool.md).
It is the standing checklist a service is reviewed against before the team that will carry its pager
takes it on: each criterion answered with evidence, every not-applicable item given a reason, and an
outcome of Ready, Ready with conditions or Not ready, a vocabulary taken from one practitioner guide and
labelled as that guide's. Its research corrected the spec in three places. Adopters run the review
before a service's first production traffic, so the boundary with `launch-coordination-checklist` rests
on the object reviewed, not on trigger and timing; one source does publish an outcome vocabulary; and
the sourced failure modes number eight, not three. Every quotation in the research log was checked
against the source's raw text. Not in any release yet.
The previous entry read: **`change-log` becomes the 36th bundle and the fifth `governance-docs`
member**, by [ADR 0061](docs/internal/decisions/0061-change-log-joins-governance-docs-as-a-fifth-member.md).
It is the standing register behind `change-request`: one row per request, rejected and postponed ones
included, with the decision kept apart from the status, and a full-size Cumulative Effect section that the
gap question added. Its research found that `change-request` had read an HHS template as merging the
request form and the log; HHS shares one field list and keeps two documents, and that bundle now carries
dated corrections in seven places. It also found that `tools/source-cache.py` could exit with the miss code
on a cached page and store piped text garbled on Windows, which is fixed. Every quotation in the research
log was checked against the source's raw text. Not in any release yet.
The previous entry read: **`v0.14.0` ships `announcement-internal-comms` and `change-request`, the 34th
and 35th bundles**, as a minor release the maintainer directed the same evening they merged. It also carries
the finish of ADR 0055, the last "nobody but the author has filled a template" lines retired from live
surfaces, and the catalog corrections for both new types.
The previous entry read: **`announcement-internal-comms` and `change-request` become the 34th and 35th
bundles, both `delivery-docs` members.** The internal announcement goes to `delivery-docs`, not the
`communication-docs` family that forecast it, by [ADR 0059](docs/internal/decisions/0059-announcement-internal-comms-joins-delivery-docs.md);
the change request fitted no family contract as written, so [ADR 0060](docs/internal/decisions/0060-change-request-joins-delivery-docs.md)
widened `delivery-docs`' membership test with the verb "changes", the first admission here that widens a
test rather than applying one. The maintainer read the contract diff before either was built. **The
announcement is admitted on vendor and practitioner sources only**, and says so; the change request serves
the project and product baseline sense, with IT service change as its named neighbour. Every quotation in
both research logs was checked against the source's raw text. After both reviews, the main loop found that
the templates' GOOD examples reused the worked example's own scenario, which no lens flagged and no gate
catches; both were rewritten. Not in
any release yet.
The previous entry read: **`v0.13.0` ships `issue-log` and `definition-of-ready`, the 32nd and 33rd
bundles.** One minor release carrying two bundles, as the maintainer asked, rather than one release per
bundle. Beside them: a documentation audit run after the 33rd bundle landed (seven auditors, twelve
findings fixed, two rejected on the ADRs that settled them), a security page that had said the repository
runs no server, and release step 7's forward-prose grep widened to catch "forthcoming". The build
workflow gained a single-size mode, and the definition of ready was the first bundle drafted through it.
The previous entry read: **`definition-of-ready` becomes the 33rd bundle and the fourth
`standing-standards` member**, by [ADR 0058](docs/internal/decisions/0058-definition-of-ready-joins-standing-standards-as-a-foundation.md),
held as proposed until the maintainer confirmed the type the same day. **A bundle for a type the library's
own siblings argue about**: its sources run from "keep it small" to "do not keep one", neither the Scrum
Guide nor SAFe's glossary names it, and the bundle treats keeping none as a legitimate outcome. Single size,
because no source read argues for a bigger one and the ones that address its size argue for a smaller
one. The first bundle drafted through the build workflow's new single-size mode. Not in any release yet.
The previous entry read: **`issue-log` becomes the 32nd bundle and the fourth `governance-docs`
member**, by [ADR 0057](docs/internal/decisions/0057-issue-log-joins-governance-docs-as-a-fourth-member.md).
The library had routed readers to an issue log from two shipped bundles without shipping one. **Its admission
base is the widest of any Tier-2 type**: PMI, APM, PRINCE2 and the European Commission's PM² guide define it
by name, and PM² publishes its field list under CC BY 4.0. The sources disagree on what an issue *is*, so the
template makes a team state its threshold. **Every quotation in its research log was checked against the
source's raw text**, and the check caught a research dimension that had misreported PM²'s own field list. The
review's chaining lens, fixed in `v0.12.0` to read sibling examples, found six places where the new example
disagreed with them on its first run. Not in any release yet.
The previous entry read: **`v0.12.0` ships `launch-coordination-checklist`, the 31st bundle.** A
minor release carrying the bundle merged on 2026-09-22 and nothing else of substance: version fields, the
changelog promoted with two entries it had been missing (the bundle's spec and the chaining-lens fix), and
the release note filled from the library's own `release-notes` template.
The previous entry read: **`launch-coordination-checklist` becomes the 31st bundle, and the first
build measured end to end at `high` confidence.** The third `standing-standards` member, admitted on a
retrieval rather than a prior: Google's SRE book publishes an appendix titled "Launch Coordination
Checklist", and its chapter on launches records one engineer running 350 launches through that one list,
which settles the family's membership question from the type's own origin. The appendix is licensed
CC BY-NC-ND, so the bundle teaches the practice around it and adapts none of its items. **Every research
quotation was checked against the source's raw text, and 19 of 193 were not there.** The build cost
**$14.22 at API list rates**, all 15 agents on Sonnet, and answered the open question about the measured
builds' Opus drafting: those builds never ran the committed workflow at all.
The previous entry read: **`v0.11.2`: the build-cost reports `v0.11.0` shipped counted every
API response two to three times, and are corrected.** The harness writes one transcript record per
content block of a response, each repeating the response's whole `usage` block, and the generator
summed records. Re-ingested from the same transcripts with the same attribution, a whole bundle build
costs **about 10M to 12M weighted token-equivalents, or $33 to $41 at API list rates**, not 21M to
25M, and every report now carries a list-price figure per model beside the weighted unit. **Drafting
is still the largest stage**; the claim that the review costs under half of research was not true and
is withdrawn. Nothing caught it: the gate verifies the index against the reports and never the
reports against their transcripts, which is exactly the weakness
[ADR 0056](docs/internal/decisions/0056-build-cost-is-measured-and-ingestion-is-separate-from-verification.md)
accepted, and which a dated Correction in that record now prices.
The previous entry read: **`v0.11.0`: what a bundle costs to build is measured rather than
estimated.** Two documents stated a per-bundle cost, disagreed with each other, and neither cited a
measurement; the harness had been writing a full `usage` block on every subagent turn since the
beginning and nothing had ever read one. *(Its figures, "21M to 25M weighted token-equivalents" and
"wrong by 20 to 30 times", are the ones corrected above; against the old 0.6M-1M estimates the
corrected multiple is roughly 10 to 20.)* **Drafting rather than the research fan-out is the largest
single stage**, which is the opposite of what the runbook asserted. 22 reports backfilled into
[`bundle-builds/`](bundle-builds/), generated and gated like
every other artifact here, with one deliberate weakness stated rather than implied
([ADR 0056](docs/internal/decisions/0056-build-cost-is-measured-and-ingestion-is-separate-from-verification.md)):
**the CI gate checks an index it can re-derive and never the reports it cannot**, because the
transcripts they come from are machine-local and absent on the runner. Every workflow agent label now
carries its bundle type, so a subagent identifies itself instead of being inferred from its own
prompt. **The recurring shape held again**: four stale claims were found while verifying, including
this file reporting twenty-seven bundles under the heading "Built and true today" when its own gated
marker nine lines above said thirty, the third instance of that defect in that one table.
The previous entry read: **`v0.9.0` and `v0.10.0`, on one day.** `v0.9.0` gave the library a
**website**: all 30 bundles readable at
<https://product-on-purpose.github.io/product-lifecycle-templates/>, generated from the tree with
nothing hand-listed, and five guards running **between `astro build` and the upload** so the artifact
that is checked is the artifact that ships. `v0.10.0` fixed an MCP server that **could not start from
a `git clone` and had not since it shipped** - `.mcp.json` used a variable Claude Code sets only for
plugin installs - and gave all five tools a uniform `{ok, data?, error?}` envelope returned as typed
`structuredContent` ([ADR 0054](docs/internal/decisions/0054-the-mcp-server-returns-a-uniform-envelope.md)),
a breaking wire change taken while nothing external calls it.
[ADR 0053](docs/internal/decisions/0053-launch-coordination-checklist-joins-standing-standards-as-a-tool.md)
assigned `launch-coordination-checklist` to `standing-standards`, unblocking its spec.
[ADR 0055](docs/internal/decisions/0055-retire-the-zero-fills-disclosure.md) **retired the zero-fills
disclosure and kept the ban on calling a bundle proven**; no bundle was promoted and all 30 remain
`beta`. **Both defects fixed this week were invisible to green checks for the same reason**: each was
verified through a path no real caller uses - the server proven by a script that bypassed its config,
the envelope designed against an in-process spike that skipped the validation a real client performs.
The previous entry read: **`v0.8.0`: the library grows to 30 bundles, and for the first time it publishes the reasoning that let each one in.** Three Tier-2 types built - `spike-report`, `project-milestone-retrospective`, `test-summary-report` - and a fourth, `pi-release-retrospective`, **refused on its own evidence** ([ADR 0049](docs/internal/decisions/0049-pi-release-retrospective-fails-the-admission-test.md)): SAFe's own facilitator guide names the outputs as backlog items and no document. Two of the three that shipped **teach a dispute rather than a settled practice**, because their research said they must. [ADR 0048](docs/internal/decisions/0048-one-named-source-clears-the-admission-test.md) settles that one named source admits a type; [ADR 0050](docs/internal/decisions/0050-qa-docs-admits-a-fourth-member.md) settles that a family contract's exclusion clause governs a candidate where its role list disagrees. **The adversarial reviews behind these three bundles found two fabricated quotations, one invented publication date and eleven overstatements, every one of them behind a green gate** - and about half originated in synthesis rather than drafting, which is the honest read on where this pipeline needs checking most. All 30 bundles remain `beta`.)


---

## Built and true today

| What | State |
|---|---|
| **Bundles** | **Sixty-one bundles: all 25 templatable Tier-1 types, plus thirty-five Tier-2 types and one Tier-3 type (`requirements-traceability-matrix`, catalog 37, built 2026-11-06)**, `rfc` (catalog 48, `must_have: false`, built early as the third `decision-docs` member), `epic` (catalog 31, built 2026-09-02, the first bundle built under the maintainer-preference order of [ADR 0041](docs/internal/decisions/0041-maintainer-preference-sets-the-build-order.md) and admitted to its family by [ADR 0042](docs/internal/decisions/0042-epic-joins-delivery-docs.md)), `spike-report`, `project-milestone-retrospective` and `test-summary-report` (all three shipped in v0.8.0), `launch-coordination-checklist` (catalog 126, built 2026-09-22, the third `standing-standards` member by [ADR 0053](docs/internal/decisions/0053-launch-coordination-checklist-joins-standing-standards-as-a-tool.md)), `issue-log` (catalog 152, built 2026-09-23 and shipped in `v0.13.0`, the fourth `governance-docs` member by [ADR 0057](docs/internal/decisions/0057-issue-log-joins-governance-docs-as-a-fourth-member.md)), `definition-of-ready` (catalog 40, built 2026-09-23 and shipped in `v0.13.0`, the fourth `standing-standards` member, single-size like `spike-report` and `sprint-retrospective-notes`, by [ADR 0058](docs/internal/decisions/0058-definition-of-ready-joins-standing-standards-as-a-foundation.md)), `announcement-internal-comms` (catalog 186, built 2026-09-25 and shipped in `v0.14.0`, single-size, a `delivery-docs` member by [ADR 0059](docs/internal/decisions/0059-announcement-internal-comms-joins-delivery-docs.md)), and `change-request` (catalog 120, built 2026-09-25 and shipped in `v0.14.0`, a `delivery-docs` member by [ADR 0060](docs/internal/decisions/0060-change-request-joins-delivery-docs.md), which widened the family's membership test), `change-log` (catalog 154, built 2026-09-28 and shipped in `v0.15.0`, the fifth `governance-docs` member by [ADR 0061](docs/internal/decisions/0061-change-log-joins-governance-docs-as-a-fifth-member.md)), `production-readiness-review` (catalog 125, built 2026-09-28 and shipped in `v0.15.0`, the fifth `standing-standards` member and the first no forecast named, by [ADR 0062](docs/internal/decisions/0062-production-readiness-review-joins-standing-standards-as-a-tool.md)), and `project-brief` (catalog 71, built 2026-09-29 and shipped in `v0.15.0`, the third `discovery-docs` member, by [ADR 0063](docs/internal/decisions/0063-project-brief-reopens-discovery-docs.md)), `experiment-design-doc` (catalog 142, built 2026-10-08 and shipped in `v0.16.0`, the first `experimentation-docs` member, by [ADR 0066](docs/internal/decisions/0066-adopt-experimentation-docs-family-contract.md)), `experiment-readout` (catalog 143, built 2026-10-11 and shipped in `v0.16.0`, the second `experimentation-docs` member, completing the family) `tracking-plan` (catalog 140, built 2026-10-11 and shipped in `v0.16.0`, the sixth `governance-docs` member, by [ADR 0067](docs/internal/decisions/0067-tracking-plan-joins-governance-docs-as-a-sixth-member.md)) `problem-statement` (catalog 206, built 2026-10-11 and shipped in `v0.16.0`, the fourth `discovery-docs` member and the library's first `phase: define` bundle, by [ADR 0069](docs/internal/decisions/0069-problem-statement-joins-discovery-docs.md)), `north-star-metrics` (catalog 8, built 2026-10-12 and shipped in `v0.17.0`, the fifth `strategy-docs` member, placed third in the chain between `product-strategy` and `product-roadmap`, by [ADR 0070](docs/internal/decisions/0070-north-star-metrics-joins-strategy-docs-as-a-fifth-member.md)), `business-continuity-plan` (catalog 135, built 2026-10-14 and shipped in `v0.17.0`, the sixth `standing-standards` member, by [ADR 0071](docs/internal/decisions/0071-business-continuity-plan-joins-standing-standards-as-a-tool.md)), `data-dictionary` (catalog 141, built 2026-10-15 and shipped in `v0.18.0`, the seventh `governance-docs` member, by [ADR 0073](docs/internal/decisions/0073-data-dictionary-joins-governance-docs-as-a-seventh-member.md)), `use-case-specification` (catalog 35, built 2026-10-15 and shipped in `v0.19.0`, the tenth `delivery-docs` member, by [ADR 0072](docs/internal/decisions/0072-use-case-specification-joins-delivery-docs.md), which added the verb "elaborates" to the family's membership test), `trade-study` (catalog 66, built 2026-10-15 and shipped in `v0.19.0`, the fifth `decision-docs` member, admitted with no contract change under [ADR 0022](docs/internal/decisions/0022-adopt-decision-docs-family-contract.md)'s consequence for a further member that keeps the family's phase and size shape), `test-strategy` (catalog 103, built 2026-10-20 and shipped in `v0.20.0`, the seventh `standing-standards` member, by [ADR 0075](docs/internal/decisions/0075-test-strategy-joins-standing-standards-as-a-foundation.md)), `platform-device-support-matrix` (catalog 212, built 2026-11-12, the eighth `standing-standards` member, by [ADR 0088](docs/internal/decisions/0088-platform-device-support-matrix-joins-standing-standards-as-a-foundation.md)), `value-proposition-canvas` (catalog 215, built 2026-12-02, the seventh `discovery-docs` member, `phase: discover`, single size `lean`, by [ADR 0095](docs/internal/decisions/0095-value-proposition-canvas-joins-discovery-docs-at-discover.md), closing #390), `business-model-canvas` (catalog 4, built 2026-12-01, the ninth `strategy-docs` member, `classification: utility`, single size `lean`, placed second in the chain between `product-vision` and `lean-canvas`, by [ADR 0094](docs/internal/decisions/0094-business-model-canvas-joins-strategy-docs-as-a-ninth-member.md), closing #389), `competitive-analysis` (catalog 11, built 2026-11-22, the eighth `strategy-docs` member, `classification: utility`, placed fourth in the chain between `product-strategy` and `positioning-statement`, by [ADR 0091](docs/internal/decisions/0091-competitive-analysis-joins-strategy-docs-as-an-eighth-member.md), closing #361), `product-principles` (catalog 214, built 2026-11-20, the tenth `standing-standards` member, by [ADR 0090](docs/internal/decisions/0090-product-principles-joins-standing-standards-as-a-foundation.md)), `design-principles` (catalog 213, built 2026-11-20, the ninth `standing-standards` member, by [ADR 0089](docs/internal/decisions/0089-design-principles-joins-standing-standards-as-a-foundation.md)), `positioning-statement` (catalog 13, built 2026-10-20 and shipped in `v0.20.0`, the sixth `strategy-docs` member, placed third in the chain between `product-strategy` and `north-star-metrics`, by [ADR 0076](docs/internal/decisions/0076-positioning-statement-joins-strategy-docs-as-a-sixth-member.md)), `design-brief` (catalog 209, built 2026-10-22, the fifth `discovery-docs` member and the library's second `phase: define` bundle, by [ADR 0079](docs/internal/decisions/0079-design-brief-joins-discovery-docs-at-define.md)), `user-research-plan` (catalog 210, built 2026-10-24, the first `research-docs` member, at `phase: discover`, by [ADR 0081](docs/internal/decisions/0081-adopt-research-docs-family-contract.md)), `user-research-report` (catalog 18, built 2026-10-27, the second `research-docs` member, completing the family), `lean-ux-canvas` (catalog 211, built 2026-10-30, the sixth `discovery-docs` member and the family's second bounded cadence exception, `design-brief` holding the first, by [ADR 0082](docs/internal/decisions/0082-lean-ux-canvas-joins-discovery-docs-at-discover.md)), and `lean-canvas` (catalog 5, built 2026-10-30, the seventh `strategy-docs` member, second in the chain between `product-vision` and `product-strategy` until `business-model-canvas` took second place on 2026-12-01, by [ADR 0083](docs/internal/decisions/0083-lean-canvas-joins-strategy-docs-as-a-seventh-member.md)). *(Corrected 2026-09-22: this cell read "Twenty-seven bundles" while the marker nine lines above said 30. This is the third instance of this defect in this table.)* *(Corrected 2026-09-23: the per-family lists below named 27 of the 31 bundles then built, omitting `status-report`, `spike-report`, `project-milestone-retrospective` and `test-summary-report`; they now name all of them.)* **The Tier-1 build backlog is empty; Tier 2 is open at the maintainer's discretion and has no queue.** The Tier-1 floor is complete, because `prototype-brief` failed ADR 0030's admission test and does not ship ([ADR 0035](docs/internal/decisions/0035-prototype-brief-fails-the-admission-test.md)); the two numbers are different and are reconciled in [`buildout-specs.md`](docs/internal/buildout-specs.md). **Every family contract is now adopted** ([ADR 0031](docs/internal/decisions/0031-adopt-discovery-docs-family-contract.md) through [ADR 0034](docs/internal/decisions/0034-adopt-communication-docs-family-contract.md)), so no bundle work remains. `design-docs` is never created: both its candidates are out of scope for templating ([ADR 0030](docs/internal/decisions/0030-templating-scope-markdown-documents.md)). Family `process-docs` (**complete**, phase axis): `incident-postmortem`, `sprint-retrospective-notes`, `project-milestone-retrospective`. Family `discovery-docs` (**complete at seven members**, phase axis): `business-case`, `user-persona`, `project-brief`, `problem-statement`, `design-brief`, `lean-ux-canvas`, `value-proposition-canvas` (*corrected 2026-12-02: this list read "complete at six members" and omitted `value-proposition-canvas`, which joined by [ADR 0095](docs/internal/decisions/0095-value-proposition-canvas-joins-discovery-docs-at-discover.md)*); the provisional `prototype-brief` failed the admission test. *(Reopened 2026-09-27 by [ADR 0063](docs/internal/decisions/0063-project-brief-reopens-discovery-docs.md) for `project-brief`, which was built 2026-09-29.)* *(Corrected 2026-10-22: this list read "complete at three members" and omitted `problem-statement`, built 2026-10-11 by [ADR 0069](docs/internal/decisions/0069-problem-statement-joins-discovery-docs.md). `design-brief` joined on 2026-10-22 by [ADR 0079](docs/internal/decisions/0079-design-brief-joins-discovery-docs-at-define.md).)* *(Corrected 2026-10-30: `lean-ux-canvas` joined by [ADR 0082](docs/internal/decisions/0082-lean-ux-canvas-joins-discovery-docs-at-discover.md), the family's second bounded cadence exception.)* Family `standing-standards` (**complete**, classification axis, the first family whose members take different values on it): `definition-of-done` (`foundation`), `runbook` (`tool`), `launch-coordination-checklist` (`tool`), `definition-of-ready` (`foundation`), `production-readiness-review` (`tool`), `business-continuity-plan` (`tool`), `test-strategy` (`foundation`), `platform-device-support-matrix` (`foundation`), `design-principles` (`foundation`), `product-principles` (`foundation`). Family `strategy-docs` (**complete at nine members**, classification axis): `product-vision`, `business-model-canvas`, `lean-canvas`, `product-strategy`, `competitive-analysis`, `positioning-statement`, `north-star-metrics`, `product-roadmap`, `okrs`. *(Corrected 2026-10-30: `lean-canvas` joined by [ADR 0083](docs/internal/decisions/0083-lean-canvas-joins-strategy-docs-as-a-seventh-member.md), second in the chain between `product-vision` and `product-strategy`. Corrected 2026-11-22: `competitive-analysis` joined by [ADR 0091](docs/internal/decisions/0091-competitive-analysis-joins-strategy-docs-as-an-eighth-member.md), fourth in the chain between `product-strategy` and `positioning-statement`. Corrected 2026-12-01: `business-model-canvas` joined by [ADR 0094](docs/internal/decisions/0094-business-model-canvas-joins-strategy-docs-as-a-ninth-member.md), second in the chain between `product-vision` and `lean-canvas`.)* Family `qa-docs` (**complete**): `test-plan`, `test-case`, `bug-report`, `test-summary-report`. Family `governance-docs` (**complete**, classification axis): `risk-register`, `raid-log`, `kpi-dashboard`, `issue-log`, `change-log`, `tracking-plan` (the sixth, built 2026-10-11, by [ADR 0067](docs/internal/decisions/0067-tracking-plan-joins-governance-docs-as-a-sixth-member.md), which widened the membership test's purpose phrase), `data-dictionary` (the seventh, built 2026-10-15, by [ADR 0073](docs/internal/decisions/0073-data-dictionary-joins-governance-docs-as-a-seventh-member.md), which widened that phrase a second time). Family `experimentation-docs` (**complete**, contract adopted 2026-10-08, `phase: measure`, [ADR 0066](docs/internal/decisions/0066-adopt-experimentation-docs-family-contract.md)): `experiment-design-doc` (built 2026-10-08) and `experiment-readout` (catalog `experiment-readout-results-report`, built 2026-10-11) are its two founding members; the tenth family contract, and the first on `measure`. Family `delivery-docs` (**ten members**): `prd`, `epic`, `user-stories`, `product-backlog`, `sprint-backlog`, `use-case-specification`, `acceptance-criteria`, `change-request`, `release-notes`, `announcement-internal-comms`. Family `decision-docs` (**complete**): `adr`, `rfc`, `sdd`, `spike-report`, `trade-study`. Family `communication-docs` (**complete at one member**): `status-report`. Family `research-docs` (**complete**, contract adopted 2026-10-23, `phase: discover`, [ADR 0081](docs/internal/decisions/0081-adopt-research-docs-family-contract.md)): `user-research-plan` (built 2026-10-24) and `user-research-report` (built 2026-10-27) are its two founding members. Eight files each, except `product-vision` and `product-roadmap` at ten and `product-strategy` at nine: each additional format ships one template file ([ADR 0028](docs/internal/decisions/0028-adopt-a-format-axis.md)). Status `beta`, `template_version` 0.1.0. |
| **License** | Apache-2.0, granted at the repo root. Copyright Jonathan Prisant. |
| **Governance gate** | `tools/check-bundles.py`, **eleven checks** (files, dashes, nesting incl. heading level, clean example, citations **in both directions**, meta contract + placeholder scan, frontmatter YAML validity, history-documents-version, pairs_with/related_templates resolution, **meta-schema validation**, and **family-contract conformance on either taxonomy axis**). Check K gates whichever of `phase` or `classification` a family's contract names (ADR 0015), so a standing family is one registry entry, not new check code; because that branch had no live subject until governance-docs landed, it carries a fixture-based self-test ([`tools/test-check-k.py`](tools/test-check-k.py), **174 assertions**, mutation-checked; *corrected 2026-12-02 from 172, 2026-12-01 from 170, 2026-11-28 from 160, 2026-10-30 from 158, 2026-10-30 from 156, 2026-10-27 from 154, 2026-10-24 from 152, which a landing bundle moves, and 2026-10-23 from 148, which had trailed its gated marker*) run in CI. A second self-test, [`tools/test-check-formats.py`](tools/test-check-formats.py) (**150 assertions**, *corrected 2026-12-02 from 148, 2026-12-01 from 146, 2026-11-28 from 136, 2026-10-30 from 134, 2026-10-30 from 132, 2026-10-27 from 130, 2026-10-24 from 128, and 2026-10-23 from 126*), covers the format axis ([ADR 0028](docs/internal/decisions/0028-adopt-a-format-axis.md)) on the same reasoning: two formats with unrelated outlines must pass, an undeclared `_template-*.md` must fail **and** be scanned, and a size word inside a guidance sentence must not invent a variant. *(Corrected 2026-10-15: this cell read 122, 106 and 52 assertions for the three self-tests, true when each was written and stale since; the prose figures carry no marker, though the first two match `checkk` and `checkformats` in the marker at the top of this file. The figures now match what each self-test reports.)* A third, [`tools/test-check-i.py`](tools/test-check-i.py) (**74 assertions**, *corrected 2026-11-28 from 69, 2026-10-30 from 67, 2026-10-27 from 66, and 2026-10-24 from 60*), covers check I's `future:` branch, added 2026-09-04 on the third recurrence of a stale forward reference (procedure 9): a `future:` label whose target the library had since built passed the gate forever, and three hand sweeps had corrected the labels without checking them. A fourth, [`tools/test-gen-sections.py`](tools/test-gen-sections.py) (**40 assertions**), covers the AG-1 guidance parser behind [`sections.json`](sections.json), the fourth generated artifact (**296 sections, 233 frontmatter fill sites** as of 2026-09-25, when the 35th bundle landed; this cell read 283/216 for the 33-bundle tree, 271/206 for the 31-bundle tree and 241/181, true when `sections.json` shipped on 2026-09-05 and stale from the next bundle onward, which is DF-5 in a figure no marker gates, from [`tools/gen-sections.py`](tools/gen-sections.py) with a `--check` mode in CI beside the manifest and atlas). That parser is also the repository's only mechanical reader of the Approach A guidance comments, so a malformed comment now fails a build that would previously have passed; its load-bearing assertions are adversarial because the dangerous failure is a silently wrong section list rather than a crash. A fifth guards the harness itself: [`check-workflow-prompts.py`](tools/check-workflow-prompts.py), added 2026-08-05 after a backtick written as markdown inside a workflow prompt closed its template literal and made the script unloadable, having shipped through a green PR and passed `node --check` with exit 0. Nothing parsed the workflow scripts before it, so a broken harness was invisible until someone ran it; it is the second infrastructural failure of that shape after CRLF, and like that one it is caught by a rule rather than by reading more carefully. Four further CI steps guard documents rather than bundles: [`check-adr-index.py`](tools/check-adr-index.py), [`check-changelog.py`](tools/check-changelog.py), [`check-research-logs.py`](tools/check-research-logs.py) (ADR 0029, with its own 123-assertion self-test, mutation-checked seven ways; gates 55 of 61 research logs, 6 exempt and named, *corrected 2026-12-02 from 122 and 54 of 60, 2026-12-01 from 121 and 53 of 59, 2026-11-22 from 120 and 52 of 58, 2026-11-20 from 119 and 51 of 57, 2026-11-20 from 118 and 50 of 56, 2026-11-13 from 116 and 48 of 54, 2026-10-30 from 115 and 47 of 53, 2026-10-30 from 114 and 46 of 52, 2026-10-27 from 113 and 45 of 51, and 2026-10-24 from 111 and 43 of 49*, see DF-4) and [`check-counts.py`](tools/check-counts.py) (DF-5, prose counts drift). Nine are pure stdlib; G uses PyYAML ([ADR 0014](docs/internal/decisions/0014-gate-may-use-pyyaml-for-frontmatter-validity.md)) and J uses PyYAML plus jsonschema ([ADR 0017](docs/internal/decisions/0017-gate-may-use-jsonschema-for-meta-validation.md)), each SKIPping locally if its dependency is absent. **Runs in CI** on every push and PR; branch protection on `main` requires it to pass before merge. Passing on all **35** bundles (verified by running it 2026-09-04, re-verified 2026-09-25 when the 35th landed; the "nine" this line carried before 2026-07-25 was stale from the governance-docs build, and the "twenty-three" it carried until 2026-09-04 was stale from `business-case`). **Both self-test counts scale with the live tree** (a landing bundle adds registry and format assertions), so they are re-read from the tools rather than assumed: the pair moved 59/58 to 61/60 when `product-vision` landed, to 63/62 for `product-strategy`, to 65/64 for `product-roadmap`, to 82/68 by `business-case`, to 84/70 by `user-persona`, and to 88/74 by the `standing-standards` pair. They are re-read from the tools on every change, and since 2026-07-28 a marker at the top of this file is compared against the tree by `tools/check-counts.py`. |
| **Machine catalog** | [`manifest.json`](manifest.json) at the repo root: every bundle's selectable fields (`id`, `title`, `summary`, `doc_type`, `phase` or `classification`, `family`, `sizes_available`, `default_size`, `sizing_guidance`, `status`, `tags`, `aliases`, `trigger_name`) plus a generated `approx_tokens` estimate per size variant, as one structured surface an agent selects a bundle *and a size* from. **Generated** by [`tools/gen-manifest.py`](tools/gen-manifest.py) from the metas and the template files, committed, and kept fresh by CI (`gen-manifest.py --check` fails on drift or a stale README count marker). WP-22 + WP-23, [ADR 0018](docs/internal/decisions/0018-machine-catalog-generated-manifest.md), [ADR 0019](docs/internal/decisions/0019-selection-metadata-and-approx-tokens.md). |
| **Agent surface** | Four skills (`plt-fill-template` and `plt-grade-doc` for the product group, and `plt-fill-engineering-doc` and `plt-grade-engineering-doc`, generated from them, for the engineering group; [ADR 0093](docs/internal/decisions/0093-skill-triggers-split-by-family-group-and-generated-from-the-manifest.md)), two generated artifacts ([`manifest.json`](manifest.json), [`sections.json`](sections.json)), and an **MCP server** at [`tools/mcp_server.py`](tools/mcp_server.py) declared through [`.mcp.json`](.mcp.json) ([ADR 0045](docs/internal/decisions/0045-the-mcp-server-is-python-and-lives-in-this-repository.md), 2026-09-06). Five tools; every template variant addressable, a count the self-test asserts; `validate_fill` and `stamp_and_strip` **call** the existing Python tools rather than reimplementing them, so they cannot disagree with the CLI. Gated by 50 assertions as CI step 30. *(Corrected 2026-09-25: this cell read 58 variants and 44 assertions, both true when the server shipped and stale since; neither figure carries a marker. Corrected again 2026-10-11: this cell read 71 variants, true at the 35th bundle, and the self-test now counts 83; it counts 85 variants and 50 assertions since `problem-statement` landed the same day. It also called the self-test CI step 29; `ci.yml` runs it as step 30. Corrected again 2026-10-15: this cell read 85 variants, true at `problem-statement`'s landing, while `north-star-metrics` and `business-continuity-plan` had raised the count to 89, and `data-dictionary` raised it to 91 the same day. `use-case-specification` raised it to 93, and `trade-study` to 95; `test-strategy` raised it to 96, and `positioning-statement` to 97. `user-research-report` raised it to 103 on 2026-10-27, which the self-test asserts. `lean-ux-canvas` raised it to 104 on 2026-10-30, its single `lean` size adding one variant. `lean-canvas` raised it to 105 the same day, its single `lean` size adding one more. `requirements-traceability-matrix` raised it to 107 on 2026-11-06, its lean and full sizes adding two. `platform-device-support-matrix` raised it to 108 on 2026-11-12, its single `lean` size adding one; this cell read 107 until 2026-11-13. `design-principles` raised it to 109 on 2026-11-20 in the same way, `product-principles` to 110, and `competitive-analysis` to 112 on 2026-11-22, its lean and full sizes adding two. Corrected again 2026-12-08: this cell read 112, while `business-model-canvas` and `value-proposition-canvas` had raised the count to 114, each single `lean` size adding one. The cell now names no number, because `tools/test-mcp-server.py` asserts the current count and prose does not.)* **Not validated: no agent outside this repository has used it, and no assertion scores its ranking.** Python, not the sketched TypeScript npm package, because the plugin install already clones this repository so there is nothing to embed; the cost, named in the ADR, is that `pm-skills-mcp` and this now differ. |
| **Decision records** | `docs/internal/decisions/`, ninety-six ADRs (0001 through 0096) in [MADR v4](https://github.com/adr/madr) format, plus a README index (drift-checked by `tools/check-adr-index.py`). **All accepted except [0068](docs/internal/decisions/0068-define-means-problem-framing.md), which [0077](docs/internal/decisions/0077-define-ends-with-a-chosen-concept.md) supersedes, and [0096](docs/internal/decisions/0096-the-eval-harness-controls-every-agents-inputs.md), which stays proposed until the maintainer reads it; a smoke run passed its transcript check on 2026-12-05.** *(Changed 2026-12-04 from "ninety-five ADRs (0001 through 0095)", when 0096 was proposed.)* [0093](docs/internal/decisions/0093-skill-triggers-split-by-family-group-and-generated-from-the-manifest.md) was accepted on 2026-11-29, when the pull request that ships its four-skill split merged, and `v0.29.0` released it. *(Changed 2026-11-29 from "and 0093, which stays proposed until a confirming trigger test picks the split shape".)* *(Corrected 2026-11-28: this cell read "eighty-eight ADRs (0001 through 0088)" and "all accepted except 0068" while the gated marker said 93, so it missed 0089 to 0093 and the one proposed record among them.)* *(Corrected 2026-09-15: this cell read "forty-seven ADRs (through 0045)" while the gated marker at the top of this file said 50. DF-5 for the seventh time, and the exact shape this file's own line 324 records from the `adrs=34` to `adrs=35` bump: the marker is gated and the prose beside it is not, so `check-counts.py` went green over a six-record gap. The marker is the only thing a machine reads here.)* [0038](docs/internal/decisions/0038-what-the-circularity-signature-obliges.md) sat `proposed` from 2026-08-08 to 2026-08-14, the first record in this library to do so, and was accepted with option C (adopt nothing) consciously rejected rather than skipped. Two records were added 2026-08-14: [0039](docs/internal/decisions/0039-maintainer-discretion-replaces-the-pull-gate.md) **amends grow-by-pull so the maintainer may build any template at discretion**, and [0040](docs/internal/decisions/0040-free-and-open-source-no-paid-tier.md) closes VL-1 as **free and open source with no paid tier**. Added 2026-08-22: [0041](docs/internal/decisions/0041-maintainer-preference-sets-the-build-order.md) **makes the maintainer's own preference and need set the build order**, amending 0039's retention of the queue as a priority signal, on the ground that a ranking input which has never been non-zero cannot rank; it names its own cost, that it removes the last structural brake against building content nobody uses. Added 2026-09-03: [0043](docs/internal/decisions/0043-the-usage-gate-becomes-advisory.md) **makes the usage gate advisory**, downgrading 0041's forty-bundle falsifier to a soft reminder, rewording the roadmap's risk-table entry from an instruction to an observation, and ungating M5. **It moved no honesty mechanism**: `beta` until a real usage cycle, never calling a bundle proven on a green gate, and publishing zero real fills as zero all stood at the time. *(Two of those three were retired 2026-09-21 by [ADR 0055](docs/internal/decisions/0055-retire-the-zero-fills-disclosure.md): the fill-count disclosure and the usage-cycle graduation rule. **The claim ban survives and is now gate-enforced on the site**, so the sentence describes what 0043 decided, not what is in force.)* Its stated principle is that a library may grow without evidence but may not claim without evidence, and it names its own cost, that it removes the last structural pressure toward outreach. Added 2026-09-05: [0044](docs/internal/decisions/0044-the-section-schema-is-a-second-generated-artifact.md) **makes `sections.json` a second generated artifact beside the manifest**, following 0018, and makes its parser the first mechanical reader of the Approach A guidance grammar, so a malformed comment now fails a build that would previously have passed. It records three measured departures from the 22-line AG-1 sketch and corrects that sketch's extraction regex, which extracts zero of 353 WHAT fields. The last three family contracts ([ADR 0032](docs/internal/decisions/0032-adopt-standing-standards-family-contract.md), [0033](docs/internal/decisions/0033-adopt-process-docs-family-contract.md), [0034](docs/internal/decisions/0034-adopt-communication-docs-family-contract.md)) ratified 2026-08-05. Added 2026-09-22: [0056](docs/internal/decisions/0056-build-cost-is-measured-and-ingestion-is-separate-from-verification.md) **makes per-bundle build cost a measurement rather than an estimate**, and separates ingestion from verification because the harness transcripts it reads are machine-local and absent on the CI runner, so the gate checks an index it can re-derive and never the reports it cannot. Added 2026-09-23: [0057](docs/internal/decisions/0057-issue-log-joins-governance-docs-as-a-fourth-member.md) admits `issue-log` to `governance-docs` as a fourth member, settling the family question before its spec rather than inside its build, and [0058](docs/internal/decisions/0058-definition-of-ready-joins-standing-standards-as-a-foundation.md) admits `definition-of-ready` to `standing-standards` as a `foundation`. Added 2026-09-25: [0059](docs/internal/decisions/0059-announcement-internal-comms-joins-delivery-docs.md) sends `announcement-internal-comms` to `delivery-docs` rather than the `communication-docs` family that forecast it, because that family's only axis value describes a standing instrument, and [0060](docs/internal/decisions/0060-change-request-joins-delivery-docs.md) admits `change-request` by widening `delivery-docs`' membership test with the verb "changes", **the first admission that widens a test rather than applying one**: no contract admitted a per-occasion change request as written. Added 2026-09-27, from one admission sweep over five candidates: [0061](docs/internal/decisions/0061-change-log-joins-governance-docs-as-a-fifth-member.md) admits the change log to `governance-docs` as a fifth member, [0062](docs/internal/decisions/0062-production-readiness-review-joins-standing-standards-as-a-tool.md) admits `production-readiness-review` to `standing-standards` as a `tool`, [0063](docs/internal/decisions/0063-project-brief-reopens-discovery-docs.md) reopens `discovery-docs` for `project-brief`, and [0064](docs/internal/decisions/0064-deployment-plan-is-declined.md) and [0065](docs/internal/decisions/0065-steering-committee-pack-is-declined.md) decline the deployment plan and the steering committee pack, **two types that cleared the admission test**, on duplication and family fit. Added 2026-10-06: [0066](docs/internal/decisions/0066-adopt-experimentation-docs-family-contract.md) adopts the `experimentation-docs` contract at `phase: measure`, and [0067](docs/internal/decisions/0067-tracking-plan-joins-governance-docs-as-a-sixth-member.md) admits `tracking-plan` to `governance-docs` by widening its membership test. Added 2026-10-11: [0068](docs/internal/decisions/0068-define-means-problem-framing.md) records that the `define` phase means problem framing, a call the maintainer made on 2026-10-10 that no file had held, and [0069](docs/internal/decisions/0069-problem-statement-joins-discovery-docs.md) admits `problem-statement` to `discovery-docs` at `phase: define`, which makes it **the first `phase`-axis family to carry a set**. Added 2026-10-12: [0070](docs/internal/decisions/0070-north-star-metrics-joins-strategy-docs-as-a-fifth-member.md) admits `north-star-metrics` to `strategy-docs` as a fifth member, accepted on the maintainer's delegation. Added 2026-10-13: [0071](docs/internal/decisions/0071-business-continuity-plan-joins-standing-standards-as-a-tool.md) admits `business-continuity-plan` to `standing-standards` as a `tool`. Added 2026-10-15: [0072](docs/internal/decisions/0072-use-case-specification-joins-delivery-docs.md) admits `use-case-specification` to `delivery-docs` by adding the verb "elaborates" to its membership test. [0073](docs/internal/decisions/0073-data-dictionary-joins-governance-docs-as-a-seventh-member.md) admits `data-dictionary` to `governance-docs` as a seventh member, with its boundary drawn on subject. [0074](docs/internal/decisions/0074-analytics-requirements-measurement-plan-per-feature-is-declined.md) declines the per-feature `analytics-requirements-measurement-plan`, on [0067](docs/internal/decisions/0067-tracking-plan-joins-governance-docs-as-a-sixth-member.md)'s reading that its content already ships in the PRD, and was accepted on the maintainer's delegation. Added 2026-10-17: [0077](docs/internal/decisions/0077-define-ends-with-a-chosen-concept.md) supersedes [0068](docs/internal/decisions/0068-define-means-problem-framing.md), so a `define` document may now name **one concept chosen for design but never a specification**, and moves `discovery-docs` to `0.4.0`; it departs from pm-skills' Triple Diamond on the width of `define`, which [0003](docs/internal/decisions/0003-phase-vocabulary.md) now notes, and it moves no built bundle. [0078](docs/internal/decisions/0078-maps-canvases-and-session-records-are-templatable-through-their-written-form.md) clarifies [0030](docs/internal/decisions/0030-templating-scope-markdown-documents.md) without changing its rule: maps, models and canvases are in scope through a published structured written form, and workshop, design-sprint and whiteboard sessions through their written record, **with the admission bar unchanged and no type admitted**, and was accepted on 2026-10-19 on the maintainer's delegation. Added 2026-10-19, in one spec PR: [0075](docs/internal/decisions/0075-test-strategy-joins-standing-standards-as-a-foundation.md) admits `test-strategy` to `standing-standards` as a `foundation`, scoped to an organization or program, and moves the contract to `0.6.0`; [0076](docs/internal/decisions/0076-positioning-statement-joins-strategy-docs-as-a-sixth-member.md) admits `positioning-statement` to `strategy-docs` as a sixth member, third in the chain, and moves the contract to `0.3.0` by widening its list of questions to six. Both were accepted the same day on the maintainer's delegation, without a read of either contract diff. Both numbers were held from 2026-10-16, when the specs were drafted, so they sit below 0077 and 0078 in number but were added after them. Added 2026-10-22: [0079](docs/internal/decisions/0079-design-brief-joins-discovery-docs-at-define.md) admits `design-brief` to `discovery-docs` at `phase: define`, in the Design Council's concept-handoff sense, and moves the contract to `0.5.0`. It was accepted the same day on the maintainer's delegation, without a read of the contract diff. [0080](docs/internal/decisions/0080-admission-gains-a-software-audience-check.md) adds a fifth admission check, asking whether a named source shows a software product, UX or technology team writing or using the document, and records it as a dated note on [0030](docs/internal/decisions/0030-templating-scope-markdown-documents.md). It too was accepted the same day on the maintainer's delegation. Added 2026-10-23: [0081](docs/internal/decisions/0081-adopt-research-docs-family-contract.md) adopts the `research-docs` contract at `phase: discover`, for the user research plan and the user research report. It was proposed and accepted the same day, after the maintainer read the contract diff. Added 2026-10-30, and accepted the same day after the maintainer read both contract diffs: [0082](docs/internal/decisions/0082-lean-ux-canvas-joins-discovery-docs-at-discover.md) admits Jeff Gothelf's Lean UX Canvas to `discovery-docs` at `phase: discover`, with a second bounded cadence exception, and [0083](docs/internal/decisions/0083-lean-canvas-joins-strategy-docs-as-a-seventh-member.md) admits Ash Maurya's Lean Canvas to `strategy-docs` at `classification: utility`. Matches the org standard used by `agent-config-toolkit` and scaffolded by `jp-init-project`. |
| **Family contracts** | **All eleven adopted and registered in check K**: nine as of 2026-08-05, and `experimentation-docs` ([ADR 0066](docs/internal/decisions/0066-adopt-experimentation-docs-family-contract.md)) on 2026-10-06. The eleventh, `research-docs` ([ADR 0081](docs/internal/decisions/0081-adopt-research-docs-family-contract.md)), was adopted 2026-10-23 after the maintainer's read, for the user research plan and the user research report. Its first member, `user-research-plan`, was built on 2026-10-24, so its check K entry is now live, and its second, `user-research-report`, on 2026-10-27. They are `delivery-docs`, `decision-docs`, `governance-docs`, `qa-docs`, `strategy-docs`, `discovery-docs` ([ADR 0031](docs/internal/decisions/0031-adopt-discovery-docs-family-contract.md); since 2026-10-11 a `discover`/`define` set, by [ADR 0069](docs/internal/decisions/0069-problem-statement-joins-discovery-docs.md)), `standing-standards` ([0032](docs/internal/decisions/0032-adopt-standing-standards-family-contract.md), a `foundation`/`tool` set), `process-docs` ([0033](docs/internal/decisions/0033-adopt-process-docs-family-contract.md)) and `communication-docs` ([0034](docs/internal/decisions/0034-adopt-communication-docs-family-contract.md)) and `experimentation-docs`. No bundle is now blocked on a contract. *(Corrected 2026-10-11: this cell said "All nine" after ADR 0066 had adopted a tenth contract on 2026-10-06.)* |
| **Layout** | The library lives at `templates/` (flat, by document type), the gate at `tools/`, the atlas at `atlas/`, the measured per-bundle build-cost reports at `bundle-builds/`, and the planning, strategy, catalog, roadmap and decision records at `docs/internal/`. Decision HY-2 (scaffold graduation) closed 2026-07-12; the `_local/` split closed 2026-07-14 ([ADR 0013](docs/internal/decisions/0013-local-split-and-going-public.md)). |
| **Atlas** | 215-type interactive catalog map at `atlas/atlas.html`. |
| **Build harness** | The runbook at [`bundle-pipeline.md`](docs/internal/bundle-pipeline.md) is executable: [`.claude/commands/build-bundle.md`](.claude/commands/build-bundle.md) drives it and [`.claude/workflows/build-bundle.js`](.claude/workflows/build-bundle.js) runs its three stages: the research fan-out, the drafting fan-out that writes seven of the eight bundle files, and the review fan-out. *(Corrected 2026-09-22: this cell read "its research and review fan-outs", the same two-versus-three error corrected in `bundle-pipeline.md` the same day. Nothing gates a sentence against the script it describes.)* Review lenses read one brief, [`review-standards.md`](docs/internal/review-standards.md), which states what CI already proves so they do not re-prove it. Two report-only lints (`lint-number-provenance`, `lint-unsourced-confidence`) run at phase 3.5; a source cache (`tools/source-cache.py`, `_local/`) makes a page fetched once per bundle rather than once per agent. Every agent label is now prefixed with the bundle type (`${type}/draft:companion` rather than `draft:companion`), so each subagent is self-identifying in the run journal. [`tools/gen-bundle-build-report.py`](tools/gen-bundle-build-report.py) turns those journals into measured build-cost reports under `bundle-builds/`, replacing an estimate ("0.6-1M tokens" / "700K-1M tokens") that was wrong by more than an order of magnitude: the two whole-build measurements taken so far are `test-summary-report` at 24,650,553 and `spike-report` at 20,743,317 weighted token-equivalents. |
| **Methodology** | v0.2.3 (`templates/methodology.md`), status draft. Governs authoring. Section 6 now codifies the source conventions (one entry one source; honest retrieval; blocked/paywalled; books). |
| **Build backlog** | [`docs/internal/backlog.md`](docs/internal/backlog.md), a dated snapshot taken 2026-10-20. It says where the backlog lives (the `build-candidate` issues, the catalog and the `tier2-specs.md` Progress table), counts the open types by status, priority and tier, and lists the Define re-score's next steps. Its catalog counts are gated by a counts marker; its issue counts are not, so it is refreshed at every release. |
| **Master catalog** | [`docs/internal/catalog.md`](docs/internal/catalog.md). 215 types, 27 at Tier 1 (205 from the research pass, entry 206 added 2026-10-11 by ADR 0069, entry 207, the opportunity statement, added 2026-10-22 by decision sitting item D9, entry 208, Cagan's Product Opportunity Assessment, added the same day by the maintainer's ruling, entry 209, the design brief, added at its build the same day, and entry 210, the user research plan, added 2026-10-23 by the maintainer's ruling, entry 211, the Lean UX Canvas, added at its build on 2026-10-30, entry 212, the platform and device support matrix, added at its build on 2026-11-12, entry 213, design principles, added at its build on 2026-11-20, and entry 214, product principles, added at its build on 2026-11-20, and entry 215, the Value Proposition Canvas, added at its build on 2026-12-02). Cited by the methodology and by every bundle companion. **Its size calls are hypotheses, not facts** (see EC-2 below). |
| **Audit corpus** | `_local/audit/2026-07-10_fable-audit/` on the maintainer's disk. **Deliberately NOT in git** (see [ADR 0013](docs/internal/decisions/0013-local-split-and-going-public.md)); its two load-bearing artifacts were promoted to [`docs/internal/roadmap.md`](docs/internal/roadmap.md) and [`docs/internal/contracts/delivery-docs.md`](docs/internal/contracts/delivery-docs.md). |

## Nothing broken right now, and the way that changed twice in one day is the point

**This heading said "Nothing broken right now" from 2026-07-23 until 2026-08-08.** On that day the
install was executed for the first time, two defects appeared within minutes, and both were fixed in the
same session. The heading is true again. **The interesting part is not that it is true, it is that it was
false for three weeks while every check in this repository ran green**, because no check asked what a
stranger receives.

**It happened a second time, and the heading was false again from 2026-09-06 to 2026-09-11.** The MCP
server shipped with install advice that installed a version it cannot import, and the CI self-test that
was supposed to catch that skipped the assertion and reported OK. See **DF-7** below. The lesson is not
"add another check" - there *was* a check, it ran on every push, and it was green. The lesson is that a
check which degrades to a skip has no failure mode, and a gate with no failure mode is a report.

**B-1, closed. The install shipped a maintainer-internal skill.** `npx skills add` reported **2 skills**
and installed both, the second being the build harness, whose own description says it is not for library
users. The `skills` CLI scans `.claude/skills` deliberately, its skip list is hardcoded to
`["node_modules", ".git", "dist", "build", "__pycache__"]`, and it reads no ignore file, so a skill
cannot be excluded in place. The old root-`SKILL.md` layout had been suppressing it **by accident**: a
root skill short-circuits the CLI's subdirectory search, and moving the public skill to `skills/` to
satisfy ADR 0036 removed that accident. **Fixed** by making the harness a slash command at
[`.claude/commands/build-bundle.md`](.claude/commands/build-bundle.md), which is invisible both to the
CLI and to the Standard's component discovery, verified against the real repository
([ADR 0037](docs/internal/decisions/0037-keep-the-build-harness-off-the-published-skill-surface.md)).
**The move is the small half.** [`tools/check-export-surface.py`](tools/check-export-surface.py) is the
half that lasts: it fails CI whenever the set of skills an installer would export stops matching what
`library.json` declares. The CLI scans 31 prefixes including `.codex/skills`, so the next leak was always
going to be a different directory rather than a different file.

**B-2, closed. The installed skill could not do what it said.** The install placed **12 KB**, `SKILL.md`
and `README.md`, and none of `manifest.json`, the 27 bundles, or any file the skill's own links point at.
Its step 1 is "Read `manifest.json` at the repository root", and after an install there is no repository.
**This was worse than a missing feature.** An agent told to fill a template it cannot read will usually
produce a fluent document anyway, from the skill's description rather than from the bundle, which is
precisely the artifact this library exists to replace, delivered under this library's name. The eval
measured what that looks like: **1.00 out of 5, and zero of five retrieval probes**. **Fixed** by giving
the skill a precondition that stops rather than improvises, and a fetch path pinned to the release tag
matching its own declared version. The Claude Code plugin channel clones the whole tree and never had
this problem; both routes and how to verify each are now in
[`docs/how-to/installing.md`](docs/how-to/installing.md).

Recently closed:

- **The atlas built flags no longer drift.** The public atlas advertised four built bundles while twelve existed, because the `built` boolean lived in two hand-maintained copies (inline in [`atlas/atlas.html`](atlas/atlas.html) and in [`atlas/catalog-data.json`](atlas/catalog-data.json)), generated by nothing and checked by nothing. Fixed the same way ADR 0018 fixed the manifest: [`tools/gen-atlas.py`](tools/gen-atlas.py) derives `built` from the bundles on disk (via each meta's `catalog_ref`), makes `catalog-data.json` the single source of truth, regenerates the atlas.html island to match it, and `--check` fails CI on drift. Both files now show twelve built. Same defect class as audit finding G-01; closed 2026-07-23.
- **The ADR index no longer drifts.** 0022 and 0023 had landed without an index row in `docs/internal/decisions/README.md`. [`tools/check-adr-index.py`](tools/check-adr-index.py) now fails CI if any `NNNN-*.md` record has no index row (or an index row points at no file).
- **CI runs, and is green.** The gate had never once run (private repo, out of Actions minutes; every run died in 3s with zero steps). The repo went **public** on 2026-07-16, and the first real CI run passed. `main` is **branch-protected**: direct pushes blocked, the `gate` check required (strict), force-pushes and deletions blocked, linear history required. *(2026-10-08: the site workflow's `build` job became a second required check, by the maintainer's decision. `tools/run-gate.py` runs only `ci.yml`'s steps, so it never builds the site.)*
- **M0 is merged.** PR #2 landed the credibility floor, the ADR bundle, and the `_local/` split. PR #1 was auto-closed by the history rewrite.
- **PB-1 (history exposure) is resolved.** `_local/` was purged from every commit (verified 0 paths in history, and `Not Found` on the remote) before going public, so publishing did not expose the audit corpus or session logs. The 29 files remain on the maintainer's disk, backed up at `E:/tmp/_local-backup-20260714`. ADR 0013 is now `accepted` and **confirmed** (its success condition, CI green on `main`, is met).

The reason this section exists at all: STATE.md is here because of audit finding G-01, *a plan that lies about the tree is worse than no plan*. Between 2026-07-13 and 2026-07-14 it had started doing exactly that (claiming CI passed when it had never run). That is fixed, and the section is kept as the place the next breakage gets recorded first. On 2026-07-22 it earned its keep: the atlas drift was found by checking this file's own claims against the tree, written down here rather than left quietly wrong, and then closed on 2026-07-23 by a generator and a `--check` so it cannot recur silently.

**On 2026-08-08 it earned its keep in the opposite direction, and the lesson is sharper.** The two defects
above were found by *running the install*, not by checking this file against the tree. Every check was
green and every marker matched while the section three headings down claimed the library shipped no
`SKILL.md` and was not installable. **Checking a document against the tree finds drift; it cannot find a
thing that has never been executed.** The install had sat unrun for three weeks, and it took thirty
minutes and produced two real defects and one refuted finding.

## Not built (deliberately visible)

- ~~No version tags. No CHANGELOG.~~ **Shipped 2026-07-17: [v0.1.0](CHANGELOG.md) is tagged**, with a [release note](docs/releases/v0.1.0.md) written by filling this library's own `release-notes` lean template. First dogfood artifact.
- ~~**Distribution: installable as of 2026-08-07, not yet listed.**~~ **Listed 2026-08-08.** [`SKILL.md`](skills/plt-fill-template/SKILL.md) and [`.claude-plugin/plugin.json`](.claude-plugin/plugin.json) ship, so the repository is now a valid skill and a valid plugin rather than a clone-only tree; this closes the gap recorded here since 2026-07-17, which was correctly diagnosed as **one missing file, not an architecture problem**. **The marketplace entry exists**: the Product on Purpose registry lives in a separate repository (`product-on-purpose/agent-plugins`) and has listed this library since 2026-08-08, at registry `1.55.0`. **What remains is not the entry but keeping it current.** Registry entries pin a commit SHA, so a listing goes stale silently as this library moves ahead of it, and nothing in either repository fails when it does. Re-pinning is a deliberate cross-repository act and stops for the maintainer. The registry version and plugin count are deliberately not restated here beyond that dated snapshot, because they live in another repository where no check in this one can see them drift (DF-5).
- ~~No family contract adopted.~~ **Five families have adopted contracts, across both taxonomy axes and both axis cardinalities.** [delivery-docs](docs/internal/contracts/delivery-docs.md) (2026-07-20, #24, [ADR 0020](docs/internal/decisions/0020-adopt-delivery-docs-family-contract.md)) and [decision-docs](docs/internal/contracts/decision-docs.md) (2026-07-21, [ADR 0022](docs/internal/decisions/0022-adopt-decision-docs-family-contract.md)) gate the `phase` axis; [governance-docs](docs/internal/contracts/governance-docs.md) (2026-07-22, [ADR 0024](docs/internal/decisions/0024-adopt-governance-docs-family-contract.md)) gates the `classification` axis, the first to do so; [qa-docs](docs/internal/contracts/qa-docs.md) (2026-07-25, [ADR 0026](docs/internal/decisions/0026-adopt-qa-docs-family-contract.md)) gates `phase: develop`, the second family to use that value; [strategy-docs](docs/internal/contracts/strategy-docs.md) (2026-07-25, [ADR 0027](docs/internal/decisions/0027-adopt-strategy-docs-family-contract.md)) gates a **set**, `classification` of either `foundation` or `utility`, the first family to need one. All are enforced by gate check K (the family's axis value or value set, status, size shape, and that the contract resolves); all fifteen built bundles conform, and qa-docs went from contract-with-no-members to a complete three-member family in the same week. The registry (`FAMILY_CONTRACTS`) generalized to a fifth family, a second axis, **and a value set**, as one entry each with no new check code. Methodology stays descriptive in all three, not gated ([ADR 0020](docs/internal/decisions/0020-adopt-delivery-docs-family-contract.md) lesson).
- ~~No metadata schema, so no machine-consumption path.~~ **Shipped 2026-07-17 onward (#20, #22, #23):** every meta validates against [`tools/meta.schema.json`](tools/meta.schema.json) in CI (check J), and [`manifest.json`](manifest.json) is the machine catalog an agent selects a bundle and size from. Installability (a `SKILL.md`) is the remaining gap, above.
- ~~**No efficacy evals.** Template quality is currently argued, not measured.~~ **Measured 2026-08-08, and the result was VOID twice.** The gap the audit weighted most heavily (finding D-04) is now closed as an *instrument* question and open as a *finding*: the templates score **+0.85** on criteria drawn from their own guide and **-0.03** on criteria drawn from neither, which is the circularity signature. Three bundles of twenty-six. [The result](evals/results/2026-08-08_matched-rerun.md). *(Updated 2026-10-23: measured five times, four runs VOID. The one valid run, [2026-09-03](evals/results/2026-09-03_two-scenario.md), covers two scenarios of `prd` and found the probe gap at exactly 0.00. [The fifth](evals/results/2026-10-23_four-scenario.md), over `acceptance-criteria` and `incident-postmortem`, put the held-out gap below zero: **-0.30**, interval -0.61 to -0.04, on criteria selected for absence and not gated.)*
- **A green gate is a structural claim, not a quality one.** Every filled artifact in the repo is an authored example, and every bundle is `beta`. The gate proves structure and research integrity; it does not prove a document helped anyone.

## Open by choice, not by oversight

- **The rejected review finding, 2026-07-25 (bug-report).** The four-lens review flagged the guide's
  self-grade rubric threshold ("Under 10 out of 16 and the report will come back with questions instead of a
  fix") as an unsourced predictive claim. **Rejected, with a reason:** it is a self-grading heuristic in an
  operator card, not a research claim, and **all three qa-docs guides plus the earlier families use the same
  construction** ("will not survive contact with the release", "will not survive its first re-run"). Changing
  one member would make the family inconsistent for no gain in honesty. Recorded here rather than silently
  dismissed, because it is a fair observation about house style: if the maintainer wants these thresholds
  reworded as explicit heuristics, that is a **family-wide edit across every guide**, not a bug-report fix.
  This is the first review finding in the qa-docs family that was not applied.

- **The rubric threshold, re-raised independently 2026-07-28 (product-roadmap).** The Codex adversarial pass
  flagged the guide's "Under 12 out of 18 and this roadmap will be read as a commitment you did not make" as
  an unvalidated predictive claim sitting a few lines below the bundle's own statement that no study links
  any roadmap practice to outcomes. **This is the same finding rejected on 2026-07-25 for `bug-report`**, and
  it is rejected again on the same recorded ground: the construction is house style across every guide in the
  library, and changing one member makes the family inconsistent for no gain in honesty. **Two independent
  reviewers now having raised it is the point worth recording.** It has stopped being one reviewer's taste.
  The family-wide edit, rewording every guide's threshold as an explicit heuristic rather than a prediction,
  is a real piece of work that should be scheduled rather than re-litigated per bundle. What *was* fixed here
  is the narrower part of the same finding: the rubric graded `go` and `themes` against a Dependencies row and
  a Review Trigger row that neither format ships, so choosing a non-default format cost four points for
  sections that do not exist. Those rows are now scoped to `now-next-later`.

- **The format-admission rule has a third criterion that ADR 0028 does not contain.** Found by the Codex pass
  on `product-roadmap`. [ADR 0028 (the format-axis rule)](docs/internal/decisions/0028-adopt-a-format-axis.md)
  admits a format that is **structurally distinct and in circulation with a named source**. Two of
  `product-roadmap`'s six rejections rest on a further test, *does the artifact's own author present it as a
  roadmap*, and that test has never been applied backwards: `product-vision` ships a PR/FAQ admitted under the
  two written criteria, and Amazon does not present the PR/FAQ as a product vision. So either the rule gains a
  third criterion explicitly or `product-roadmap` is stricter than its siblings. **Recorded, not resolved**,
  and stated in the bundle's own companion section 4 rather than left implicit. It belongs to the
  `default_format` backfill (decision D-E in [`buildout-specs.md`](docs/internal/buildout-specs.md)), which
  already needs its own ADR, because settling a 27-type rule inside a bundle PR is the mistake ADR 0028 was
  careful not to make.

- **B-08, the `_working/` folder.** `templates/_working/` still holds the A/B/C guidance-style prototypes, even though its own README line 6 orders its deletion once the decision was made, and the decision *was* made (Approach A, see [`docs/internal/decisions/0006-guidance-style-approach-a.md`](docs/internal/decisions/0006-guidance-style-approach-a.md)). The maintainer chose on 2026-07-12 to keep it. Recorded here so it reads as a decision rather than a miss.

- **The sidecar-asset scope question, left open on purpose (2026-08-14).** Whether a bundle may ship a
  non-Markdown companion file (a `.csv` fixture, a `.json` schema) is **not decided**, and the word
  `sidecar` appears nowhere in `docs/`. [ADR 0030](docs/internal/decisions/0030-templating-scope-markdown-documents.md)
  settles what this library **templates**, not what a bundle may **carry**. It was proposed as a
  prerequisite by the 2026-08-05 research and is deliberately not taken, because **deciding it now would be
  writing a rule with no subject**, which is the mistake [ADR 0028](docs/internal/decisions/0028-adopt-a-format-axis.md)
  was careful to avoid by adopting the format axis narrowly. It reopens the moment any bundle needs a
  fixture.

- **The family-wide rubric-threshold rewording, now scheduled rather than re-litigated (2026-08-14).** The
  two entries above record the same finding raised by two independent reviewers, and it was raised a third
  time in review since. **It is now scheduled as one family-wide edit** across every guide, to run after
  the [decision procedure 12](docs/internal/decision-procedures.md) work settles, because
  [ADR 0038](docs/internal/decisions/0038-what-the-circularity-signature-obliges.md) notes that adding
  rubric rows makes this open question bigger rather than smaller. **The rule from here: it is not
  re-argued per bundle.** A reviewer raising it again gets pointed at this line.

- **The 2026-08-05 agentic-era research, parked with its errors named (2026-08-14).** A 58 KB strategy
  document at `_local/audit/2026-08-05_ai-skills_claude-fable-research.md` on the maintainer's disk,
  referenced by nothing in this repository. **It is parked rather than promoted, and rather than deleted.**
  Three of its load-bearing premises are false because it was written against a stale snapshot of this
  repository: it describes 15 bundles and 27 decision records against today's 30 and 54, it recommends
  shipping a `SKILL.md` that shipped 2026-08-07, and its section 9 asserts that the format axis
  "is NOT adopted" when [ADR 0028](docs/internal/decisions/0028-adopt-a-format-axis.md) had been adopted
  **ten days before the research was written**. The research underneath is good and the sourcing is real;
  what failed is that it read `STATE.md` as a snapshot rather than reading the tree. **Its single best idea
  is already reachable** through decision procedure 12, which is the test any AI-era section would face.

## Findings the library raised about itself, by using itself

**DF-7, 2026-09-11. The CI self-test that `roadmap.md` called the MCP server's gate had never once
verified that the server starts.** The workflow installed `mcp` unpinned. The SDK released v2 on
**2026-07-28**, renaming `FastMCP` to `MCPServer`, which is the class `tools/mcp_server.py` imports - so
every CI run from the day WP-51 shipped (2026-09-06) resolved a 2.x the server cannot import. The suite
handled that exactly as designed: `test-mcp-server.py` **skipped** its one SDK-dependent assertion,
printed `OK 43 assertion(s) passed`, and exited 0. The run on 2026-09-08 was green on those terms.

**The skip was correct behaviour and that is the whole finding.** Skipping loudly when a dependency is
absent is right on a contributor's machine and wrong in CI, where a missing dependency IS the failure.
Nothing distinguished the two contexts, so the gate quietly shrank by one assertion - the only assertion
that touched the SDK - and kept reporting OK. **A suite that can shrink without failing does not have 44
assertions; it has 43 and a promise.** Fixed two ways, because the pin alone would only fix today's
break: `mcp<2` in the workflow, and `--require-sdk`, which turns that skip into a non-zero exit. Both
were mutation-checked - the suite was run against `mcp 2.2.0` in a throwaway venv and confirmed to fail.

This is the **third** appearance of one shape: DF-5 below is the same defect in prose counts, the install
findings are the same defect in what a stranger receives, and the v0.6.0 release note found it in
`validate-fill.py`. **A check that returns SOMETHING is not one that returns the RIGHT thing** - and the
corollary this finding adds is that *reporting* is not *enforcing*. The user-facing half shipped too:
`pip install mcp`, the command the error message and `installing.md` both gave, installed the broken
major version for the whole of `v0.6.0`.

**DF-1, the first dogfood finding, 2026-07-17. The lean `release-notes` template has no first-release
mode.** Found the only way this class of defect ever gets found: by filling the template for real, to
write [this repository's own v0.1.0 release note](docs/releases/v0.1.0.md).

"Improved" and "Fixed" are defined relative to a previous release, and a `0.1.0` has none. Worse, the
template's own fill rule ("if a section does not apply, write 'None in this release'") would produce a
first release note declaring that nothing was improved and nothing was fixed, which is false in
spirit: plenty was, it simply was never *released* before. The bundle already cites the source that
solves this (Keep a Changelog treats a first release as entirely "Added") and failed to carry the
guidance across.

**FIXED 2026-07-17 in `release-notes` 0.1.1**, once v0.1.0 was tagged and the fix could no longer
contradict the artifact that produced it. Both variants and the guide now carry an explicit
first-release rule: delete the comparative sections rather than filling them, stated as an override
(it contradicts the rule directly above it), with the reasoning given and the escape hatch named
(real users on an untagged `main` did experience change, so the sections may carry that if the
Summary says what "improved" is measured against). Recorded in
[`release-notes_history.md`](templates/release-notes/release-notes_history.md).

**This is the library's first template change driven by evidence from use rather than from review**,
which is the entire argument for the usage loop, demonstrated on a sample size of one.

The dogfood is worth more than the release. Six bundles have been argued to be good; this is the first
evidence of one meeting a real task, and it took exactly one use to find a real gap. That is the case
for the usage loop (roadmap M3) in one data point.

**DF-2, 2026-07-25. The research log has three formats, and the gate has never checked any of them.**
**CLOSED 2026-07-28 for the ten logs the check covers, after the finding itself was corrected.**
Found by auditing whether every source in every log carries its annotation. Of the fifteen bundles in the
tree on that date, six use numbered prose entries; six use a numbered markdown table; three
(`product-backlog`, `sdd`, `sprint-backlog`) group sources under `###` subsections with no per-source
retrieval status a checker can see. The honest-retrieval standard
([`bundle-pipeline.md`](docs/internal/bundle-pipeline.md) phase 1) requires `title, author_or_org, url, tier,
retrieval_status, supports` for each source, but that contract binds **the research workflow's JSON schema**,
not the markdown log the workflow produces. Nothing carried it across, and fifteen bundles shipped without
it being verified once.

Two real defects surfaced and are fixed: `bug-report` [17] wrote its retrieval status as `not retrieved`
rather than the enum token `not-retrieved`, and `risk-register` [33] (a print book) carried no URL, now
documented as a deliberate absence rather than left looking like an omission.

**The audit's own near-miss is the more useful finding.** The first pass reported **76 defects**; the real
number is **2**. The checker demanded `Contested/time-bound` and `Quotable` on every entry, and the documented
standard makes both **optional**. Trusting it would have meant editing 74 entries that were already correct,
in a diff that would have looked like diligence. Two rules earned: **verify the rule before enforcing it**,
and **a check that finds no subject must say so rather than pass** - the nine table-format logs reported
"complete" when they meant "nothing to check".

**DECIDED 2026-07-27, [ADR 0029](docs/internal/decisions/0029-gate-the-research-log-contract-not-its-layout.md)
(gate the research log's contract, not its layout).** The framing that settled it: "three layouts" was the
symptom, not the defect. Two of the three carry every required field and differ only in presentation; the
real gap is that **three bundles record no per-source retrieval status in any readable form**, so for those
the central claim is not merely unverified but unverifiable. So the gate enforces the **contract**
(number, title, author, url, tier, retrieval status, `Supports:`) and accepts any numbered layout, exactly
as `sizes_available` has accepted two vocabularies since [ADR 0010](docs/internal/decisions/0010-meta-declares-size-contract.md).
`Quotable:` and `Contested/time-bound:` stay optional, because the written standard says so. Cost: convert
**three** logs (`product-backlog`, `sdd`, `sprint-backlog`), not nine or ten. A print-source exemption is
documented for unfetchable books, taken from the `risk-register` [33] case.

**BUILT 2026-07-28, and building it proved the finding above wrong.**
[`tools/check-research-logs.py`](tools/check-research-logs.py) runs in CI with 48 mutation-checked fixture
assertions ([`tools/test-check-research-logs.py`](tools/test-check-research-logs.py)). Writing it required
reading every source in the tree, and **the three bundles this finding accused of carrying no retrieval
status carry it in full.** They use a **third numbered layout** (`n. **[Tier N] Author. "Title."** url -
**status** - Supports: ...`) under `###` dimension headings, and each of their 73 sources has the same
three-token enum the prose logs use. All three open with a retrieval-status legend. **The audit matched two
regexes, found neither, and wrote down the absence as a fact** - against the rule this same section had
already earned: an unverified absence is a to-do, not a finding. That makes three times this class has
appeared here, and the first two were caught by review rather than by measurement.

Measured across all **430** sources on 2026-07-28: prose 7 logs / 271 sources, list 3 logs / 73 sources,
table 6 logs / 86 sources. Prose and list carry url, tier, enum status and `Supports:` throughout, minus six
entries that said `Corroborates` or `Additional support:` and one cross-reference missing its URL, all now
relabelled without changing a claim. **The table logs carry neither a URL nor an enum token, for any
source.** So the gap was the opposite of the record: no conversions were needed, and the six logs the
finding never mentioned are the ones that fail. See **DF-4**.

The check gates 12 of 18 logs and 472 of 558 sources, accepts all three numbered layouts, fails a log it
cannot parse rather than passing it quietly, and prints both its exemptions and its own limits every run.

**DF-5, 2026-07-28. The counts in this file drift every single time a bundle lands, and this is the fourth
occurrence.** Found by an adversarial review of the `product-strategy` change, which caught this file still
reporting sixteen bundles, 61 and 60 self-test assertions, and 10 of 16 gated research logs, hours after all
five numbers had changed. The same class hit the session log, `product-vision`, and the two self-test counts
before it. **The pattern is exact: every count this repo GENERATES is fresh, and every count it retypes into
prose is stale.** The README's bundle count is the counter-example that proves it, because it carries a
`<!-- bundle-count: N -->` marker that `gen-manifest.py --check` compares against reality, and it has never
drifted since.

**CLOSED 2026-07-28 by [`tools/check-counts.py`](tools/check-counts.py)**, after a fifth occurrence: a
README badge had been sitting at 11 of 27 Tier-1 types while the real figure reached 17, and the freshness
banners in [`roadmap.md`](docs/internal/roadmap.md) and [`plan.md`](docs/internal/plan.md), both added on
2026-07-26 specifically to manage staleness, had themselves gone stale on their decision-record count within
two days.

Each participating document now carries a marker listing the repository facts it quotes:
`<!-- counts: bundles=47, tier1=24, adrs=35 -->`. The check recomputes each from the tree and fails on
disagreement. **It says plainly what it cannot do**: it compares markers, not prose, so a green run means no
number has changed since an author last confirmed the text, never that the text is right. Its failure
message says "re-read the document", not "edit the marker", because editing the marker alone would recreate
the defect with extra steps.

Five documents are marked: STATE.md, README.md, roadmap.md, plan.md and buildout-specs.md.

**SIXTH OCCURRENCE, 2026-07-28, found by the `product-roadmap` review, and it is the most instructive one.**
The change that built `check-counts.py` listed the README badge among the things it fixed. It fixed the
**Tier-1 floor** badge and left three other numbers stale **in the same file**: the bundles badge said
**12** against 18, the families badge said **3** against 5, and the summary table said **25 ADRs** against 29.
The Tier-1 badge's own `alt` text still read "11 of 27" while the image it labelled read 17. STATE.md
meanwhile said "twenty-seven ADRs (through 0027)". **Every one of these sat 115 lines away from a marker the
check reads and passes.** CI was green throughout, correctly: the check compares markers, says so on every
run, and this is exactly the blind spot it declares. The lesson is not that the check is weak. It is that
**a gate that names its limit still needs a reader to cover that limit**, and the review layer is where that
happens. Also corrected: the bundle's own format arithmetic said "eight candidates, five rejected" while
naming **six** distinct rejections, an error that originated in the research fan-out and propagated
unchallenged into the research log, the companion, the history file, STATE.md and the commit message. Three
plus six is nine.

**And one channel the check cannot reach at all:** the session log's `=== STATE ===` block described the
unmerged branch tip as though it were `main`, wrong on four of five figures. Session logs live in gitignored
`_local/`, outside the check's universe, and that block is what the next session reads first.

**SEVENTH OCCURRENCE, 2026-08-06, and it is the same sentence as the sixth.** Found by reviewing the previous
session's log against the tree rather than by any check. The Decision records row said **"thirty-four ADRs
(through 0034)"** while thirty-five existed. That is the sentence the sixth occurrence above records as having
read "twenty-seven ADRs (through 0027)": same file, same row, corrected once, stale again eight records later.
The Bundles row separately said **"the remaining work is seven bundles and no contracts"** while contradicting
itself three sentences earlier with the correct figure of three.

**Both mechanisms are worth recording, because the first is the one this section's own text warns against.**
The paragraph above states that the check's failure message says "re-read the document", not "edit the
marker", *because editing the marker alone would recreate the defect with extra steps*. PR #71 (the
`prototype-brief` admission record, [ADR 0035](docs/internal/decisions/0035-prototype-brief-fails-the-admission-test.md))
bumped this file's marker from `adrs=34` to `adrs=35` and left the sentence fourteen lines below it reading
thirty-four. CI was green, correctly. The Bundles row failed differently and worse: PR #73 (the
`standing-standards` pair) **rewrote that entire row**, got the new backlog right in one sentence, and left
the superseded figure standing three sentences later inside the text it was editing.

**A sweep of all five marked documents on 2026-08-06 found no other live drift.** README's "six bundles" is
delivery-docs' real membership and `buildout-specs.md` agrees with itself in both its table and its prose. So
the defect is not spreading. It is recurring in one file, in the two rows every bundle PR touches, which is a
narrower and more tractable shape than the first six occurrences suggested. The second mechanism is also the
one no marker check could ever reach: **a row that disagrees with itself**, where both figures are prose and
neither is a marker, so there is nothing for a checker to compare.

**DF-6, 2026-07-30. Sixteen of nineteen worked examples are their own template's guidance text relocated,
and the convention adopted to prevent it does not work.** This is the largest defect the library has found in
itself.

A template's guidance comments carry `GOOD:` and `WEAK:` snippets illustrating each section. The worked
example is supposed to demonstrate the template **independently**. When the example is the hint reworded, a
reader who has read the comments learns nothing from the example, and the bundle ships two copies of one
idea while appearing to ship two artifacts.

**It recurred four times, and the third and fourth are the ones that matter.** `product-strategy` had it in
seven of eight sections. The fix adopted then was a convention: *use a different scenario in the guidance
comments than in the worked example*. `product-roadmap` then shipped it in three of eight sections, one
sentence verbatim. `okrs` then shipped it **with the different scenario actually in place** - a hiring
platform in the comments, Acme Analytics in the example - because the reuse lives in the **sentence
skeleton**, not the subject. Every noun was swapped and the skeleton survived intact, including a literal
reused number. **Scenario separation is necessary and not sufficient, and no amount of author discipline
fixes a defect the author cannot see themselves committing.**

**[`tools/check-example-independence.py`](tools/check-example-independence.py) now gates it**, and it runs in
CI. It extracts every GOOD and WEAK snippet from a bundle's templates, extracts the example's prose, and
reports shared word runs; eight or more informative words is a copied passage.

**On first run it failed 16 of 19 bundles, which is the finding.** All 16 were triaged by reading them
against their raw comment blocks, and **there were zero false positives.** The check was also found to
**under-report**: at least two known verbatim copies escape because an inserted article breaks the run below
threshold. No document-type exemption was warranted; the Connextra story skeleton, Given/When/Then, and MADR
headings all fall below the informative-word floor, and every surviving run carries invented proper nouns,
figures or IDs. The worst cases are total: `acceptance-criteria` copied five of its six guidance sections
verbatim including a whole Given/When/Then scenario, `adr`'s example title is character-identical to its
hint, and `product-vision`'s single example is patched together from the hints of all four of its formats.

**The sixteen are grandfathered at a measured ceiling that may only shrink**, in the pattern
`check-research-logs.py` established: named, with a reason, printed loudly on every run, and never a pass.
132 copied passages are outstanding. A bundle not on the list fails on its first copied passage, and a listed
bundle fails if its count rises. The mechanism deletes itself when the map empties.

**Two bugs in the check itself were found by the same triage and fixed before it shipped**: n-grams were
being built across the join between two snippets, matching text no hint contained (67 ghost runs), and one
copied passage was reported as many overlapping windows because suppression compared strings rather than
positions. Fixing both dropped the reported lines from 159 to 132 **without changing which bundles fail**.

**DF-4, 2026-07-28. Six research logs cannot satisfy the retrieval contract, and it took writing the check
to find out.** `acceptance-criteria` (10 sources), `adr` (22), `prd` (12), `release-notes` (10), `rfc` (20)
and `user-stories` (12) use the numbered-table layout. **Not one of those 86 sources carries a URL**, and no
retrieval cell carries an enum token; the column holds prose such as "Fetched and verified 2026-07-16",
"URL confirmed live 2026-07-16; body not re-verified claim by claim" and "BLOCKED. HTTP 403 to automated
fetch". The prose is often *more* informative than a token. It is also unparseable, and without a URL the
source is not traceable at all: a reader cannot get from the log to the thing it cites.

These six are the library's oldest bundles, and they predate the honest-retrieval conventions that
methodology 0.2.3 codified after the WP-10 citation pass. That is the same shape as DF-3: the parts of the
tree written before a rule existed are the parts that do not follow it.

**Exempted by name in [`tools/check-research-logs.py`](tools/check-research-logs.py), with the measured
reason and the date, and printed on every run.** Not weakened away: the contract stays whole and these six
are visibly outside it. **Closing DF-4 means re-fetching 85 sources**, because a URL cannot be invented and
a retrieval status cannot be claimed for a fetch nobody performed. That is a research job of roughly one
bundle's cost, and it is deliberately not being done in the same change that ships the gate.

**DF-3, 2026-07-26. The documents this repo gates for freshness stayed fresh; the ones it does not gate
drifted.** Found by checking whether the roadmap and release plan had been updated with the format-axis
decision. They had not, and neither had anything else: `CHANGELOG.md`'s `[Unreleased]` section was **empty**
across **28 commits**, nine bundles, five family contracts and fourteen decision records since `v0.1.0`.

This is close to a controlled experiment, inside one repository, with one author and one period. **Gated for
freshness:** `manifest.json`, the atlas, the ADR index, all three fresh, and each check written only after
the corresponding drift had already been found in the tree. **Not gated:** `CHANGELOG.md` (stale by 14
decision records), `roadmap.md` and `plan.md` (stale by 8 each). The only variable is enforcement.

The irony is exact: this file's own charter says the fix for a plan that lies about the tree "is not
*remember to update the plan*; it is to have one short file that is cheap to keep honest." The repository
proved itself right and then did not apply the lesson to its changelog.

**FIXED 2026-07-26.** `[Unreleased]` is backfilled, and [`tools/check-changelog.py`](tools/check-changelog.py)
now fails CI if any post-0.1.0 decision record is missing from it. The check found a real omission on its
first run: **ADR 0021 was absent from the backfill I had just written by hand.** It is deliberately shallow,
proving only that nothing is missing rather than that any entry is good, and it prints that limitation on
every run.

## Findings the library raised about its own ecosystem

Building a bundle turns out to be an audit of everything the bundle touches. The ADR bundle
(2026-07-14) surfaced two defects outside this repo; the RFC bundle (2026-07-16) surfaced a third.
All are **recorded, not silently patched**, because a template library that quietly edits its
neighbors is worse than one that reports.

| # | Finding | Where it lives | Status |
|---|---|---|---|
| **EC-1** | **`develop-adr` (pm-skills) ships a Nygard-format ADR template**, diverging from the MADR v4 convention the org standardized on for its own decision records (mandated by `jp-init-project` SKILL.md lines 8 and 98, adopted here by [ADR 0011](docs/internal/decisions/0011-madr-v4-at-docs-internal-decisions.md), and verified in use by `agent-config-toolkit`). An agent invoking that skill inside an org repo produces records in the wrong format. This bundle follows MADR and ships a Nygard-to-MADR mapping table in `adr_guide.md` so the two interoperate. **Reported to pm-skills 2026-07-16** as a durable audit ([PR #238](https://github.com/product-on-purpose/pm-skills/pull/238), `docs/internal/audit/2026-07-16_adr-format-divergence.md`): reported, not patched, because the skill's output format is a genuine decision (it is a public product; Nygard is the best-known ADR format; the MADR mandate governs the org's *own* records). **Two corrections, 2026-07-16.** (1) This row previously claimed MADR v4 was "in use by `agent-config-toolkit` and `thinking-framework-skills`". The second half was false: `thinking-framework-skills` has no tracked `docs/internal/decisions/` and no MADR reference at all. The mandate is real; adoption is partial. (2) The path given was `.claude/skills/...`, which is gitignored in pm-skills; the tracked source is `skills/develop-adr/references/TEMPLATE.md`. Re-checking also surfaced a second locus the original finding missed: pm-skills' `docs/internal/audit/README.md` plans "e.g., Nygard format ADRs" for a `docs/internal/decisions/` folder that does not exist yet. | `pm-skills`, `skills/develop-adr/references/TEMPLATE.md` | Reported 2026-07-16; decision open, for the pm-skills maintainer |
| **EC-2** | ~~Master catalog entry 64 (ADR) classifies the type as single-size ("S only").~~ **RESOLVED 2026-07-16.** MADR ships a minimal and a full template, so the type earns two weights. The catalog entry is corrected (now `S/L`, with a dated correction note), and a catalog-header note now states that all size calls are hypotheses. The bundle ships `lean` + `full`. | [`docs/internal/catalog.md`](docs/internal/catalog.md), entry 64 | **Resolved** |
| **EC-4** | **pm-skills covers no testing or QA work at all.** Verified 2026-07-25 by enumerating every tracked skill (`git ls-files 'skills/*/SKILL.md'`, 68 skills): none produces a test plan, a test case, or a bug report, and none carries a QA-facing job. The two near-misses are not counter-examples: `tool-design-sprint-test-and-score` is design-sprint usability testing, and `deliver-edge-cases` is a specification artifact, though its own description does name "during QA planning" and "when preparing QA test plans" as uses, which makes it the one honest `pairs_with` a `qa-docs` member can claim (now pinned in `tools/known-skills.txt`). This is a whole-stage gap, not a missing skill: `atlas/catalog-data.json` carries **13** types at `stage: testing` (3 Tier-1, 10 Tier-2) and the org's skill library addresses none of them. Same class as EC-3, one level up. Found while adopting the qa-docs contract ([ADR 0026](docs/internal/decisions/0026-adopt-qa-docs-family-contract.md)). | `pm-skills` (absent skills) | Open, for the pm-skills maintainer |
| **EC-3** | **No `develop-rfc` skill exists in pm-skills.** The org ships `develop-adr` (a skill for the decision *record*) but nothing that generates an RFC (the *proposal* that precedes it), even though the RFC comes first in the sequence. An agent can be told to record a decision but not to propose one. The RFC bundle's `pairs_with` is therefore empty and the template is filled by hand. Not a defect in existing code, a gap in coverage. | `pm-skills` (absent skill) | Open, for the pm-skills maintainer |

Worth noting what EC-2 implies: **the catalog's size calls are hypotheses, not facts.** One of the
27 Tier-1 entries has now been checked against primary evidence and did not survive. The other 26
have not been checked. Expect more corrections as bundles get built, and treat the catalog's
`size_variant` column as a starting guess rather than a specification. The catalog now says this
about itself, in a header note.

## Gate coverage, stated honestly

The gate automates roughly **half** the methodology's Definition of Done (audit finding D-01). Seven checks run; the research-tracing, guidance-comment-structure, companion-skeleton, guide-structure, and history-content clauses have **zero** automation and are human-verified. Gate hardening is roadmap WP-11 in milestone M1, now partly done (see below).

One honest qualifier: the gate covers about half the DoD. Since M0 it **does** run in CI on every push and PR, and branch protection requires it to pass before merge, so for the half it covers, "enforceable, not aspirational" is finally true rather than aspirational.

**The YAML gap is closed (2026-07-16).** The ADR bundle had shipped with invalid YAML in both template frontmatters (`decision-makers: [{{decision_makers}}]` parses as a flow mapping with an unhashable key) and **the gate passed it green**, because it read `sizes_available` with a regex and never parsed YAML as YAML. Check **G (frontmatter YAML)** now closes that: the meta and every template/example frontmatter must parse, which forces placeholders to be quoted. This needed a YAML parser, which the stdlib lacks, so [ADR 0014](docs/internal/decisions/0014-gate-may-use-pyyaml-for-frontmatter-validity.md) grants the gate one dependency (PyYAML) for this one check; the other six stay pure stdlib and G SKIPs (honestly, not as a pass) if PyYAML is absent locally. CI installs it, so G is enforced. Verified by reintroducing the original bug and watching G fail.

**What remains of WP-11 is the hard half: citation-tracing.** Check E confirms a companion's inline citations *resolve* to anchors; nothing checks that the anchored source *supports the claim*. That is the failure mode that produced ~15 defects in the ADR bundle across three review rounds, it is still entirely human-verified, and it may not be fully mechanizable. Tracked as the open remainder of WP-11.

**WP-10 (citation integrity pass) is done, 2026-07-16, and it is the strongest evidence yet for the paragraph above.** All four delivery-docs bundles were verified against raw sources; every one had been passing the gate green the whole time. **28 defects across four bundles**, including three the gate is structurally incapable of seeing:

- **Two factual errors.** Gherkin is 2008 (Cucumber, Hellesoy), not 2007, and the word "Gherkin" appears nowhere in the Dan North article it was cited to. Cagan's "Revisiting the Product Spec" is 2006, not 2007, in a sentence whose whole point was how long he has held the position.
- **Two unverifiable quotations**, both now de-quoted: one from a paywalled post ("This post is for paid subscribers"), one from a domain that times out. Neither could ever have been checked.
- **Claims attributed to authors who do not make them.** Bill Wake does not say stories are "sized to fit inside one iteration" (he says "at most a few person-weeks"); Ranorex was cited five times and supports two.
- **Uncited padding the gate cannot catch**, exactly as predicted: check E fails an inline citation with no anchor but **never an anchor with no citation**. PRD refs 8 and 12 had zero citations each.

**The audit itself was wrong once.** WP-10 instructed "Keep a Changelog corrected to 1.1.2 with root URL". The spec site serves **1.1.0** as canonical and redirects `/en/1.1.1/` and `/en/1.1.2/` back to it; the repo tags the audit likely read are site releases, not spec versions. The existing citation was already correct. **Following the roadmap on faith would have introduced the defect class WP-10 exists to remove.** The roadmap row was withdrawn and corrected instead. A finding is a claim, and claims get checked.

**The durable fix shipped with it:** methodology 0.2.3 codifies four source conventions ([§6.1](templates/methodology.md#61-one-entry-one-source-no-combined-entries) one entry one source, [§6.2](templates/methodology.md#62-retrieval-status-must-be-honest) honest retrieval, [§6.3](templates/methodology.md#63-blocked-and-paywalled-sources) blocked/paywalled, [§6.4](templates/methodology.md#64-books-and-pre-web-sources-no-url) books), and the Definition of Done gained five checks so they are conditions of shipping rather than advice. **Combined entries were the single largest root cause**: they destroy traceability, launder sources with no URL behind a sibling's link, and attach claims to sources that do not make them.

## Next milestone

**M1 is complete (2026-07-17): [v0.1.0](CHANGELOG.md) is tagged.** All five work packages landed; the
table below is the record. Two open questions that gated M2 were also closed the same day: TX-1 (the
second taxonomy axis, [ADR 0015](docs/internal/decisions/0015-second-taxonomy-axis-phase-xor-classification.md))
and TX-2 (the catalog `phase` -> `stage` rename). Plus DF-1, the first dogfood finding, found by use and
fixed in `release-notes` 0.1.1.

**M2 is complete (2026-08-07), and its exit was larger than this section used to describe.** Its first items landed 2026-07-17, with WP-20's graduation confirmed already done. **The Tier-1 floor build-out ([ADR 0021](docs/internal/decisions/0021-complete-the-tier-1-floor.md)) was adopted after the roadmap was written and folded into this milestone**, so M2 spanned four releases (`v0.2.0` through `v0.3.1`) rather than the single `v0.2.0` the roadmap names, and ended with the library at **Gold (advanced)** on the Advanced Skill Library Standard, measured in CI:

| WP | What | State |
|---|---|---|
| **WP-20** | HY-2 decision + graduation | **Done (2026-07-12, [ADR 0009](docs/internal/decisions/0009-scaffold-graduation-flat-templates.md)).** The flat `templates/` scaffold graduated before M2, so WP-22's machine surfaces are built against final paths, satisfying the roadmap's ordering note. Confirmed 2026-07-17; the only unmet deliverable was a redirect note in the gitignored `_local/`, which is not a tracked artifact. |
| **WP-21** | Metadata schema (`tools/meta.schema.json`; gate check J validates every meta against it) | **Done 2026-07-17 (#20).** The schema encodes `phase` XOR `classification` (ADR 0015) and codifies the 18 fields the six metas carry; check J enforces it in CI, adversarially tested against a 37-case battery hardened by an independent red-team. [ADR 0016](docs/internal/decisions/0016-adopt-machine-checkable-metadata-schema.md) (the schema), [ADR 0017](docs/internal/decisions/0017-gate-may-use-jsonschema-for-meta-validation.md) (the jsonschema dependency). The worked RFC example [RFC-0001](templates/rfc/rfc_example.md) *was* this proposal and is now accepted, written from into ADR 0016. |
| **WP-22** | Machine catalog (`manifest.json`; `tools/gen-manifest.py`; freshness check) | **Done 2026-07-17 (#22).** `manifest.json` is generated from the metas and committed; `gen-manifest.py --check` fails CI on drift or a stale README count marker (audit C-03). Delivers RFC-0001's second artifact. [ADR 0018](docs/internal/decisions/0018-machine-catalog-generated-manifest.md). |
| **WP-23** | Selection metadata (`default_size`, `sizing_guidance`, `approx_tokens`) | **Done 2026-07-18 (#23).** Authored `default_size` (checked against `sizes_available` by check F) and `sizing_guidance` in every meta; a generated `approx_tokens` estimate per variant in the manifest (stdlib chars/4 heuristic, no tokenizer dependency). [ADR 0019](docs/internal/decisions/0019-selection-metadata-and-approx-tokens.md). |
| **WP-24** | Family contract (`delivery-docs`) + gate check | **Done 2026-07-20 (#24).** The `delivery-docs` contract ([docs/internal/contracts/delivery-docs.md](docs/internal/contracts/delivery-docs.md)) is adopted and enforced by check K (phase/status/size shape + contract resolves). Check K's first run found the contract's `methodology: generic` rule contradicted three members' honest values, so methodology was made descriptive, not gated ([ADR 0020](docs/internal/decisions/0020-adopt-delivery-docs-family-contract.md)). Methodology-specific *packs* (Scrum/XP/SAFe collections) reserved as a Tier-2 future. |
| **WP-25** | Fill tooling (`tools/strip-template.py`; `filled_by`/`fill_method` fields) | **Was the one M2 item quietly dropped rather than delivered; shipped late, under another number.** The sentence that stood here until 2026-09-11 said "`tools/strip-template.py` does not exist", which was true when verified on 2026-08-14 and **false from 2026-09-05**, when WP-50 shipped it alongside `validate-fill.py` in #125. The roadmap's WP-50 row recorded that; this row did not, so the two documents disagreed for five weeks. What the 2026-08-14 check found is still worth keeping: `filled_by` appeared in **zero** files under `templates/`, and still does, because it is stamped onto a *filled copy* and never onto a template. The skill `plt-fill-template` covers the fill path a user actually walks, so the gap is narrower than it looks, but the deliverable named here was never built and nothing recorded that. Its spec survives as the untracked `spec_lp1-use-template-flow.md` and it is roadmap **WP-50**, in M5. |
| **WP-26** | Freshness automation v1 | **Half done.** The link check shipped and is CI-blocking ([`tools/check-links.py`](tools/check-links.py)), and the research-log gate shipped as [`check-research-logs.py`](tools/check-research-logs.py). The `fetch_status` column this WP named appears in **zero** research logs: [ADR 0029](docs/internal/decisions/0029-gate-the-research-log-contract-not-its-layout.md) gates the log's *contract* rather than its layout, and the retrieval conventions live in methodology section 6 instead. The column was superseded, not forgotten. |
| **WP-27** | Docs tree | **Done, and past its own scope.** `CONTRIBUTING.md` exists and the repository now carries a full four-part documentation tree (`docs/tutorials/`, `docs/how-to/`, `docs/reference/`, `docs/explanation/`), shipped 2026-08-07. Two files this WP named by path do not exist: `docs/reference/gate-checks.md`, whose ground is covered by [`docs/explanation/what-the-gate-proves.md`](docs/explanation/what-the-gate-proves.md), and `docs/reference/metadata-schema.md`, which has no equivalent. |
| **WP-28** | Release v0.2.0 | **Done.** Tagged, with a release note written by filling this library's own `release-notes` template. Four further tags have shipped since. |

**Direction, updated 2026-08-22: the floor is complete, M3 is under way, and the build order is now the maintainer's own.** [ADR 0021](docs/internal/decisions/0021-complete-the-tier-1-floor.md) amended grow-by-pull **for the Tier-1 floor only**, and that floor is now complete: 26 bundles cover all 25 templatable Tier-1 types, every family contract is adopted, and the build backlog is empty. **The override has therefore expired on its own terms**, and the roadmap's original ordering (floor, then wedge, then proof, then reach) resumes. **Tier-2 and Tier-3 are no longer demand-gated, and as of 2026-08-22 they are labelled rather than undifferentiated.** [ADR 0039](docs/internal/decisions/0039-maintainer-discretion-replaces-the-pull-gate.md) made discretion govern whether a type may be built; [ADR 0041](docs/internal/decisions/0041-maintainer-preference-sets-the-build-order.md) makes the maintainer's preference and need govern the order, because the queue has received zero issues since it shipped and a ranking input that has never been non-zero cannot rank. Every catalog type now carries a generated `state`: **27 `built`, 176 `candidate`, 2 `out-of-scope`** (`wireframe` and `interactive-prototype`, per [ADR 0030](docs/internal/decisions/0030-templating-scope-markdown-documents.md)). **`candidate` means eligible and unranked, not queued**, and no *bundle* is scheduled. (One non-bundle track now is: the site, planned in [`docs/internal/site-plan.md`](docs/internal/site-plan.md) and adopted by [ADR 0046](docs/internal/decisions/0046-the-site-is-astro-starlight-under-pattern-s.md) on 2026-09-11. **S0 shipped 2026-09-21 in `v0.9.0` and the site is live at <https://product-on-purpose.github.io/product-lifecycle-templates/>**, rendering all 35 bundles from the tree with five guards between the build and the deploy; its spec is [`site-s0-spec.md`](docs/internal/site-s0-spec.md), all 20 criteria met. *(This sentence read "Nothing is built" until 2026-09-21, which is the forward-looking-prose failure the release process names as step 7: shipping falsifies sentences nobody edited.)* S1 and beyond are unscheduled. *(Corrected 2026-09-15: this sentence ended "and its own section 10.1 asks that everything past the skeleton wait on one real fill", which was already false when written. [ADR 0047](docs/internal/decisions/0047-the-usage-precondition-leaves-the-language-too.md) rewrote section 10.1 the same day and it now reads "S0 through S3 run whenever the maintainer wants them to." This was the third surviving copy of the usage gate regrown as a sequencing preference - the others were in ADR 0046's More Information and the plan's own section 14 - which is DF-5's shape applied to a rule instead of a count: the repeal landed in one document and three others went on quoting the repealed text.)* Node was decided by ADR 0046 and the dependency-update policy by [ADR 0051](docs/internal/decisions/0051-site-dependency-updates-follow-the-family-dependabot-pattern.md) on 2026-09-15; nothing about the site now waits on a maintainer decision.) **58 of the `candidate` types are marked `rarity: common`**, so the pool is real: what is missing is a decision about each, not permission. *(Counts corrected and gated 2026-09-11: this sentence had read 26/177/61, wrong in all three, and the 61 was never true at any point - the catalog said 59 the day it was written. All four numbers are now facts `check-counts.py` recomputes from `atlas/catalog-data.json`, so the next drift fails CI instead of aging quietly. This is DF-5 for the sixth time.)*

**M3, first usage and wedge, is under way, and as of 2026-09-11 it gates nothing** ([ADR 0047](docs/internal/decisions/0047-the-usage-precondition-leaves-the-language-too.md)). It was described here as the milestone the library "has deferred at every opportunity", which read as an accusation and worked as a gate; ADR 0043 had already removed the usage precondition from policy on 2026-09-03 and the prose had not followed. **WP-30** (LP-2 grade-my-doc, the wedge itself) was **built 2026-08-19** after its build spec sat complete and idle since 2026-07-10, and it is **built, not validated**: most of its acceptance criteria need documents this repository does not have, and no external document has been graded. Two of its four work packages are still unstarted: **WP-31** (one real fill) and **WP-33** (outreach, the only work package that creates demand rather than capturing it). The fourth, **WP-32** (demand capture), is **half built**: the three intake templates in `.github/ISSUE_TEMPLATE/` shipped 2026-08-07 and have received zero issues, and the remainder is specified in [`pull-queue-spec.md`](docs/internal/pull-queue-spec.md).

**No bundle is called "proven", "verified" or "validated" on the strength of a green gate**, and that restraint is gate-enforced on the site and mutation-tested. [ADR 0047](docs/internal/decisions/0047-the-usage-precondition-leaves-the-language-too.md) removed the scheduling gate and left the claim discipline standing; [ADR 0055](docs/internal/decisions/0055-retire-the-zero-fills-disclosure.md) retired the separate requirement to *publish a fill count*, which was a negative disclosure rather than a guard against a false claim. Nothing waits on a usage signal; nothing is *claimed* without one either. All 33 bundles are `beta`.

Full definition: [`docs/internal/roadmap.md`](docs/internal/roadmap.md), whose status column was refreshed 2026-08-14. What is specified versus merely planned: [`docs/internal/plan-inventory.md`](docs/internal/plan-inventory.md).

### M1 record

| WP | What | State |
|---|---|---|

| WP | What | State |
|---|---|---|
| **WP-10** | Citation integrity pass (A-01..A-06) | **Done.** All four delivery-docs bundles verified against raw sources; 28 defects fixed; methodology 0.2.3 codifies the source conventions so the class does not recur. One WP-10 instruction was itself wrong and was withdrawn rather than executed. |
| **WP-11** | Gate hardening v1 | **Done, except the half that may be impossible.** All six named items shipped 2026-07-17: reverse citation direction, meta placeholder scan, history-documents-version, `pairs_with` against a pinned skill list, `related_templates` resolution with the `future:` convention, and heading comparison on (level, text) tuples. Seven checks became nine, each adversarially tested to prove it fails when it should. **The first run of the new padding check failed the `rfc` bundle**, catching three uncited references the author had noticed and rationalised away the day before. Citation-tracing (does the source *support* the claim?) remains open and may not be mechanizable. |
| **WP-12** | Decision closure (D2, D3) | **Done 2026-07-17.** Both resolved by test and by reading the spec, and both answer the same question: **the ecosystem's unit is the skill, not the template.** The CLI installs nothing from this repo because it ships no `SKILL.md`; the spec has no template resource type at all. The pair took under an hour once attempted, having sat open 18 days against a three-day SLA. |
| **WP-13** | Consumer quickstart | **Done 2026-07-17.** Six literal steps, leading the README. Claim reconciliation found the front door claiming deterministic agent selection that does not exist, a family called "verified" days before 28 defects were found in it, a stale four-bundle list omitting all of `decision-docs`, and a `docs/decisions/` path that is both nonexistent and org-forbidden. |
| **WP-14** | Release v0.1.0 (dogfooded release note) | **Done 2026-07-17.** CHANGELOG in Keep a Changelog 1.1.0, [release note](docs/releases/v0.1.0.md) filled from the library's own lean template, tag pushed. **The dogfood worked as intended: it produced DF-1 on its first use** (see below). |

Full definition: [`docs/internal/roadmap.md`](docs/internal/roadmap.md).

## Open decisions, with ages

### Decision triage, 2026-08-21, the first one

**This is the monthly decision-triage half of VL-3 (maintenance cadence), started ahead of its M6
schedule.** Running it does **not** resolve VL-3: the cadence ADR that would fix a schedule and create
calendar entries is still WP-61 in M6 and still stops for the maintainer. What starts here is the practice,
because **the SLA rule below has existed since 2026-07-17 and nothing has ever swept against it.**

| Item | Open since | Age | Stated cost | Verdict |
|---|---|---|---|---|
| **D1**, build the Layer 1 generator | 2026-06-29 | **53 days** | n/a | **Not eligible, and correctly so.** D1's cost is not effort, it is evidence: it needs a real customization to observe, which is WP-33's output. **Deferring it is the decision**, re-affirmed here rather than left to drift |
| **VL-3**, maintenance cadence | 2026-07-02 | **50 days** | n/a | **Not eligible on cost, and half-actioned by this table.** The quarterly source pass stays at M6. The monthly half needed no decision to start |
| [`guide-rubric-spec.md`](docs/internal/guide-rubric-spec.md) **section 4 item 2**, whether the checklist guides convert to scored rubrics | 2026-07-27 | **25 days** | **Unstated.** In practice: convert one and read it | **Not triggered, and that is the finding.** See below |
| [`pull-queue-spec.md`](docs/internal/pull-queue-spec.md) **section 4 open question**, does an unattributed request count as a pull | 2026-08-14 | **7 days** | **Unstated.** A recommended answer is already written | **Not triggered**, same reason |
| **D5**, the demand-rule ADR | 2026-08-14 | **7 days** | M | Not an SLA item; it is a deliverable that stops for the maintainer. Its content is now written, since `pull-queue-spec.md` section 4 was rewritten 2026-08-21 |

**What the first triage found, and it is the reason to run one.**

**The SLA has a loophole, it is load-bearing, and this repository already documented it once without
noticing it was general.** The rule binds "any open decision whose stated resolution cost is under two
hours". VL-1 (business model) sat **43 days** against it, and the entry recording its resolution says
plainly that this happened because it carried **no stated resolution cost, which is why it never triggered
the SLA**. That was written as a fact about VL-1. **It is a fact about the rule**, and two more items are
sheltering under it right now: both open questions above have no stated cost, so neither can ever breach a
rule that only measures items that name one. **An estimate is the trigger, so omitting the estimate is the
exemption.**

Not fixed here. Amending the SLA is a change to how this library governs itself, which stops for the
maintainer, and **naming the loophole on the day the first sweep found it is what a triage is for**. The
minimal repair, if wanted: an open question with no stated cost is triaged as **under two hours until
someone says otherwise**, which inverts the default so silence costs attention rather than buying time.

**One scope gap, surfaced by the same sweep.** `guide-rubric-spec.md` section 4 item 2 names **four**
checklist guides. The tree has **twelve** guides carrying a checklist with no scale and no threshold,
counted 2026-08-19 by testing every guide for a scored-rubric table rather than from a list. The spec's
scope was set against a **16-guide** tree on 2026-07-27 and the tree now holds **26**. The four it names
are still in the twelve; the other eight were never in anyone's scope. **This is not drift in the spec, it
is the population growing out from under it**, and it makes the open question larger than the spec presents
it.

**Next triage due 2026-09-21**, if the cadence holds. Nothing enforces that date, which is the honest state
until WP-61 lands.


| ID | Decision | Open since | Cost to resolve | Scheduled |
|---|---|---|---|---|
| D1 | Build the Layer 1 generator, or not | 2026-06-29 | n/a | Correctly gated on a usage signal |
| ~~D2~~ | ~~Does `npx skills add` install this repo~~ **RESOLVED 2026-07-17: no.** Tested: the CLI clones the repo and installs **nothing**, reporting "No valid skills found. Skills require a SKILL.md with name and description." Verified against a control (`skills add product-on-purpose/pm-skills` succeeds), so the CLI and the org path both work; **this repo is the gap, because it ships no `SKILL.md`.** Unlock is known and cheap: ship one (roadmap LP-2). | 2026-06-29 | 30 min | **Resolved** |
| ~~D3~~ | ~~agentskills.io resource type for templates~~ **RESOLVED 2026-07-17: there is no template resource type.** The [Agent Skills specification](https://agentskills.io/specification) defines exactly **one** unit: a skill, i.e. a directory containing `SKILL.md` (`name` and `description` required; `name` must match the parent directory). **Templates are explicitly an optional bundled asset inside a skill**, not a resource of their own: `assets/` "Contains static resources: Templates (document templates, configuration templates)". A template library is therefore only listable by being wrapped in a skill. | 2026-06-29 | 1 hour | **Resolved** |
| ~~D4~~ | ~~Regulated-industry tier appetite~~ **RESOLVED 2026-08-14: no, for now, and deliberately.** Tier-3 regulated content (FDA design controls, ISO 14971, SOC 2, GDPR) is **not** pursued. The reason is not lack of interest but an obligation this library has not committed to: regulated templates carry a **currency burden**, meaning the regulation text must be re-verified at authoring time and on a cadence forever, and the QMSR retitle effective 2026-02-02 is the standing example of what happens when it is not. A blank-but-wrong regulated template is worse than none. **Re-opens on a pull from a real regulated team**, at which point the burden is being accepted for a named reason rather than speculatively. Note that [ADR 0039](docs/internal/decisions/0039-maintainer-discretion-replaces-the-pull-gate.md) does **not** unblock this: maintainer discretion governs which types get built, and this tier is closed on a separate ground. | 2026-06-29 | n/a | **Resolved** |
| ~~TX-1~~ | ~~Does this library need a second taxonomy axis?~~ **RESOLVED 2026-07-17: yes, `phase` XOR `classification`** ([ADR 0015](docs/internal/decisions/0015-second-taxonomy-axis-phase-xor-classification.md)). Not a judgment call but a verified partition: parsing all **68** tracked `SKILL.md` in pm-skills gives **30** phase-only, **38** classification-only, **0** both, **0** neither. The Tier-1 set already contains phase-less types (Risk Register, RAID Log, Status Report, Definition of Done). WP-21 will require `phase XOR classification`. (The old row's "89 of 175 / 86" counts were inflated ~2.5x by counting gitignored `.claude/skills/` build copies; the canonical count is 68. ADR 0003 carries the correction.) | 2026-07-12 | ~1 hour | **Resolved** |
| ~~TX-2~~ | ~~The catalog's `phase` field is a different vocabulary from the bundles' `phase`, under the same name.~~ **RESOLVED 2026-07-17 (#18): the catalog field was renamed to `stage`, so `phase` is now unambiguous library-wide.** The catalog/atlas `phase` had ~30 values (`ideation`, `strategy`, `governance`, `communication`, ...); the bundle/pm-skills `phase` has six (`discover`...`iterate`), with near-collisions (`discovery`/`discover`, `definition`/`define`, `measurement`/`measure`). That is a document *stage*, not a lifecycle phase. Decided 2026-07-17 (alongside [ADR 0015](docs/internal/decisions/0015-second-taxonomy-axis-phase-xor-classification.md)): **rename the catalog's field to `stage`** so `phase` is unambiguous library-wide, before WP-21 writes a schema that has to name which `phase` it means. Mechanical but spanned `atlas/catalog-data.json`, `atlas/atlas.html` (an interactive app), and the catalog prose, so it shipped as its own verified change. | 2026-07-17 | ~1 hour | **Resolved** |
| ~~VL-1~~ | ~~Business model~~ **RESOLVED 2026-08-14 ([ADR 0040](docs/internal/decisions/0040-free-and-open-source-no-paid-tier.md)): free and open source under Apache-2.0, no paid tier**, functioning as an authority funnel rather than a product that charges. Open core was rejected for now because it needs entitlement machinery before it has content, and the tier that would most plausibly carry a price is D4, closed above. **This unblocks the site track**, which could not choose a domain or a call to action without it. It had been open **43 days** against a three-day SLA, with no stated resolution cost, which is why it never triggered the SLA. | 2026-07-02 | n/a | **Resolved** |
| VL-3 | Maintenance cadence | 2026-07-02 | n/a | M6 |

**Decision SLA** (audit finding E-05): any open decision whose stated resolution cost is under two hours is resolved within three working days, or explicitly re-dated with a reason. **This is the rule, and it lives here until a CONTRIBUTING.md exists to hold it.**

**D2 and D3 are closed as of 2026-07-17**, 18 days after they were opened and long past the three-day SLA the rule states. Recording that plainly rather than quietly marking them done: the SLA was breached by a factor of six, and the pair took **under an hour** to settle once actually attempted. That is the lesson worth keeping. Both were cheap; both sat open for weeks; and both turned out to answer the same question.

**What D2 and D3 turned out to share.** They were logged as two decisions and are really one fact: **the ecosystem's unit of distribution is the skill, not the template.** The CLI installs skills (`SKILL.md` required); the spec defines skills (templates are an *asset inside* one). This library ships no `SKILL.md`, so today it is **not installable or listable by either route**, and no amount of metadata changes that. The blocker is a single missing file, not an architecture problem, which makes the "agent-native" claim's remaining debt smaller and more concrete than it looked.

> **Corrected 2026-08-08.** The paragraph above is the state on 2026-07-17 and is kept as written. Two of
> its clauses have since been overtaken and one of them was wrong in a way worth naming. The library
> shipped a `SKILL.md` on 2026-08-07 and **the install was executed for the first time on 2026-08-08 and
> succeeded**, so "not installable" is closed. But the second half, *templates are an asset inside a
> skill*, was read as settled and was never tested: the CLI installs **only the skill directory**, so the
> 27 bundles the skill is a wrapper for do not travel with it. The unit of distribution being the skill
> was correct. The inference that shipping a skill therefore distributes the library was not, and it stood
> unexamined for three weeks because the retest that would have shown it sat open.

**Consequence for the roadmap:** WP-52 (distribution wiring) was scheduled "per D2/D3 outcomes". The outcome is now known, so it is no longer research: it is "ship a `SKILL.md` that exposes the bundles as skill assets" (roadmap LP-2), whose name must be lowercase, hyphenated, and match its directory, with a description under 1024 characters. The reference validator `skills-ref validate ./my-skill` exists to check it.

## The claim, and what it is currently worth

The front door states an aim: a **governed, agent-native reference implementation**. As of today:

- **Earned:** researched, dual-reader, nesting-disciplined, provenance-stamped content that the named competitors (curated awesome-lists) do not attempt.
- **Now true, as of M0:** licensed, decision-recorded, CI-enforced (the gate runs on every push and PR, and branch protection requires it before merge), and living at an address that describes it (`templates/`, not `_local/templates/`).
- **Still on credit:** "reference implementation", for a library that covers a minority of its own catalog. Efficacy has been measured rather than argued since 2026-08-08. Every run but one has returned **VOID**, and the one valid run (2026-09-03, two scenarios of `prd`) found no difference in what a reader could answer ([`evals/results/`](evals/results/)). That is a weaker position than "unmeasured", not a stronger one.
- **Newly earned, and narrower than it sounds:** "agent-native". [`manifest.json`](manifest.json) is the deterministic selection surface (2026-07-17), and the skill installs: `npx skills add product-on-purpose/product-lifecycle-templates` was run for the first time on 2026-08-08 and rerun 2026-08-21 with both skills present, succeeding both times. **What it installs today is four skills, about 107 KB of instructions, and none of the library**, so the install works and the installed artifact is not yet useful on its own. See the retest record in [`docs/internal/roadmap.md`](docs/internal/roadmap.md).

*(Changed 2026-12-08: the sentence above this list read "The front door claims a governed, best-in-class, agent-native reference implementation". That day the README dropped "best-in-class" and "reach for first", claims the library cannot show, and now states the rest as an aim.)*

Keep this section honest. It is the fastest way to tell whether the roadmap is working.

**It was not honest between 2026-07-17 and 2026-08-08, and that is worth more than the correction.** This
bullet claimed no machine-consumption path existed, that the library shipped no `SKILL.md` and was
therefore not installable, and that it was untagged at 6 of 205 types. Every one of those had been false
for weeks: the manifest landed in July, three tags exist, and the count was off by twenty. Nothing caught
it. `check-counts.py` runs green on this file because every **marker** matches the tree, and not one of
those five false clauses sat near a marker. The check prints that limitation on every run; this is what
the limitation costs when nobody acts on it. **The section that exists to be the source of truth is the
one with no generator behind it**, which is the eighth recurrence of finding DF-5.

---
title: "Choosing a template"
description: "Every shipped bundle listed by the job it does, so a need resolves to one bundle name"
audience: "both"
level: "beginner"
tags:
  - reference
  - catalog
  - selection
---

# Choosing a template

This library ships one governed document bundle per document type, organized under
`templates/`. Each bundle is a folder, not a single file: a blank template, a deep companion,
a short operator guide, a worked example, and machine metadata. See
[`README.md`](../../README.md) for what a bundle contains and why.

This page exists to answer a narrower question: **which bundle, if any, matches the job you
have in front of you right now.** It is organized by what you are trying to do, not by the
library's internal grouping. If you already know the library's family structure, skip to
[The family map](#the-family-map).

## Start with what you are doing

### I am deciding whether to build something

Before anything is scoped or scheduled, this is where you settle which problem is worth solving,
hand the concept chosen for it to the people who will design it, find out whether the investment is
worth making, and decide who it is for.

- [`problem-statement`](../../templates/problem-statement/) - which problem is worth solving, who has
  it, and the evidence that it is real, before anyone names a solution.
- [`design-brief`](../../templates/design-brief/) - the chosen problem and the one concept chosen for
  design, handed to the people who will design it, before anyone specifies how that concept works.
- [`business-case`](../../templates/business-case/) - whether an investment is worth making, and
  what it is being compared against, including doing nothing.
- [`user-persona`](../../templates/user-persona/) - who you are building for, grounded in research
  rather than imagination, with the evidence tier stated on the document.
- [`project-brief`](../../templates/project-brief/) - a request to a named approver for authority to
  start finding out whether and how to proceed, before anyone commits to building anything.
- [`value-proposition-canvas`](../../templates/value-proposition-canvas/) - one customer segment's ranked
  jobs, pains and gains set against what one offer does about them, with the fit customers have yet to
  confirm, written as a hypothesis before the team commits to building.

### I am defining what to build

Two different altitudes live here. Direction comes first, then the specific thing.

- [`product-vision`](../../templates/product-vision/) - the future this product is trying to
  create, and what that rules out.
- [`business-model-canvas`](../../templates/business-model-canvas/) - how one business that already
  runs creates value, delivers it and earns from it, in nine blocks on one page, as it runs today.
- [`product-strategy`](../../templates/product-strategy/) - which problems this product will solve
  to get there, and which it will not.
- [`competitive-analysis`](../../templates/competitive-analysis/) - who else serves the customers
  the strategy chose, how they compare on what those customers value, and what that means for the
  product's direction, kept as dated versions.
- [`positioning-statement`](../../templates/positioning-statement/) - how this product stands
  against a named alternative, for a specific target customer, now.
- [`prd`](../../templates/prd/) - what to build, for whom, and why, for one initiative.
- [`user-stories`](../../templates/user-stories/) - user-centered stories that anchor work to user
  value.
- [`acceptance-criteria`](../../templates/acceptance-criteria/) - the conditions that confirm a
  story is done.

### I am planning work

- [`product-roadmap`](../../templates/product-roadmap/) - in what order problems get solved, and
  how certain that is at each horizon.
- [`okrs`](../../templates/okrs/) - what measurable change a team expects this period, and whether
  it got it.
- [`product-backlog`](../../templates/product-backlog/) - the ordered, goal-anchored list of work
  the team draws from.
- [`sprint-backlog`](../../templates/sprint-backlog/) - one sprint's forecast of work, drawn from
  the product backlog.

If what you are tracking is risk or open items rather than scheduling delivery, that is a
different family: see `governance-docs` in [the family map](#the-family-map) below.

### I am checking quality

- [`test-plan`](../../templates/test-plan/) - what is being tested and what is not, ranked by risk,
  with criteria someone can check.
- [`test-case`](../../templates/test-case/) - the specification of one verification, written so a
  stranger gets the same answer tomorrow.
- [`bug-report`](../../templates/bug-report/) - one anomaly, reproducible by the reader, with
  severity and priority kept apart.
- [`test-summary-report`](../../templates/test-summary-report/) - the retrospective close-out of a
  testing effort: what was tested, what was found, and whether the result clears the bar the test
  plan set.

If what you need is the default testing approach that every project's test plan inherits, agreed
once for an organization or program, that is [`test-strategy`](../../templates/test-strategy/), in
`standing-standards`. If what you need is the standing list of which browsers and devices the product
supports, at what grade, and which ones the team tests on, that is
[`platform-device-support-matrix`](../../templates/platform-device-support-matrix/), also in
`standing-standards`. If what you need is the short standing list of principles a team uses to frame and settle
decisions about its product's experience, that is [`design-principles`](../../templates/design-principles/), also in
`standing-standards`. If what you need is the short standing set of beliefs a product team uses to settle product
trade-offs, what to build, for whom and what to refuse, that is
[`product-principles`](../../templates/product-principles/), also in `standing-standards`. See
[the family map](#the-family-map).

### I am planning a study of the people a product serves

- [`user-research-plan`](../../templates/user-research-plan/) - the plan for one study, written
  before it runs: why it runs, which decision its findings will inform, what the team must learn,
  from whom, how, and when. For a usability test it also carries the tasks and the measures.

A usability test's plan is this document, not [`test-plan`](../../templates/test-plan/), which
verifies a build against its specification. A study that splits participants between variants and
applies a decision rule is an experiment, in the list below. The report that reads a study out is
[`user-research-report`](../../templates/user-research-report/). *(Corrected 2026-12-03: this
sentence said the report was not built yet, which was stale from that bundle's landing on 2026-10-27.)*

### I am running an experiment

- [`experiment-design-doc`](../../templates/experiment-design-doc/) - the plan for one experiment,
  fixed before it runs: the hypothesis, who is in it and how they are split, what is measured, how
  much data the test needs, and what the team will do for each outcome.
- [`experiment-readout`](../../templates/experiment-readout/) - what ran, the results with their
  uncertainty, whether the validity checks hold, and the ship, iterate, or stop decision they drove,
  against the plan and decision rule the experiment design doc fixed in advance.

If you are checking that a build meets its specification, rather than whether a change moved a
metric, that is the quality list above, not this one.

### I am recording a decision

Four distinct jobs, kept deliberately separate: an investigation, a proposal, a record, and a
design.

- [`spike-report`](../../templates/spike-report/) - the time-boxed technical investigation that
  reduces an uncertainty before a decision can be proposed.
- [`rfc`](../../templates/rfc/) - the proposal circulated before a decision, to gather input.
- [`adr`](../../templates/adr/) - the record of a decision after it is made, in
  [MADR v4](https://github.com/adr/madr).
- [`sdd`](../../templates/sdd/) - the software design document: how a system will be built, before
  the code.

If what you are recording is a standard the team agrees on once and then applies every time,
rather than a one-off decision, that is `standing-standards`, not this family. See
[the family map](#the-family-map).

### I am looking back at what happened

- [`sprint-retrospective-notes`](../../templates/sprint-retrospective-notes/) - the written record
  that turns a retrospective discussion into one owned, dated change.
- [`incident-postmortem`](../../templates/incident-postmortem/) - the learning document written
  after one event, whose trigger is a criterion the team published in advance.

### I am telling someone else what is going on

- [`status-report`](../../templates/status-report/) - the periodic report that narrates what
  happened against metrics defined elsewhere, and invents no figure of its own.
- [`release-notes`](../../templates/release-notes/) - the customer-facing announcement of a
  release.

### Two families sit outside this list, on purpose

`governance-docs` and `standing-standards` are not tied to a single moment in the list above,
because that is what makes them different in kind. Governance documents (risk register, RAID
log, KPI dashboard, issue log) are maintained continuously across the whole lifecycle rather than authored
once at a stage. Standing standards (definition of done, runbook, launch coordination checklist, definition of ready) are agreed once and then
consulted, not rewritten, every time the situation recurs. Both are real, gate-green bundles;
they just do not fit a "right now I am doing X" frame. Find them in the family map below.

<p align="right">(<a href="#choosing-a-template">back to top</a>)</p>

---

## The family map

The library groups its bundles into families. This is the library's own organizing structure,
included here for readers who want the complete picture rather than a situational shortcut.

| Family | What it is for | Bundles |
|---|---|---|
| `delivery-docs` | Turns an idea into shipped work, PRD through release note | [`prd`](../../templates/prd/), [`user-stories`](../../templates/user-stories/), [`epic`](../../templates/epic/), [`product-backlog`](../../templates/product-backlog/), [`sprint-backlog`](../../templates/sprint-backlog/), [`use-case-specification`](../../templates/use-case-specification/), [`acceptance-criteria`](../../templates/acceptance-criteria/), [`change-request`](../../templates/change-request/), [`release-notes`](../../templates/release-notes/), [`announcement-internal-comms`](../../templates/announcement-internal-comms/) |
| `strategy-docs` | Sets direction: where the product is going, which problems it solves first, and what counts as progress | [`product-vision`](../../templates/product-vision/), [`business-model-canvas`](../../templates/business-model-canvas/), [`lean-canvas`](../../templates/lean-canvas/), [`product-strategy`](../../templates/product-strategy/), [`competitive-analysis`](../../templates/competitive-analysis/), [`positioning-statement`](../../templates/positioning-statement/), [`north-star-metrics`](../../templates/north-star-metrics/), [`product-roadmap`](../../templates/product-roadmap/), [`okrs`](../../templates/okrs/) |
| `decision-docs` | Investigates, evaluates, proposes, records, and designs against a decision, as five separate jobs | [`rfc`](../../templates/rfc/), [`adr`](../../templates/adr/), [`sdd`](../../templates/sdd/), [`spike-report`](../../templates/spike-report/), [`trade-study`](../../templates/trade-study/) |
| `governance-docs` | Standing instruments a PM maintains across the whole lifecycle: risk, open items, and whether objectives are being met | [`risk-register`](../../templates/risk-register/), [`raid-log`](../../templates/raid-log/), [`kpi-dashboard`](../../templates/kpi-dashboard/), [`issue-log`](../../templates/issue-log/), [`change-log`](../../templates/change-log/), [`tracking-plan`](../../templates/tracking-plan/), [`data-dictionary`](../../templates/data-dictionary/), [`requirements-traceability-matrix`](../../templates/requirements-traceability-matrix/) |
| `qa-docs` | Verifies the work: what to test, one verification's specification, one confirmed defect, and whether the effort cleared its bar | [`test-plan`](../../templates/test-plan/), [`test-case`](../../templates/test-case/), [`bug-report`](../../templates/bug-report/), [`test-summary-report`](../../templates/test-summary-report/) |
| `discovery-docs` | Runs before the decision to build, to settle which problem is worth solving, which concept goes to design, whether an investment is worth making, and who it is for | [`business-case`](../../templates/business-case/), [`user-persona`](../../templates/user-persona/), [`project-brief`](../../templates/project-brief/), [`problem-statement`](../../templates/problem-statement/), [`design-brief`](../../templates/design-brief/), [`lean-ux-canvas`](../../templates/lean-ux-canvas/), [`value-proposition-canvas`](../../templates/value-proposition-canvas/) |
| `standing-standards` | Agreed once, applied every time, without being rewritten on a calendar | [`definition-of-done`](../../templates/definition-of-done/), [`runbook`](../../templates/runbook/), [`launch-coordination-checklist`](../../templates/launch-coordination-checklist/), [`definition-of-ready`](../../templates/definition-of-ready/), [`production-readiness-review`](../../templates/production-readiness-review/), [`business-continuity-plan`](../../templates/business-continuity-plan/), [`test-strategy`](../../templates/test-strategy/), [`platform-device-support-matrix`](../../templates/platform-device-support-matrix/), [`design-principles`](../../templates/design-principles/), [`product-principles`](../../templates/product-principles/) |
| `process-docs` | Looks back at what happened and commits to what changes next, on a cadence or after one event | [`sprint-retrospective-notes`](../../templates/sprint-retrospective-notes/), [`incident-postmortem`](../../templates/incident-postmortem/), [`project-milestone-retrospective`](../../templates/project-milestone-retrospective/) |
| `communication-docs` | Reports status to someone else, sourcing every number from elsewhere rather than inventing one | [`status-report`](../../templates/status-report/) |
| `experimentation-docs` | Plans one test of a hypothesis about a change, and later reports it | [`experiment-design-doc`](../../templates/experiment-design-doc/), [`experiment-readout`](../../templates/experiment-readout/) |
| `research-docs` | Plans one study of the people a product serves, and later reports it | [`user-research-plan`](../../templates/user-research-plan/), [`user-research-report`](../../templates/user-research-report/) |

<!-- counts: bundles=61 -->
That is 61 bundles across every family the library currently ships. All eleven families are
complete. `experimentation-docs` now has both of its two planned members, `experiment-design-doc` and
`experiment-readout`, and `research-docs` now has both of its two, `user-research-plan` and
`user-research-report`. No bundle in the list above is a partially built stub. See
[`README.md`](../../README.md#what-is-in-the-library-today) for what "complete" means here, and
what it does not mean.

<p align="right">(<a href="#choosing-a-template">back to top</a>)</p>

---

## When nothing above fits

Say this plainly, because it is true and it matters more than anything else on this page: **the
library covers a researched catalog of product and software-lifecycle artifacts, recorded
in [`docs/internal/catalog.md`](../internal/catalog.md), and only a fraction of that
catalog is built.**

<!-- counts: tier1=25 -->
What is built is the Tier-1 floor: the types the catalog itself flags as must-have. All 25 of
the catalog's templatable Tier-1 types are now built (two catalog Tier-1 types, `wireframe` and
`interactive-prototype`, are out of scope for this library on purpose, because they are not
Markdown documents; see
[ADR 0021](../internal/decisions/0021-complete-the-tier-1-floor.md) and
[ADR 0030](../internal/decisions/0030-templating-scope-markdown-documents.md)). The rest of the
built bundles are Tier-2 types the maintainer chose to build, such as `rfc`, which `decision-docs`
needed to read as a complete family, and `issue-log`, which two shipped bundles already sent
readers to.

Everything past that, most of the catalog, is not built. That is not an oversight the library is
embarrassed by. **Which Tier-2 and Tier-3 types get built, and in what order, is the maintainer's
own choice** ([ADR 0041](../internal/decisions/0041-maintainer-preference-sets-the-build-order.md)).
A request for a type is recorded and may be weighed, as [the pull queue](pull-queue.md) explains,
but it does not schedule anything. So if the document type you need is not in the
[family map](#the-family-map) above, the honest answer is often **nothing here yet**, and that is
expected, not a bug in this page.

Two ways to check further before concluding that:

1. **Browse the whole catalog.** [`atlas/atlas.html`](../../atlas/atlas.html) is a self-contained,
   interactive map of all 210 catalog types, filterable by category, lifecycle phase, tier, and
   whether it is built. Open it in any browser. It will tell you plainly whether your type
   exists in the research and, if so, whether it has been templated yet.
2. **If you are an agent, not a person, read the manifest instead of this page.**
   [`manifest.json`](../../manifest.json) is the machine-readable catalog of every built bundle's
   selectable fields (phase or classification, family, tags, sizes, aliases). It exists
   specifically so an agent can select a bundle programmatically rather than parsing prose like
   this document, and it is regenerated and freshness-checked by the library's gate, so it
   never drifts from the tree the way hand-written prose can.

If your type genuinely is not built yet, request it with the **Request a new document type** issue form,
and read [`pull-queue.md`](pull-queue.md) first: it states how a request is weighed, which is honestly
rather than decisively. **The build order is the maintainer's own preference and need**, requests are
recorded and visible but do not set rank, and a queued type is not a commitment. Knowing that before you
write is better than inferring it afterwards from silence.

<p align="right">(<a href="#choosing-a-template">back to top</a>)</p>

<a id="readme-top"></a>

# product-lifecycle-templates

**Researched templates for the documents product and engineering teams write, each with a guide, a worked example and the sources behind it.**

A curated library of product-management and software-lifecycle document templates. Anyone can publish a folder of Markdown files. What makes this one different is that every template ships as a **governed bundle**: a blank shape you fill in, a researched explainer of why it is shaped that way, a fast operator card, a fully worked example, and machine-readable metadata. Coverage is not the product; correct-by-construction reuse is.

[**Quick start**](#quick-start) &nbsp;·&nbsp; [**What a bundle is**](#what-a-bundle-is) &nbsp;·&nbsp; [**The claim**](#the-claim-and-what-it-is-worth) &nbsp;·&nbsp; [**Library**](#what-is-in-the-library-today) &nbsp;·&nbsp; [**Quality gate**](#quality-gate) &nbsp;·&nbsp; [**Status**](#status)

<p>
  <img src="https://img.shields.io/badge/status-experimental-yellow?style=flat-square" alt="Status: experimental">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue?style=flat-square" alt="License: Apache-2.0"></a>
  <img src="https://img.shields.io/badge/version-0.30.1-blue?style=flat-square" alt="Version 0.30.1">
  <a href="#what-is-in-the-library-today"><img src="https://img.shields.io/badge/bundles-61-brightgreen?style=flat-square" alt="Bundles: 61"></a>
  <a href="#what-is-in-the-library-today"><img src="https://img.shields.io/badge/Tier--1%20floor-25%20%2F%2025-brightgreen?style=flat-square" alt="Tier-1 floor: 25 of 25 templatable, complete"></a>
  <a href="#what-is-in-the-library-today"><img src="https://img.shields.io/badge/families-11-brightgreen?style=flat-square" alt="Families: 11"></a>
  <a href="#quality-gate"><img src="https://img.shields.io/badge/gate-11%20checks%20in%20CI-success?style=flat-square" alt="Gate: 11 checks in CI"></a>
  <a href="#quality-gate"><img src="https://img.shields.io/badge/checked%20by-agent--skills--toolkit-6b4fa8?style=flat-square" alt="Checked in CI by agent-skills-toolkit"></a>
</p>

The aim is a governed, agent-native reference implementation of a template library rather than a folder of templates. [The claim, and what it is worth](#the-claim-and-what-it-is-worth) says how much of that aim is earned today.

---

<details>
<summary><strong>Table of Contents</strong></summary>

- [Quick start](#quick-start)
- [What a bundle is](#what-a-bundle-is)
- [The claim, and what it is worth](#the-claim-and-what-it-is-worth)
- [What is in the library today](#what-is-in-the-library-today)
- [Anatomy of a bundle](#anatomy-of-a-bundle)
- [How this fits with pm-skills](#how-this-fits-with-pm-skills)
- [Quality gate](#quality-gate)
- [Status](#status)
  - [At a glance](#at-a-glance) · [Repository layout](#repository-layout) · [Design and roadmap](#design-and-roadmap)
- [Conventions](#conventions)
- [License](#license)
- [About the maintainer](#about-the-maintainer)

</details>

---

## Quick start

Six steps, start to finished document. No install, no tooling, no account.

> **New here?** [`docs/getting-started.md`](docs/tutorials/getting-started.md) walks one bundle end to end in about
> fifteen minutes. [`docs/choosing-a-template.md`](docs/reference/choosing-a-template.md) gets you from a job to be
> done to a bundle. [`docs/what-the-gate-proves.md`](docs/explanation/what-the-gate-proves.md) is the sceptic's
> version: what is enforced, and what is only argued. Agents should start at [`AGENTS.md`](AGENTS.md).
>
> **Prefer to read rather than clone?** Every bundle is browsable at
> <https://product-on-purpose.github.io/product-lifecycle-templates/>, generated from this tree with
> nothing hand-listed. It is a reading surface, not an acquisition path: it serves no machine-readable
> artifact, so an agent still wants the tree or the MCP server. How it is built and guarded is in
> [`docs/explanation/the-site.md`](docs/explanation/the-site.md).

**1. Get the library.** Three routes, and **they do not give you the same thing**. Full comparison, and how to check that it worked, in [`docs/how-to/installing.md`](docs/how-to/installing.md).

If you are following the quick start by hand or want to run the Python fill checks, start with the clone.

```bash
# Clone it. Everything: 61 bundles, the research logs, the gate. Best for reading.
git clone https://github.com/product-on-purpose/product-lifecycle-templates.git
cd product-lifecycle-templates
```

```
# Or install it into Claude Code. The plugin clones the repository, so the
# templates come with the skill. This is the route that just works.
/plugin marketplace add product-on-purpose/agent-plugins
/plugin install product-lifecycle-templates
```

The plugin also brings an optional MCP server, which needs the `mcp` Python package pinned below version 2: run `python3 -m pip install "mcp<2"`. A plain `pip install mcp` installs version 2, which the server cannot use. Every skill and template works without the server. Details are in [`docs/how-to/installing.md`](docs/how-to/installing.md#the-mcp-server-comes-with-it).

```bash
# Or install just the skills, for a non-Claude agent. NOTE: this installs the
# four skills and NOT the 61 bundles, so a skill fetches what it needs on demand
# and stops rather than improvising if it cannot reach them.
npx skills add product-on-purpose/product-lifecycle-templates
```

**2. Pick your document type.** One folder per type under [`templates/`](templates/). Not sure which? Open [`atlas/atlas.html`](atlas/atlas.html) in a browser, or read the one-line descriptions in [the table below](#what-is-in-the-library-today).

**3. Open the bundle's guide.** For the PRD, open [`prd_guide.md`](templates/prd/prd_guide.md).

It tells you when this document is the right tool, when it is **not**, and the anti-patterns that most often wreck it. If the guide says do not use it, stop here: that is the guide working.

**4. Copy the variant you need into your own project.**

```bash
mkdir -p ~/my-project/docs
cp templates/prd/prd_template-lean.md ~/my-project/docs/my-feature-prd.md
```

**Default to `lean`.** Reach for `full` only when the cost of being wrong is high (hard to reverse, crosses teams, carries security or regulatory weight). Variants nest by design, so a document can grow from lean to full by adding sections, with nothing re-authored.

**5. Fill it in. The guidance is already in the file.**

Each section carries an HTML comment with what it wants, why it matters, guiding questions, a strong-versus-weak example, and the anti-pattern to avoid. It is visible while you write and invisible when the document renders. Stuck on *why* a section exists? The comment deep-links into the companion (`templates/prd/prd_companion.md`). Want to see one finished? Every bundle ships a real worked example (`prd_example.md`).

**6. Check the finished copy.** Once every section is written, use the guide's rubric. Keep
`source_template` and `source_template_version` so a reader can trace the document to its template.
If you are working by hand, remove the guidance comments. With Python available, run the two tools
from the repository root to remove guidance, stamp the copy and validate it.

```bash
python tools/strip-template.py ~/my-project/docs/my-feature-prd.md --filled-by "Your Name"
python tools/validate-fill.py ~/my-project/docs/my-feature-prd.stripped.md
```

The validator reports `OK` and exits 0 when the structural checks pass. If stripping reports
`REFUSED`, fill the named placeholders or repair the comment at the reported line before retrying.
[Filling a template](docs/how-to/filling-a-template.md#how-to-tell-it-worked) shows the full output and
other fixes.

> **Filling one with an agent?** Point it at the bundle folder, not just the template. The `_guide.md` tells it when the type applies; the `_example.md` shows it what good looks like. To pick the right bundle in the first place, an agent reads [`manifest.json`](manifest.json), the machine catalog of every bundle's selectable fields (phase or classification, family, tags, sizes, aliases), generated from the metas and kept fresh by the gate. Installing the library as a unit **is** possible, and which route you pick decides whether the bundles come with it: see [`docs/how-to/installing.md`](docs/how-to/installing.md).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## What a bundle is

Each document type produces one **bundle**. The blank template is only one file in it. The bundle is what earns trust:

- **Dual-reader by design.** A deep `companion` explains what the artifact is, where it came from, and where serious practitioners disagree, with tiered, hyperlinked citations. A short `guide` answers "should I use this here, and how do I not blow it" in under a minute. Neither makes the other reader wade through material they did not come for.
- **Sized to context.** Most types ship a `lean` and a `full` variant under a strict nesting rule: the lean template's sections are an ordered subset of the full one's, so a document grows in place without a re-author. A type whose one shape serves every case ships a single size, and `manifest.json` says which.
- **Guidance where you write.** Each section of a blank template carries an HTML-comment block: what it wants, why it matters (deep-linked to the companion), guiding questions, a strong-versus-weak example drawn from the real worked instance, and the one anti-pattern that most often wrecks it. Visible while you fill, gone when it renders.
- **Traceable.** Filled documents carry provenance frontmatter (`source_template`, `source_template_version`), and each bundle names the skill it `pairs_with`, so the library speaks the same language as the tools that fill it.
- **Researched, not remembered.** Every non-obvious claim in a companion carries a numbered, reliability-tagged citation (`[primary]` / `[practitioner]` / `[vendor]`). One entry, one source. A source that is paywalled, blocked, or a print book says so **in the reference itself**, and nothing is quoted that was not fetched and compared word for word.

| It is | It is not |
|---|---|
| **A governed bundle** - template, companion, guide, example, metadata, per type | A folder of blank Markdown files |
| **Researched and cited** - every non-obvious claim sourced and reliability-tagged | Remembered from training data |
| **Sized to context** - lean and full variants that nest, so documents grow in place | One heavy template you cut down by hand |
| **Honest about its edges** - each guide names when *not* to use the type | A confident claim that you always need this doc |
| **Gate-enforced** - a CI check blocks a bundle that breaks the rules | A style guide nobody runs |
| **Honest about coverage** - [`STATE.md`](STATE.md) outranks this README and is kept honest | Marketing that inflates what is done |

The full authoring process, the citation standard, and the per-bundle Definition of Done live in the methodology: [`templates/methodology.md`](templates/methodology.md).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## The claim, and what it is worth

The aim stated at the top is the ambition. Here is the same thing with the credit separated from the cash, which is the fastest way to judge whether this library is worth your time:

- **Earned today.** Researched, dual-reader, nesting-disciplined, provenance-stamped bundles, with citations verified against raw sources and every correction recorded in the open. A gate that runs in CI and blocks merges. Decision records for every non-obvious choice.
- **Mostly earned now: "agent-native".** The machine layer landed 2026-07-17. Every bundle's metadata validates against a published schema in CI ([`tools/meta.schema.json`](tools/meta.schema.json), gate check J, [ADR 0016](docs/internal/decisions/0016-adopt-machine-checkable-metadata-schema.md)), and [`manifest.json`](manifest.json) exposes every bundle's selectable fields as structured data an agent reads instead of parsing prose, regenerated and freshness-checked by the gate ([ADR 0018](docs/internal/decisions/0018-machine-catalog-generated-manifest.md)). **What is still on credit is installability**, though less than it was. Decisions D2/D3 (resolved 2026-07-17) established that both `npx skills add` and agentskills.io take exactly one unit, the *skill*, and that this repo shipped none. It now ships four: [`plt-fill-template`](skills/plt-fill-template/SKILL.md) and [`plt-grade-doc`](skills/plt-grade-doc/SKILL.md) for product documents, and [`plt-fill-engineering-doc`](skills/plt-fill-engineering-doc/SKILL.md) and [`plt-grade-engineering-doc`](skills/plt-grade-engineering-doc/SKILL.md) for engineering documents, all under `skills/`, in the location the Agent Skills specification and the Claude Code plugin loader both read ([ADR 0036](docs/internal/decisions/0036-library-prefix-and-skill-under-skills.md)). **The install was finally run on 2026-08-08, and it works** - which closed the oldest open question here and immediately opened two smaller ones. It shipped a maintainer-internal skill alongside the real one (fixed, and now gated by [`tools/check-export-surface.py`](tools/check-export-surface.py) so it cannot recur), and **the `npx skills add` route installs the skill without the bundles it indexes**, so the skill now checks for the library and stops rather than improvising. The plugin route clones the whole repository and never had that problem. Both routes, and how to verify each, are in [`docs/how-to/installing.md`](docs/how-to/installing.md); the retest is recorded in full on the [roadmap](docs/internal/roadmap.md).
- **Still on credit: "reference implementation".** Sixty-one of 215 catalog types (all 25 templatable Tier-1 types, plus one Tier-3 type, `requirements-traceability-matrix`, and thirty-five Tier-2 types: `rfc`, `epic`, `spike-report`, `project-milestone-retrospective`, `test-summary-report`, `launch-coordination-checklist`, `issue-log`, `definition-of-ready`, `announcement-internal-comms`, `change-request`, `change-log`, `production-readiness-review`, `project-brief`, `experiment-design-doc`, `experiment-readout`, `tracking-plan`, `problem-statement`, `north-star-metrics`, `business-continuity-plan`, `data-dictionary`, `use-case-specification`, `trade-study`, `test-strategy`, `positioning-statement`, `design-brief`, `user-research-plan`, `user-research-report`, `lean-ux-canvas`, `lean-canvas`, `platform-device-support-matrix`, `design-principles`, `product-principles`, `competitive-analysis`, `business-model-canvas` and `value-proposition-canvas`). The floor being complete is a statement about **coverage**, not about use: every bundle is `beta`, and a green gate proves structure and research integrity rather than that a document helped anyone.

If that reads harsher than a README usually does, that is the point: [`STATE.md`](STATE.md) is the source of truth, it outranks this file, and it is kept honest on purpose.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## What is in the library today

<!-- bundle-count: 61 -->
<!-- counts: bundles=61, tier1=25, adrs=96 -->
**Sixty-one bundles in eleven families, all of them complete.** Status `beta`: every one is gate-green and researched, and none is claimed to be more than that.

### `delivery-docs` (ten bundles, the family complete)

Their examples chain on one fictional "Saved Views" feature, so the family reads as one traceable set: a PRD leads to user stories, ordered in a product backlog and pulled into a sprint backlog, which lead to acceptance criteria, which ship in a release note. A use case specification elaborates one of those stories into one actor's full path, including the branches taken when something goes another way. A change request is how something already agreed in that chain gets altered, and an internal announcement tells the people who did not do the work what a launch means for them.

| Bundle | What it is | Pairs with |
|---|---|---|
| [`prd`](templates/prd/) | Product Requirements Document: what to build, for whom, and why | `deliver-prd` |
| [`epic`](templates/epic/) | A container of stories, carrying the context and the exclusions a tracker's own epic record cannot | (none exists yet) |
| [`user-stories`](templates/user-stories/) | User-centered stories that anchor work to user value | `deliver-user-stories` |
| [`product-backlog`](templates/product-backlog/) | The ordered, goal-anchored list of work the team draws from | (none exists yet) |
| [`sprint-backlog`](templates/sprint-backlog/) | One sprint's forecast of work, drawn from the product backlog | (none exists yet) |
| [`use-case-specification`](templates/use-case-specification/) | One primary actor's full path to one goal: a numbered main success scenario plus the alternative and exception paths that branch off it | (none exists yet) |
| [`acceptance-criteria`](templates/acceptance-criteria/) | The conditions that confirm a story is done | `deliver-acceptance-criteria` |
| [`change-request`](templates/change-request/) | A formal request to alter an agreed baseline, and the decision on it | (none exists yet) |
| [`release-notes`](templates/release-notes/) | The customer-facing announcement of a release | `deliver-release-notes` |
| [`announcement-internal-comms`](templates/announcement-internal-comms/) | The internal announcement of a launch or change: what it means for the reader, and what they must do | (none exists yet) |

### `decision-docs` (five bundles, the family complete)

Five distinct jobs, deliberately kept separate: a **spike report** records what a time-boxed investigation found, a **trade study** scores named alternatives against weighted criteria, an **RFC** proposes a decision, an **ADR** records it, and an **SDD** describes how the thing gets built.

| Bundle | What it is | Pairs with |
|---|---|---|
| [`rfc`](templates/rfc/) | The proposal circulated *before* a decision, to gather input | (none exists yet) |
| [`adr`](templates/adr/) | The record of a decision *after* it is made, in [MADR v4](https://github.com/adr/madr) | `develop-adr` |
| [`sdd`](templates/sdd/) | The software design document: how a system will be built, before the code | (none exists yet) |
| [`spike-report`](templates/spike-report/) | The written output of a time-boxed technical investigation: what was tried, what was found, and a proceed-or-not recommendation | `develop-spike-summary` |
| [`trade-study`](templates/trade-study/) | A scored comparison of named technical alternatives against weighted criteria, with a do-nothing baseline, a sensitivity check and the recommendation the comparison supports | (none exists yet) |

### `governance-docs` (eight bundles, the family complete)

The first family gated on the `classification` axis rather than a lifecycle phase: standing governance instruments a PM maintains across the whole lifecycle. Their examples chain on one program (Reporting Platform Modernization) and interlock: the register tracks **threats**, the RAID log tracks **open items**, the issue log carries each **realized problem** to a confirmed close, the change log records **every requested change to the agreed baseline** and what was decided about it, the dashboard tracks **whether the delivered program works**, the tracking plan names **the events those metrics are computed from**, and the data dictionary says **what the stored fields mean**.

| Bundle | What it is | Pairs with |
|---|---|---|
| [`risk-register`](templates/risk-register/) | The maintained, owned record of risks to an objective, scored and reviewed | (none exists yet) |
| [`raid-log`](templates/raid-log/) | One log for the four kinds of open item: Risks, Assumptions, Issues, Dependencies | (none exists yet) |
| [`kpi-dashboard`](templates/kpi-dashboard/) | The definition of the KPIs that show whether objectives are being met | (none exists yet) |
| [`issue-log`](templates/issue-log/) | The owned record of problems that have already happened and need someone above the day-to-day work to act: who owns each, whether it went up, and when it is genuinely closed | (none exists yet) |
| [`change-log`](templates/change-log/) | The standing register of every requested change to an agreed baseline, one row per request, including the rejected and postponed ones: what was asked, what was decided, by whom, and what it changed | (none exists yet) |
| [`tracking-plan`](templates/tracking-plan/) | The standing catalog of the analytics events a product records, the properties and traits each carries, and why each is collected, where it comes from, who owns it, and whether it is still live | (none exists yet) |
| [`data-dictionary`](templates/data-dictionary/) | The standing reference to what the fields of a dataset or table mean: each table's grain and key, and each field's type, definition, allowed values, source, sensitivity and owner, so that different teams compute the same number from them | (none exists yet) |
| [`requirements-traceability-matrix`](templates/requirements-traceability-matrix/) | The standing table that links each requirement to what verifies it, so that a requirement with no verification can be seen. A contested type: its guide leads with who should not keep one | (none exists yet) |

### `qa-docs` (four bundles, the family complete)

The verification family: one member plans the testing, one specifies a single verification, one records a verification that failed. Its examples are the library's first **cross-family** chain, continuing the delivery-docs "Saved Views" thread rather than starting a new scenario, because the sharpest thing this family has to teach (acceptance criteria are not test cases) can only be shown by putting both side by side. Read end to end, the three examples trace one program risk into a test plan row, into the case designed from it, into the defect that case found, and back into the regression test that now guards it.

| Bundle | What it is | Pairs with |
|---|---|---|
| [`test-plan`](templates/test-plan/) | What is being tested and what is not, ranked by risk, with criteria someone can check | `deliver-edge-cases` |
| [`test-case`](templates/test-case/) | The specification of one verification, written so a stranger gets the same answer tomorrow | `deliver-edge-cases` |
| [`bug-report`](templates/bug-report/) | One anomaly, reproducible by the reader, with severity and priority kept apart | `deliver-edge-cases` |
| [`test-summary-report`](templates/test-summary-report/) | The retrospective document that closes a testing effort: what was tested, what was found, and whether the result clears the bar | (none exists yet) |

### `strategy-docs` (complete, nine bundles)

The direction family, on the **classification** axis rather than a phase. Its members answer, in order, where we are trying to get to, how the business as it runs creates and earns value, what business model beliefs that rests on and which is riskiest to test next, which problems we will solve to get there, who else serves the customers that strategy chose and what that means for our direction, how this product stands against a named alternative for a specific target customer now, the one metric that shows whether customers are getting the value that strategy promises, in what order those problems get solved, and what measurable change we expect. It is also the only family whose members ship more than one **format**.

| Bundle | What it is | Pairs with |
|---|---|---|
| [`product-vision`](templates/product-vision/) | The future this product is trying to create, and what that rules out. Ships three formats: canvas, narrative, PR/FAQ | (none exists yet) |
| [`business-model-canvas`](templates/business-model-canvas/) | The one-page description of how one business that already runs creates value for its customers, delivers it, earns from it, and what that takes, in nine blocks | (none exists yet) |
| [`lean-canvas`](templates/lean-canvas/) | The one-page record of a product's business model as beliefs to test, not a finished plan, and the riskiest belief to check next | `foundation-lean-canvas` |
| [`product-strategy`](templates/product-strategy/) | Which problems this product will solve to get there, and which it will not. Ships two formats: kernel, one-pager | `foundation-lean-canvas` |
| [`competitive-analysis`](templates/competitive-analysis/) | Who else serves the customers the strategy chose, how they compare on what those customers value, and what that means for the product's direction; kept as dated versions. Ships two sizes: lean, full | (none exists yet) |
| [`positioning-statement`](templates/positioning-statement/) | How this product stands against a named competitive alternative, for a specific target customer, now. Not the vision (future-facing), not messaging, and not a battlecard or a positioning map | (none exists yet) |
| [`north-star-metrics`](templates/north-star-metrics/) | The one metric that shows customers are getting the value the strategy promises, and the input metrics a team can move. Not the vision's north star statement; the formula and targets belong to `kpi-dashboard` | (none exists yet) |
| [`product-roadmap`](templates/product-roadmap/) | In what order those problems get solved, and how certain that is at each horizon. Ships three formats: now-next-later, GO, themes | (none exists yet) |
| [`okrs`](templates/okrs/) | What measurable change a team expects this period, and whether it got it | `foundation-okr-writer`, `measure-okr-grader` |

### `discovery-docs` (complete, seven bundles)

The family that runs *before* the decision to build. Its members answer which problem is worth solving, which concept goes to design, whether the investment is worth making, and who it is for. Its examples extend the shared Acme Analytics thread **backward**, to before the commitments the other families describe: the persona below is the earliest document in the library, and the business case is dated eight days before the FY26 product strategy whose plans spend the money it argues for.

It was ratified with a third, provisional member, `prototype-brief`, on the condition that its own research find a named source publishing it as a written document. **It did not.** Across 29 sources, prototyping practice is everywhere and a commissioning document is nowhere: government guidance ships a code toolkit, the best-known sprint brief scopes a whole sprint rather than a prototype, and every assumption-testing ancestor stops at a canvas or a card. So the type does not ship and the family is complete at two, which the contract named in advance as a legitimate outcome ([ADR 0035](docs/internal/decisions/0035-prototype-brief-fails-the-admission-test.md)). *(Updated 2026-09-27: the family is reopened for a different candidate, `project-brief`, which cleared the admission test on its own evidence. It was built on 2026-09-29, and the family is complete at three; [ADR 0063](docs/internal/decisions/0063-project-brief-reopens-discovery-docs.md).)* *(Updated 2026-10-22: `problem-statement` joined on 2026-10-11 by [ADR 0069](docs/internal/decisions/0069-problem-statement-joins-discovery-docs.md), and `design-brief` on 2026-10-22 by [ADR 0079](docs/internal/decisions/0079-design-brief-joins-discovery-docs-at-define.md), both at `phase: define`, so the family is complete at five.)* *(Updated 2026-10-30: `lean-ux-canvas` joined on 2026-10-30 by [ADR 0082](docs/internal/decisions/0082-lean-ux-canvas-joins-discovery-docs-at-discover.md) at `phase: discover`, so the family is complete at six.)* *(Updated 2026-12-02: `value-proposition-canvas` joined on 2026-12-02 by [ADR 0095](docs/internal/decisions/0095-value-proposition-canvas-joins-discovery-docs-at-discover.md) at `phase: discover`, so the family is complete at seven.)*

| Bundle | What it is | Pairs with |
|---|---|---|
| [`user-persona`](templates/user-persona/) | Who we are building for, grounded in research rather than imagination, with the evidence tier stated on the document | (none exists yet) |
| [`business-case`](templates/business-case/) | Whether an investment is worth making, and what it is being compared against including doing nothing | (none exists yet) |
| [`project-brief`](templates/project-brief/) | The request to a named approver for authority to start finding out whether and how to proceed, before anyone commits to building anything | (none exists yet) |
| [`problem-statement`](templates/problem-statement/) | Which problem is worth solving, who has it, and the evidence that it is real, before anyone names a solution. The library's first `phase: define` bundle | `define-problem-statement` |
| [`design-brief`](templates/design-brief/) | The chosen problem and the one concept chosen for design, handed to the people who will design it, before anyone specifies how that concept works. The library's second `phase: define` bundle | (none exists yet) |
| [`lean-ux-canvas`](templates/lean-ux-canvas/) | One initiative framed on one page: eight boxes from the business problem to the least work needed to learn the riskiest assumption, before anyone commits to building, revised while its experiments run | (none exists yet) |
| [`value-proposition-canvas`](templates/value-proposition-canvas/) | One customer segment's ranked jobs, pains and gains mapped against what one offer does about them, and the fit customers have yet to confirm, before anyone commits to building. A hypothesis revised while it is tested, not a validated result | (none exists yet) |

### `standing-standards` (complete, ten bundles)

The family of documents **agreed once and applied every time**. Not written per increment, not revised on a calendar: written when a team decides how it will work, then consulted repeatedly without being rewritten. All ten members fail the same way, by drifting quietly out of date while everyone still believes they are current, so **each ships a review trigger with a named owner and a condition** rather than a calendar reminder. The research found this unevenly. The sources for the definition of ready, the test strategy, the production readiness review and the business continuity plan each name a condition that should prompt a review. For the definition of done, the runbook and the launch coordination checklist, no published form of the document carries a review trigger, so each labels its own as this library's contribution.

It is the first family whose members take **different values on the same axis**: a definition of done, a definition of ready, a test strategy, a platform and device support matrix, design principles and product principles are standards you are judged against (`foundation`); a runbook, a launch coordination checklist, a production readiness review and a business continuity plan are instruments you execute (`tool`).

| Bundle | What it is | Pairs with |
|---|---|---|
| [`definition-of-done`](templates/definition-of-done/) | The one standard every increment is judged against, so "done" stops being an opinion | (none exists yet) |
| [`runbook`](templates/runbook/) | The procedure executed when a known situation occurs, so the response does not depend on who is awake | (none exists yet) |
| [`launch-coordination-checklist`](templates/launch-coordination-checklist/) | The standing list every launch is checked against before anyone decides to ship it, so readiness is not reargued from scratch each time | `deliver-launch-checklist` |
| [`definition-of-ready`](templates/definition-of-ready/) | A team's agreement on when a backlog item is ready to pull into a sprint, the entry-side mirror of a Definition of Done; optional in both the Scrum Guide and SAFe, and kept small when kept at all | (none exists yet) |
| [`production-readiness-review`](templates/production-readiness-review/) | The standing checklist a service is reviewed against before the team that will carry its pager takes it on, each criterion answered with evidence, and a sign-off that names the conditions it accepts | (none exists yet) |
| [`business-continuity-plan`](templates/business-continuity-plan/) | The standing plan that keeps critical business processes going through a significant disruption: who may activate it, each process's recovery objectives and manual workaround, and how the plan is exercised. Full adds a Disaster Recovery section | (none exists yet) |
| [`test-strategy`](templates/test-strategy/) | The standing document that sets the default testing approach for every project in an organization or program, which each project's own test plan either follows or states a reasoned deviation from | (none exists yet) |
| [`platform-device-support-matrix`](templates/platform-device-support-matrix/) | The standing page that states which browsers, operating systems and devices a product supports, at what grade, and which of them the team tests on, so a bug from an unusual browser has an answer | (none exists yet) |
| [`design-principles`](templates/design-principles/) | The three to five value statements a team agrees once and uses to frame and settle decisions about its product's experience, each with what it rules out and a question a reviewer can ask | (none exists yet) |
| [`product-principles`](templates/product-principles/) | The short standing set of beliefs a product team agrees once and uses to settle product trade-offs: what to build, for whom, and what to refuse, each with why the team holds it and a decision it settled | (none exists yet) |

### `process-docs` (complete, three bundles)

The family of documents that **look back at what happened and change what happens next**. Its two members are the two occasions a team does that, and they exist to be contrasted: a retrospective looks back on a **period**, on a cadence, at how the team worked; a postmortem looks back on an **event**, triggered by it, at why a specific thing failed. The shared failure is producing a document that records feelings or a timeline and commits nobody to anything, which is why every member carries owned actions with a place they are tracked.

Both bundles turned on a full-text check of their own canon. The word "timeline" appears **zero** times in the SRE book chapter everyone cites for postmortems; it exists only as a heading in a separately linked appendix. The 2020 Scrum Guide contains **zero** occurrences of "action item", "retrospective notes" or "notes", requires no written output at all, and in 2020 **softened** the 2017 requirement that an improvement travel into the next Sprint Backlog into a permission.

| Bundle | What it is | Pairs with |
|---|---|---|
| [`incident-postmortem`](templates/incident-postmortem/) | The learning document written after one event, whose trigger is a criterion the team published in advance | (none exists yet) |
| [`sprint-retrospective-notes`](templates/sprint-retrospective-notes/) | The written record that turns a retrospective discussion into one owned, dated change | (none exists yet) |
| [`project-milestone-retrospective`](templates/project-milestone-retrospective/) | The document a team writes when a bounded piece of work has ended, for readers who were not there | `iterate-retrospective` |

### `communication-docs` (complete, one bundle)

The family whose defining property is that **the document owns none of its own facts**. Every number in a status report is read from somewhere with more authority, which makes its failure mode specific: not being wrong, but being stale, or quietly disagreeing with the system of record. Exactly one methodology specifies this document at all (PRINCE2's Highlight Report); the UK government's own project standard looks at it and deliberately declines to. And it is the one type here whose central weakness is **measured** rather than argued: across 56 experienced managers, reports were biased 60 percent of the time, and optimistically biased more than twice as often as pessimistically.

| Bundle | What it is | Pairs with |
|---|---|---|
| [`status-report`](templates/status-report/) | The periodic report that narrates what happened against metrics defined elsewhere, and invents no figure of its own | (none exists yet) |

### `experimentation-docs` (complete, two bundles)

The family that plans and reports **one test of a hypothesis about the effect of a change**. Its two members are sequential: a design doc fixes the hypothesis, the population, the metrics, the sample size and the decision rule **before** the test runs, and a readout reports what ran and the decision it drove **after** it ends. A tracking plan, a metric definition or an experiment log is maintained across many tests and never finished, so none of them is a member. The design doc's example plans a four-week test of an in-app prompt meant to raise Saved Views adoption, sized against the honestly small population of Recurring Analysts the shared Acme Analytics thread already counts. The readout's example reports that same test: a null result, with the point estimate above control, and a stop decision taken under the design doc's own rule.

| Bundle | What it is | Pairs with |
|---|---|---|
| [`experiment-design-doc`](templates/experiment-design-doc/) | The plan for one experiment, fixed before it runs: the hypothesis, who is in it and how they are split, what is measured, how much data the test needs, and what the team will do for each outcome | (none exists yet) |
| [`experiment-readout`](templates/experiment-readout/) | The report of one concluded experiment: what ran, the results with their uncertainty, whether the validity checks hold, and the decision those results drove, against the plan the design doc fixed | (none exists yet) |

### `research-docs` (complete, two bundles)

The family that plans and reports **one study of the people a product serves**: interviews, usability tests, diary studies, surveys and field visits. Its two members are sequential, like the experiment pair's. A plan sets out the study's goals, questions, method, participants and logistics **before** it runs, and a report says what the study found **after** it ends. A service-wide research plan, a research repository and a participant panel are maintained across many studies and never finished, so none of them is a member. The plan's example plans the 2026-05 Reporting friction study, which four of the library's other examples already cite as evidence. The report's example is that study's readout: it answers each of the plan's questions, counts its findings as fractions of the twelve analysts, and recommends funding the work without naming the concept a later design brief chooses.

| Bundle | What it is | Pairs with |
|---|---|---|
| [`user-research-plan`](templates/user-research-plan/) | The plan for one study, written before it runs: why it runs, which decision its findings will inform, what the team must learn, from whom, how and when. For a usability test it also carries the tasks and the measures | (none exists yet) |
| [`user-research-report`](templates/user-research-report/) | The report of one study, written after it ends: what it found, how that answers each question the plan set, and what to do about it, without recording the decision. For a usability test it also carries the tasks' results | `discover-interview-synthesis` |

Beyond these sixty-one, the library draws on a researched catalog of **215 artifact types across 19 categories**. *(Corrected 2026-12-03: this sentence said "fifty-nine" and "214", stale from the two Strategyzer canvases' landings on 2026-12-01 and 2026-12-02.)* The **Tier-1 "must-have" floor is complete** ([ADR 0021](docs/internal/decisions/0021-complete-the-tier-1-floor.md)): the catalog names 27 must-have types, two are out of scope, and all 25 reachable ones are built. **Tier-2 and Tier-3 are no longer demand-gated.** Grow-by-pull governed them until [ADR 0039](docs/internal/decisions/0039-maintainer-discretion-replaces-the-pull-gate.md) replaced the pull gate with maintainer discretion, and [ADR 0041](docs/internal/decisions/0041-maintainer-preference-sets-the-build-order.md) made the maintainer's own preference and need set the build order, on the ground that a queue which has received zero requests cannot rank anything. How a request for an unbuilt type is weighed is at [`docs/reference/pull-queue.md`](docs/reference/pull-queue.md).

> *A word on "complete".* A family being complete means its members are built, gate-green, and contract-validated, not that they are proven. A citation pass on 2026-07-16 found **28 defects across the original four delivery-docs bundles**, every one of which had been passing the gate green for weeks. They are verified *now*, against raw sources, with the corrections recorded in each bundle's research log. What the gate can and cannot prove is stated under [Quality gate](#quality-gate).

### The map: Product Artifact Atlas

[`atlas/atlas.html`](atlas/atlas.html) is a self-contained, interactive map of every catalog type. Group them by category or lifecycle phase; filter by tier and by state; open any type to see its purpose, owner, methodology, and relationships. It doubles as a scoping tool: seeing the whole territory makes choosing what to build next a deliberate act rather than a guess. Open the file in any browser.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Anatomy of a bundle

A bundle is a folder named by document type (for example `prd/`), containing eight files. A single-size bundle
ships seven, because it has no `_template-full.md`; its `_meta.yaml` lists the sizes it ships.

| File | Role |
|---|---|
| `<type>_template-lean.md` | The blank shape, minimum useful |
| `<type>_template-full.md` | The blank shape, comprehensive (a strict superset of lean) |
| `<type>_companion.md` | The deep explainer: what it is, why, debates, cited references |
| `<type>_guide.md` | The operator card: when to use, quality rubric, anti-patterns |
| `<type>_example.md` | A real worked instance, no lorem, no fabricated metrics |
| `<type>_meta.yaml` | The machine manifest (catalog metadata, `pairs_with`, sizes available) |
| `<type>_history.md` | Per-bundle changelog by template version |
| `<type>_research-log.md` | The evidence trail: every source, its tier, and what it supports |

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## How this fits with pm-skills

This library is the sibling of a skills repository. The division is clean: **a skill teaches an agent how to produce an artifact; a template is the artifact itself.** The two form a loop: a skill decides how to shape a document, the template is what gets filled, and the filled document feeds the next skill. The `pairs_with` field in each bundle's metadata is the seam that joins them. (It is also honest: most bundles read `(none exists yet)` because the matching skill has not been built.)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Quality gate

The governance is enforceable, not aspirational. [`tools/check-bundles.py`](tools/check-bundles.py) runs **eleven structural checks** from the methodology's Definition of Done across every bundle in one command: the eight files are present; no em-dash or en-dash characters appear; the lean variant nests inside the full one (comparing heading *level* as well as text); the worked example has no leftover placeholders; citations resolve **in both directions**; the declared sizes match the files on disk and the meta carries no unfilled placeholder; every YAML block parses; the history documents the version the meta claims; `pairs_with` / `related_templates` point at things that exist; every meta validates against the [metadata schema](tools/meta.schema.json) (`phase` XOR `classification`, legal enums, no stray fields); and each bundle conforms to its [family contract](docs/internal/contracts/) (the family's axis value, status, and size shape).

```bash
python tools/check-bundles.py     # the eleven bundle checks
python tools/test-check-k.py      # the family-contract check's own test suite
python tools/gen-manifest.py --check   # manifest and README count are fresh
python tools/gen-atlas.py --check      # the atlas built flags match the bundles
python tools/check-adr-index.py        # the decision-record index lists every ADR
python tools/check-links.py       # every relative link and anchor resolves
```

<!-- counts: bundles=61 -->
All sixty-one bundles currently pass. GitHub Actions runs these on every push to `main` and every pull request ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)), and `main` is branch-protected on the gate, so a bundle that breaks these checks cannot merge. Since 2026-10-08 the site build ([`.github/workflows/site.yml`](.github/workflows/site.yml)) is a second required check, so a change that breaks the site cannot merge either.

> **Scope, stated honestly, because this is the claim most worth distrusting.** The gate automates roughly **half** the methodology's Definition of Done. The research-tracing, guidance-comment-structure, companion-skeleton, guide-structure, and history-content clauses have no automation and are human-verified.
>
> More pointedly: **the gate proves a citation *resolves*, never that the source *supports the claim*.** In July 2026 a manual pass against raw sources found 28 defects across four bundles that had been green for weeks, including two wrong dates, two quotations from sources that could not be read at all, and several claims attributed to authors who do not make them. Every one was invisible to this script and always will be. **A green run means the structure holds, not that the content is true.** Current coverage always lives in [`STATE.md`](STATE.md).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Status

`v0.30.1` - **public, with the Tier-1 floor complete at 25 of 25 templatable types, thirty-five Tier-2 types and one Tier-3 type built, an MCP server with a uniform envelope, and measured per-bundle build-cost reports.** Build order is set by maintainer preference rather than by a plan ([ADR 0041](docs/internal/decisions/0041-maintainer-preference-sets-the-build-order.md)); how a request for an unbuilt type is weighed is stated at [`docs/reference/pull-queue.md`](docs/reference/pull-queue.md). [`STATE.md`](STATE.md) is the single source of truth and outranks every plan and this README.

- **Structure check**: Checked in CI by agent-skills-toolkit, 0 errors. It runs the 13 core rules, and a skill whose name differs from its folder fails the check (U4). It also checks that `INDEX.md` matches its sources (G4), that the component list matches the disk (S3), and that each skill's status matches `library.json` (S8). The Standard is pinned to `0.18`.

### At a glance

<!-- counts: bundles=61, tier1=25, adrs=96, cisteps=35 -->

|  |  |
|---|---|
| **Current version** | [v0.30.1](CHANGELOG.md) |
| **Bundles** | 61, across 11 families, all complete (delivery-docs, decision-docs, governance-docs, qa-docs, strategy-docs, discovery-docs, standing-standards, process-docs, communication-docs, experimentation-docs, research-docs) |
| **Tier-1 floor** | **Complete: 25 of 25 templatable.** The catalog names 27 "must-have" types ([ADR 0021](docs/internal/decisions/0021-complete-the-tier-1-floor.md)); two of them, `wireframe` and `interactive-prototype`, are artifacts this library does not template and are named out of scope with reasons ([ADR 0030](docs/internal/decisions/0030-templating-scope-markdown-documents.md)). So the reachable floor is 25, and all 25 are built. The other thirty-six bundles are thirty-five Tier-2 types and one Tier-3 type, and [`STATE.md`](STATE.md)'s Bundles row names them. *(Corrected 2026-12-02: after `value-proposition-canvas` landed, this cell said "the other thirty-four bundles are thirty-four Tier-2 types", which had already been one bundle short since `business-model-canvas` landed.)* *(Corrected 2026-11-22: after `competitive-analysis` landed, this cell said "the other thirty-three bundles are thirty-two Tier-2 types".)* *(Corrected 2026-11-22: this cell said "the other thirty-one bundles are thirty Tier-2 types", stale from the two principles bundles' landings on 2026-11-20.)* *(Corrected 2026-11-13: this cell said "the other twenty-nine bundles are Tier-2 types", stale from `requirements-traceability-matrix`'s landing, which was Tier 3, and from `platform-device-support-matrix`'s, which raised the Tier-2 count to thirty.)* *(Corrected 2026-10-15: this cell said "the other ten" and named ten, which was true at `change-request`'s landing on 2026-09-25 and stale from `change-log` onward. Corrected again 2026-10-20: this cell said "the other twenty", stale from `trade-study`'s landing, then "the other twenty-three", stale from `test-strategy`'s landing.)* |
| **Catalog** | 215 researched artifact types across 19 categories ([`docs/internal/catalog.md`](docs/internal/catalog.md)) |
| **Gate** | 35 CI steps: 11 bundle checks in one step, plus link, manifest / atlas / section-schema / skill-description / build-report-index freshness, ADR-index, changelog, research-log-contract, self-reported-counts, example independence and chronology, rubric scope, workflow prompt strings, eval arm parity, published skill surface, version agreement, a repo-wide dash check, **eleven self-tests** (including the MCP server's and the eval harness's), and the Advanced Skill Library Standard's own conformance gate; four more are checkout, runtime setup and dependency install. `main` branch-protected. Run them all with `python tools/run-gate.py` |
| **Agent surface** | 4 skills (a fill and a grade skill for product documents and for engineering documents, [ADR 0093](docs/internal/decisions/0093-skill-triggers-split-by-family-group-and-generated-from-the-manifest.md)), 3 generated artifacts (`manifest.json`, `sections.json`, `bundle-builds/INDEX.md`), and an MCP server with 5 tools ([ADR 0045](docs/internal/decisions/0045-the-mcp-server-is-python-and-lives-in-this-repository.md)); every template variant (each size and format of every bundle) addressable |
| **Decision records** | 96 ADRs in [MADR v4](https://github.com/adr/madr) ([`docs/internal/decisions/`](docs/internal/decisions/)), all accepted except [0068](docs/internal/decisions/0068-define-means-problem-framing.md), which [0077](docs/internal/decisions/0077-define-ends-with-a-chosen-concept.md) supersedes, and [0096](docs/internal/decisions/0096-the-eval-harness-controls-every-agents-inputs.md), which is proposed until a smoke run passes its transcript check and the maintainer reads it. *(Corrected 2026-11-29: this cell also excepted [0093](docs/internal/decisions/0093-skill-triggers-split-by-family-group-and-generated-from-the-manifest.md) as proposed; it was accepted that day with the four-skill split.)* |
| **Real usage** | Not published as a count ([ADR 0055](docs/internal/decisions/0055-retire-the-zero-fills-disclosure.md)). Coverage is not validation, and no page calls a bundle proven |
| **License** | [Apache-2.0](LICENSE) |

### Repository layout

```
templates/
  methodology.md            The authoring process and Definition of Done
  prd/                      \
  epic/                      \
  user-stories/               \
  product-backlog/             }  the delivery-docs family (8 files each)
  sprint-backlog/             /
  acceptance-criteria/       /
  release-notes/            /
  rfc/                      \
  adr/                       }  the decision-docs family (8 files each)
  sdd/                      /
  risk-register/            \
  raid-log/                  }  the governance-docs family (classification axis)
  kpi-dashboard/            /
  test-plan/                \
  test-case/                 }  the qa-docs family
  bug-report/               /
tools/
  check-bundles.py          The governance gate (runs locally and in CI)
  test-check-k.py           The family-contract check's own test suite (ADR 0025)
  check-links.py            The link gate (no tracked file may link into _local/)
  check-adr-index.py        Fails if the decision-record index omits an ADR
  gen-manifest.py           Generates manifest.json and checks README freshness
  gen-atlas.py              Derives the atlas built flags from the bundles on disk
  gen-bundle-build-report.py  Measured build cost per bundle, from harness transcripts
  known-skills.txt          Pinned skill IDs that pairs_with may name
atlas/
  atlas.html                Interactive map of every catalog type
  catalog-data.json         The atlas dataset
bundle-builds/               Measured build-cost reports, from harness transcripts; holds INDEX.md and reports/
docs/
  internal/
    decisions/              Architecture decision records (MADR v4)
    contracts/              Family contracts enforced by the gate
    roadmap.md              Milestones and work packages
    catalog.md              The 215-type master catalog
manifest.json               The machine catalog an agent selects a bundle from
STATE.md                    What is actually true today. Outranks every plan.
```

Note on the layout: lifecycle phase (or classification) is carried in bundle metadata, never in the path, so `templates/` is flat by document type rather than nested by phase. That is deliberate: a type's phase can be reassigned without renaming anything ([ADR 0009](docs/internal/decisions/0009-scaffold-graduation-flat-templates.md)).

### Design and roadmap

The thinking behind the library is documented, not implicit:

- [`strategy-brief_catalog-to-template-library.md`](docs/internal/strategy/catalog-to-template-library.md) - the approach and the resolved architecture decisions.
- [`implementation-plan_catalog-to-template-library.md`](docs/internal/plan.md) - the phased plan and acceptance criteria.
- [`template-library-design-spec.md`](docs/internal/design-spec.md) - the formal specification.
- [`buildout-plan.md`](docs/internal/buildout-plan.md) and [`buildout-specs.md`](docs/internal/buildout-specs.md) - the Tier-1 floor build-out plan and per-type specs.
- [`decision-procedures.md`](docs/internal/decision-procedures.md) - how to decide the judgment calls that keep recurring. Not an ADR: an ADR records what was decided, this records how to decide. Every procedure names the precedent that earned it.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Conventions

- **Placeholders** are `{{snake_case}}` everywhere, so a generator or agent can find substitution points deterministically.
- **Reference IDs carry a human-readable handle**, never a bare code.
- **No em-dash or en-dash characters** anywhere in the library (an organization-wide house rule, enforced repo-wide in CI).
- **Every non-obvious choice is a decision record.** If you want to know why something is the way it is, read the [ADRs](docs/internal/decisions/).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## License

Distributed under the **[Apache License 2.0](LICENSE)**. You may use this library commercially, modify and redistribute it, use it privately, and include it in proprietary software; the only requirements are attribution and including the license notice. Copyright Jonathan Prisant.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## About the maintainer

<a href="https://github.com/jprisant"><img src="https://img.shields.io/badge/Maintained_by-Jonathan_Prisant-blue?style=for-the-badge&logo=github" alt="Maintained by Jonathan Prisant"></a>

Built and maintained by **Jonathan Prisant** ([@jprisant](https://github.com/jprisant)). This library is the artifact sibling to [`pm-skills`](https://github.com/product-on-purpose/pm-skills) and [`thinking-framework-skills`](https://github.com/product-on-purpose/thinking-framework-skills): the skills decide *what* to do and *how* to shape a document, and this library is the document that gets filled.

<p align="center">
  <strong>Built with purpose by <a href="https://github.com/product-on-purpose">Product on Purpose</a></strong><br>
  <sub>Document templates with their research, guidance and worked examples, for people and agents</sub>
</p>

<div align="right"><a href="#readme-top">Back to top ↑</a></div>

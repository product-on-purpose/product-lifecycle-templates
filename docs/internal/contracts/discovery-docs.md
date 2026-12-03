# Family Contract: discovery-docs

**Status:** **adopted 2026-08-04**, [ADR 0031](../decisions/0031-adopt-discovery-docs-family-contract.md).
Registered in check K, which gates `phase: discover` or `phase: define` on every member.
**Axis:** `phase`, two values: `discover` and `define` (amended 2026-10-11,
[ADR 0069](../decisions/0069-problem-statement-joins-discovery-docs.md); the `define` rule widened 2026-10-17,
[ADR 0077](../decisions/0077-define-ends-with-a-chosen-concept.md)). A member declares `define` when its whole
document converges on one chosen problem and, at most, on one concept chosen for design; it never specifies
how the solution works or what it must do, it decides no investment, and it is not the record that authorizes
a project. Every other member declares `discover`.
**Members:** `business-case`, `user-persona`, `project-brief`
([ADR 0063](../decisions/0063-project-brief-reopens-discovery-docs.md), assigned 2026-09-27, reopening the
family; specced the same day in [`tier2-specs.md`](../tier2-specs.md); built 2026-09-29), `problem-statement`
([ADR 0069](../decisions/0069-problem-statement-joins-discovery-docs.md), assigned 2026-10-11 at
`phase: define`; specced the same day in [`tier2-specs.md`](../tier2-specs.md); built the same day),
`design-brief` ([ADR 0079](../decisions/0079-design-brief-joins-discovery-docs-at-define.md), assigned
2026-10-22 at `phase: define`; specced the same day in [`tier2-specs.md`](../tier2-specs.md); built the same day),
`lean-ux-canvas` ([ADR 0082](../decisions/0082-lean-ux-canvas-joins-discovery-docs-at-discover.md), assigned
2026-10-30 at `phase: discover`; specced the same day in [`tier2-specs.md`](../tier2-specs.md); built 2026-10-30),
`value-proposition-canvas` ([ADR 0095](../decisions/0095-value-proposition-canvas-joins-discovery-docs-at-discover.md),
accepted after the maintainer's read, assigned 2026-12-01 at `phase: discover`; specced the same day in
[`tier2-specs.md`](../tier2-specs.md); built 2026-12-02; the maintainer deferred asking Strategyzer for permission on 2026-12-01 and chose to proceed).

> **Resolved 2026-08-05, [ADR 0035](../decisions/0035-prototype-brief-fails-the-admission-test.md).**
> `prototype-brief` was ratified as a **provisional** member, conditional on its own research passing
> [ADR 0030](../decisions/0030-templating-scope-markdown-documents.md)'s admission test. **It failed.** Six
> research dimensions and 29 sources found no named source publishing a prototype brief as a written
> document: GOV.UK's prototyping guidance is a code toolkit, Google Ventures' Sprint Brief scopes an entire
> five-day sprint, Strategyzer's Test Card is a card, and every assumption-test ancestor stops at a canvas or
> a worksheet. Section 1 below anticipated this outcome and named it legitimate; that is what happened, and
> the contract holds. The conditions that would reopen it are listed in ADR 0035.

> **Reopened 2026-09-27, [ADR 0063](../decisions/0063-project-brief-reopens-discovery-docs.md).**
> The closure above recorded `prototype-brief`'s own negative result, not a rule against testing a different
> candidate. `project-brief` cleared [ADR 0030](../decisions/0030-templating-scope-markdown-documents.md)'s
> admission test on its own evidence, and section 1's membership clause admitted it without amendment. The
> family now has three members. `prototype-brief` remains not admitted, and the conditions that would
> reopen its own finding are unchanged.

This contract is written **before any member is built**, following the
[ADR 0020 (delivery-docs family contract)](../decisions/0020-adopt-delivery-docs-family-contract.md) pattern
that `qa-docs` and `strategy-docs` both used. Writing it first is what stops the contract being
reverse-engineered to fit whatever got built.

## 1. Membership

A bundle belongs to this family when its document type exists **to decide whether to build something, or which
concept to design, before anyone commits to building it.** *(Widened 2026-10-22 by
[ADR 0079](../decisions/0079-design-brief-joins-discovery-docs-at-define.md), which added the clause on which
concept to design, for a `define` member that hands a chosen concept to designers.)* Its members answer questions
that precede every product decision:

- a **business case** says whether the investment is worth making, and what it is being compared against;
- a **user persona** says who we are building for, grounded in research rather than in imagination;
- a **project brief** says why a project exists, what it must achieve, and who should be involved, before
  anyone commits to it (added 2026-09-27,
  [ADR 0063](../decisions/0063-project-brief-reopens-discovery-docs.md));
- a **problem statement** says which problem is worth solving, who has it, and what evidence shows it is
  real, before anyone names a solution (added 2026-10-11,
  [ADR 0069](../decisions/0069-problem-statement-joins-discovery-docs.md));
- a **design brief** hands the chosen problem, and the one concept chosen for design, to the people who will
  design it, before anyone specifies how it works (added 2026-10-22,
  [ADR 0079](../decisions/0079-design-brief-joins-discovery-docs-at-define.md));
- a **Lean UX Canvas** frames one initiative's business problem, outcomes, users and candidate solutions as
  hypotheses, and names what to learn first and the least work that will learn it, before anyone commits to
  building (added 2026-10-30,
  [ADR 0082](../decisions/0082-lean-ux-canvas-joins-discovery-docs-at-discover.md));
- a **Value Proposition Canvas** maps one customer segment's jobs, pains and gains against what an offer does to
  relieve those pains and create those gains, and names the fit still to be confirmed by customers, before anyone
  commits to building (added 2026-12-01,
  [ADR 0095](../decisions/0095-value-proposition-canvas-joins-discovery-docs-at-discover.md)).

Another candidate, `prototype-brief`, would have said what to build cheaply first, in order to find out
whether the team is right. It was tested and did not ship: no named source publishes it as a written document
([ADR 0035](../decisions/0035-prototype-brief-fails-the-admission-test.md)). It is named here only so a reader
of this section knows what the family considered.

The thread runs *toward* commitment rather than away from it. A business case that names no alternative is a
proposal; this library treats a persona assembled from opinion, not research, as a stereotype; a prototype
brief that specifies a finished product is a PRD wearing a smaller name. Each member must say, in its
companion's Relationships section, what it is **not** and which document takes over when the decision is
made.

A candidate whose job is to **set direction over time** belongs to `strategy-docs`. A candidate that
**specifies, decomposes or verifies a unit of work** belongs to `delivery-docs` or `qa-docs`. A candidate that
is a **standing instrument revised on a cadence** belongs to a `classification` family. This family is
phase-bound by construction: every member is written once for a decision, and is finished when that decision
is made.

**One exception, added 2026-10-17 by [ADR 0077](../decisions/0077-define-ends-with-a-chosen-concept.md).** A
`define` member that hands a chosen concept to the people who will design it may be revised while that design
work runs, because its sources describe it as a document consulted and updated through the project. It is
still finished when the design work it hands off is done, and it never becomes a standing instrument revised
on a cadence. `design-brief` is that member (added 2026-10-22,
[ADR 0079](../decisions/0079-design-brief-joins-discovery-docs-at-define.md)), and no other member takes this
exception.

**A second exception, added 2026-10-30 by
[ADR 0082](../decisions/0082-lean-ux-canvas-joins-discovery-docs-at-discover.md).** A `discover` member that
frames one initiative's hypotheses may be revised while the team's experiments on them run, because its sources
describe the team returning to it after each experiment. It is finished when the team commits to building,
changes course or stops the initiative, and it never becomes a standing instrument revised on a cadence.
`lean-ux-canvas` is that member. `value-proposition-canvas` is a second member under this exception (added
2026-12-01, [ADR 0095](../decisions/0095-value-proposition-canvas-joins-discovery-docs-at-discover.md)), for
one value proposition's hypotheses, finished when its fit is validated and building begins. No other member
takes this exception.

**On `prototype-brief`: tested 2026-08-05 and not admitted** (kept for the reasoning it records). It was a
**new type**, added by
[ADR 0030 (templating scope)](../decisions/0030-templating-scope-markdown-documents.md), not a rename of
catalog 54. **Its membership is conditional on its own research passing ADR 0030's admission test**: a named
source must publish this as a written document. That test was applied rigorously to reject `wireframe` and
has not yet been applied with equal rigour to admit this. **If the research finds no named source, the type
does not ship and this family has two members**, which is a legitimate outcome and not a failure of the
contract. Catalog 54 (`interactive-prototype`) is out of scope for templating because its artifact is
executable; the brief that **commissions** the prototype is a document, and that is what ships. The
distinction matters and must be stated in the bundle: renaming an out-of-scope artifact to claim its slot is
the defect this library rejected when it excluded V2MOM.

**On membership placement (historical, for a candidate not admitted).** Had it shipped, `prototype-brief`
would have sat here rather than in a design family because families are defined by what a document **does**,
and this one commissions and validates. The catalog's own entry for the
prototype is categorised "design/**validation**" and staged at "validation, handoff". If the bundle's research
shows its dominant use is handoff-to-build rather than testing an assumption, `phase: develop` becomes the
better call and this placement should be revisited at that point, per
[`decision-procedures.md`](../decision-procedures.md) section 10.

## 2. Required catalog metadata and allowed values

Every member's `<type>_meta.yaml` carries the full field set defined by the
[metadata schema](../../../tools/meta.schema.json), with these family-specific constraints:

| Field | Allowed values for this family |
|---|---|
| family | `discovery-docs` |
| phase | **`discover`** or **`define`**. `define` is reserved for a member whose whole document converges on one chosen problem. It may also name the candidate concepts the team weighed, the one concept chosen for design, and the scope, time line and budget of handing that concept to the people who will design it. It never specifies how the solution works (`develop`) or what it must do in testable detail (`deliver`), it decides no investment, and it is not the record that authorizes a project ([ADR 0077](../decisions/0077-define-ends-with-a-chosen-concept.md)). Every other member declares `discover`. A candidate whose honest axis is `classification` belongs in another family; this family has no standing instruments. *(Amended 2026-10-11, [ADR 0069](../decisions/0069-problem-statement-joins-discovery-docs.md): this row read "`discover`, single value". Amended 2026-10-17, [ADR 0077](../decisions/0077-define-ends-with-a-chosen-concept.md): the `define` rule read "frames one problem and names no solution, option, project or investment", from [ADR 0068](../decisions/0068-define-means-problem-framing.md), which ADR 0077 supersedes.)* |
| methodology | **Descriptive, not gated** (the [ADR 0020](../decisions/0020-adopt-delivery-docs-family-contract.md) lesson). Members will differ: a business case is methodology-agnostic, a persona leans research-practice, a prototype brief leans dual-track or design-thinking. A single required value would force at least one to misdescribe itself |
| sizes_available | `[lean, full]`, or `[lean]` for a type whose own research shows it does not earn a second weight. The catalog's size calls are hypotheses, not facts (finding EC-2 in `STATE.md`), and two `qa-docs` members have already departed from them on evidence |
| status | `beta` until the maintainer judges the bundle settled; then `stable` eligible ([ADR 0055](../decisions/0055-retire-the-zero-fills-disclosure.md)) |
| pairs_with | the pm-skills skill ID(s) this template serves, or `[]`; every value must resolve against `tools/known-skills.txt`. **Verify per member at authoring time and claim only what is true of that member.** Do not assume this family has pairings; `qa-docs` found it had almost none (finding EC-4) |

## 3. Structural obligations (gate-checkable)

1. **The eight files.** Every member ships all eight roles: template-lean, template-full (where two sizes
   exist), companion, guide, example, meta.yaml, history, research-log; filenames prefixed `<type>_`.
2. **Nesting.** Where two sizes exist, the lean variant's H2 sections are a strict ordered subset of the full
   variant's; shared sections keep name and order. Single-size members are exempt from nesting, not from
   anything else.
3. **Guidance comments.** Every section of every variant carries the Approach A comment (WHAT, WHY with a
   companion pointer, ASK, GOOD, WEAK, TRAP; PRIORITY and ROW HINT for table sections). A "How to fill this
   in" preamble appears in each variant's opening comment block, and states the N/A rule and the
   self-grade step. *(Clarified 2026-09-30, the maintainer's call: this said the preamble "opens each
   variant". Every member places it inside the opening comment block, after the sizing and boundary
   notes, and a review lens building `project-brief` read the old wording literally and filed a finding
   against the family norm.)*
4. **Companion skeleton.** All 11 sections of methodology section 5, in order, with **one Anatomy subsection
   per template section**. An inapplicable section says so in one line rather than being dropped.
5. **Guide shape.** When to use; when NOT to use; pick a variant; a self-gradable rubric conforming to
   [`guide-rubric-spec.md`](../guide-rubric-spec.md); at least six named anti-patterns.
6. **Citations.** Methodology section 6 in full. **This family's specific citation hazard is the
   unfalsifiable number**: business cases and personas both attract invented percentages, and the prototype
   literature attracts vendor claims. Every figure traces to a logged source or is cut.
7. **Example.** One fully worked instance, no placeholders, illustrative figures labeled, provenance
   frontmatter stamped, and **independent of the template's own GOOD and WEAK text** per
   `tools/check-example-independence.py`. No member of this family is grandfathered.

## 4. The shared-scenario rule (family-specific)

Like every family except `decision-docs`, members chain their examples on **one shared scenario**, and like
`qa-docs` and `strategy-docs` this family chains onto the library's existing **Acme Analytics** thread rather
than inventing a new company.

**The direction is different from its siblings, and that is the point.** `qa-docs` extended the thread
*downward* into verification; `strategy-docs` extended it *upward* into direction. This family extends it
**backward, to before the decision was made**:

- the **business case** justifies the investment that the FY26 product strategy later spends;
- the **user persona** is the Recurring Analyst that the vision, the strategy and every PRD already assume
  without ever having defined;
- the **project brief** asks for authorization to pursue the investment the business case then justifies in
  full, dated before it and chained onto the same mandate (added 2026-09-27, ADR 0063; its example is set out
  in [`tier2-specs.md`](../tier2-specs.md));
- the **problem statement** frames the problem that the project brief and the business case later answer,
  dated before both and naming none of the solutions they go on to weigh (added 2026-10-11, ADR 0069; its
  example is set out in [`tier2-specs.md`](../tier2-specs.md));
- the **design brief** hands the Saved Views concept to the people who will design it, dated after the
  2026-05 Reporting friction study and before the Saved Views PRD that specifies it, and describing nothing
  the PRD later decides (added 2026-10-22, ADR 0079; its example is set out in
  [`tier2-specs.md`](../tier2-specs.md));
- the **Lean UX Canvas** frames the collaborative analysis that the FY26 roadmap's Later lane says "Nobody has
  shaped", dated after the roadmap and citing no later document (added 2026-10-30, ADR 0082; its example is set
  out in [`tier2-specs.md`](../tier2-specs.md));
- the **Value Proposition Canvas** maps the Recurring Analyst's jobs, pains and gains against what Acme offers,
  dated before the documents it anticipates and citing none of them (added 2026-12-01, ADR 0095; its spec
  in [`tier2-specs.md`](../tier2-specs.md) sets the constraints).

`prototype-brief`'s bullet, which would have commissioned a cheap test of an unproven assumption, is removed:
it was tested and did not ship (ADR 0035), and it never had an example to chain.

**The obligation:** each member's example is an Acme Analytics artifact, and each one must **connect to a fact
that already exists in the library** rather than a new invention. The Recurring Analyst in particular is
already named in `kpi-dashboard`'s metric definitions and in the `acceptance-criteria` example; the persona
bundle defines the person those documents have been referring to for months.

**One chronology obligation, added on evidence.** A discovery document is written **before** the documents it
leads to. Its example's date must precede the artifacts it anticipates, and it must not cite them as existing.
The `product-roadmap` example shipped dated February while citing a PRD created in June, and that defect is
easier to commit in this family than any other, because every member points forward.

## 5. Shareable-boundary rule

Template body (headings, placeholders, tables) is the reusable shape; guidance lives only in comments; example
content never leaks into templates; meta describes the asset, never the filled instance. A member whose guide
has grown explanatory (companion material) or whose companion has grown procedural (guide material) is out of
contract even if every file exists.

## 6. Enforcement

The gate enforces section 2 and the mechanical part of section 3. **Family check letter K** validates section
2's family-specific values for every declared member (a `phase` of `discover` or `define`, a `beta`/`stable`
status, and a `[lean, full]` or `[lean]` size shape) and that this contract file resolves; methodology is
descriptive and is not gated. Check K proves that a member declared a value from the phase set, never that it
declared the right one: which members converge on a chosen problem, name at most a chosen concept and specify
nothing is a review obligation against section 2. A member declaring `classification` instead of `phase` fails check K with a message naming the axis
it should have used.

Of section 3's obligations, the eight files (3.1), nesting (3.2), citations (3.6) and the clean example (3.7)
are enforced by checks A, C, E and D; the example-independence half of 3.7 is enforced by
`tools/check-example-independence.py`, and **no member of this family may be added to its grandfather list**.
Guidance comments (3.3), the companion skeleton (3.4) and guide shape (3.5) have no mechanical check and are
review obligations at authoring time. Sections 4 and 5 are review obligations at authoring time and audit
obligations thereafter.

A member failing this contract is not "in the family with issues"; it is out of the family until green, and
the catalog count reflects that.

## Change note

**0.1.0 (proposed 2026-07-30):** drafted, pending maintainer review. The sixth family contract, the third on
the `phase` axis, and the first to include a **type that does not exist in the catalog**: `prototype-brief`,
added by [ADR 0030 (templating scope)](../decisions/0030-templating-scope-markdown-documents.md) after
`wireframe` and `interactive-prototype` were ruled out of scope for templating. `business-case` arrives here
from `strategy-docs` by [ADR 0023 (the Tier-1 family taxonomy)](../decisions/0023-resolve-the-tier-1-family-taxonomy.md),
which moved it on the reasoning that a one-time, phase-bound artifact does not belong in a family of standing
instruments.

**Corrected 2026-08-07, [procedure 11](../decision-procedures.md#11-a-family-contract-asserts-something-about-the-world).**
Section 1's "a persona assembled from opinion is a stereotype" was flagged as an unsourced CLAIM and
re-verified against `user-persona`'s research log. The log's nearest entry, [21] Marriott ("Beware of Persona
Bias"), supports a narrower claim, naming, imagery and accessibility as bias vectors, not the general
proposition that opinion-built personas are stereotypes. No source in the log carries the general claim.
Relabelled as a POSITION ("this library treats ... as a stereotype") rather than deleted, because the
distinction it draws (opinion versus research, already stated in section 1's membership question) is this
library's own reasoning and not something that needed a citation to hold. No obligation changed.

**0.2.0, 2026-09-27, [ADR 0063](../decisions/0063-project-brief-reopens-discovery-docs.md): a third
member, reopening a family this contract had recorded as closed.** `project-brief` joins at `phase: discover`.
Section 1's membership test already admitted the type without amendment; what needed a record was that the
header's "closed at two" and ADR 0035's resolution both described `prototype-brief`'s 2026-08-05 outcome,
not a standing bar on a different candidate. `project-brief` cleared
[ADR 0030](../decisions/0030-templating-scope-markdown-documents.md)'s admission test on four named bodies,
among them AXELOS's own PRINCE2 glossary, and the shipped `business-case` bundle already names it as a
boundary neighbour (`business-case_guide.md:17`). Section 1's member list and section 4's shared-scenario
bullets change in the same edit; `prototype-brief`'s tested-and-declined status is kept, dated, rather than
deleted. No enforcement obligation changed: check K gates values per declared member, not a member count.

**0.3.0, 2026-10-11, [ADR 0069](../decisions/0069-problem-statement-joins-discovery-docs.md): a fourth
member, and a second phase value.** `problem-statement` joins at `phase: define`, the value
[ADR 0068](../decisions/0068-define-means-problem-framing.md) reserves for a document that frames a problem
before any solution is chosen. Section 1's membership test admitted the type without amendment, and its
cadence clause, written once and finished when the decision is made, fits it. What changed is the axis: this
is the first `phase`-axis family to carry a set, so the header, section 2's phase row and section 6's
enforcement sentence each name both values, and check K's registry entry gates
`["discover", "define"]`. Section 1's member list and section 4's shared-scenario bullets gain the new member
in the same edit. **One enforcement obligation changed**: check K now accepts either value, and which value a
member should declare is a review obligation it cannot check. **One order is inverted on purpose**: a problem
statement precedes a project brief and a business case, yet it carries the later phase value. Neither of
those two members moves; ADR 0069 records why.

**0.4.0, 2026-10-17, [ADR 0077](../decisions/0077-define-ends-with-a-chosen-concept.md): the `define` rule
widens to admit a chosen concept, and the cadence clause takes one exception.** ADR 0077 supersedes
[ADR 0068](../decisions/0068-define-means-problem-framing.md). A `define` member now converges on one chosen
problem and may name the concept chosen for design, but it never specifies how the solution works or what it
must do. The header's Axis line, section 2's phase row and section 6's enforcement sentence state the new rule
in the same edit. "Investment" stays excluded, so `business-case` stays at `discover` until a re-score of the
Define candidates rules on it; a move would be its own record. Section 1's cadence clause gains one bounded
exception, for a `define` member that hands a chosen concept to designers and is revised while that work runs.
**No enforcement obligation changed**: check K still gates `["discover", "define"]`, and no built member
changes phase, since `problem-statement` frames a chosen problem and names no concept, which the new rule still
admits.

**0.5.0, 2026-10-22, [ADR 0079](../decisions/0079-design-brief-joins-discovery-docs-at-define.md): a fifth
member, and the second at `define`.** `design-brief` joins at `phase: define`, in the Design Council's
concept-handoff sense. Section 2 needed no change, because its phase row already permits the chosen concept and
the scope, time line and budget of handing it to designers. Section 1's membership sentence gains one clause, for
a type that decides which concept to design, still before anyone commits to building it. Section 1's member list
gains a bullet, and its cadence exception names the one member that takes it. Section 4 gains the member's
shared-scenario bullet, which extends the delivery thread backward from the Saved Views PRD. **No enforcement
obligation changed**: check K still gates `["discover", "define"]`, and `[lean, full]` is already the default size
shape. No built member changes phase or family. ADR 0079 records the costs, among them a second phase inversion
inside the family, since a `define` member may follow the `discover`-phase project brief.

**0.6.0, 2026-10-30, [ADR 0082](../decisions/0082-lean-ux-canvas-joins-discovery-docs-at-discover.md): a sixth
member, and a second cadence exception.** *(Accepted 2026-10-30 after the maintainer's read.)*
`lean-ux-canvas` joins at `phase: discover`. Section 1's membership sentence admits it as written, because the
canvas decides what to learn before anyone commits to building. Section 1's member list gains a bullet. Its
cadence clause gains a second bounded exception, for a `discover` member that frames one initiative's
hypotheses and is revised while their experiments run. The first exception's words "no other member takes this
exception" still refer to that first exception only. Section 4 gains the member's shared-scenario bullet.
**No enforcement obligation changed**: check K still gates `["discover", "define"]`, and `[lean]` is already an
allowed size shape. No built member changes phase or family.

**0.7.0, 2026-12-01, [ADR 0095](../decisions/0095-value-proposition-canvas-joins-discovery-docs-at-discover.md):
a seventh member, the second under the second cadence exception.** *(Accepted 2026-12-01 after the maintainer's
read.)* `value-proposition-canvas` joins at `phase: discover`. Section 1's membership sentence admits it as
written, because the canvas tests an offer's fit before anyone commits to building. Section 1's member list gains
a bullet. The second cadence exception's first two sentences are unchanged; the sentence that names its member
now names two, and states the second member's subject and end condition.
ADR 0095 weighed a third exception and chose this smaller change. Section 4 gains the member's shared-scenario
bullet. **No enforcement obligation changed**: check K still gates `["discover", "define"]`, and `[lean]` is
already an allowed size shape. No built member changes phase or family. ADR 0095 also records a matter this
contract does not govern: Strategyzer asks software makers to seek its permission before including the canvas,
and the maintainer deferred that request on 2026-12-01 and chose to proceed. At the read the maintainer
confirmed that the build and the merge go ahead, and that the bundle is withdrawn or rewritten if Strategyzer
objects.

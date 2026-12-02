---
status: accepted
date: 2026-12-01
decision-makers: [jprisant]
consulted: [claude]
---

# `value-proposition-canvas` joins `discovery-docs` as a seventh member, at `phase: discover`

## TL;DR

- **Decision.** Strategyzer's Value Proposition Canvas is admitted as the bundle **`value-proposition-canvas`**.
  It declares **`family: discovery-docs`** and **`phase: discover`**. The
  [contract](../contracts/discovery-docs.md) moves to `0.7.0`.
- **Why now.** On 2026-12-01 the maintainer chose to admit the canvas and queue it for a spec and a build,
  under [ADR 0041](0041-maintainer-preference-sets-the-build-order.md) (maintainer preference sets the build
  order). The fresh read of 2026-11-30 had recommended parking it, because no source then read showed a team
  using it. The maintainer supplied that source: a DNV article in which a UX lead's team builds the canvas for a
  software application.
- **Permission, deferred by the maintainer.** Strategyzer requires its permission to include this canvas in
  software. This record first made that permission a condition of merging. On 2026-12-01 the maintainer ruled
  otherwise: "I will defer asking strategyzer for permission and move forward." This record reads that as:
  the build and the merge go ahead, the request waits rather than lapses, and the bundle is withdrawn or
  rewritten if Strategyzer objects. That reading was the record's, and the maintainer confirmed it at the read
  on 2026-12-01 (spec choice V1).
- **Why an amendment, and how small.** The membership sentence admits the canvas as written. What blocks it is
  the cadence clause, because the canvas is revised while its hypotheses are tested. The clause's second
  exception already covers that shape for `lean-ux-canvas`. This record names a second member under it, with its
  own end condition, rather than adding a third exception.
- **What this does not admit.** It does not admit the Business Model Canvas, which
  [ADR 0094](0094-business-model-canvas-joins-strategy-docs-as-a-ninth-member.md) (business-model-canvas joins
  strategy-docs) places separately.
- **Status:** proposed 2026-12-01, **accepted 2026-12-01 after the maintainer's read** of this record, its
  contract diff and its spec in [`tier2-specs.md`](../tier2-specs.md). The maintainer ruled the spec's choices V1
  to V6 as recommended. The build-candidate issue is #390 (bundle: value-proposition-canvas), at
  `status:queued`.

## Context and Problem Statement

**Two reads parked the canvas.** Admission sweep 8 parked it on 2026-11-14, because Strategyzer's terms then
barred reading. The fresh read of 2026-11-30, run after the maintainer lifted the terms rule, passed it on
three of the four checks and parked it on the fourth, the software-audience check.

**The canvas clears the admission checks.**

1. **A named source publishes it as a document.** Strategyzer's library page offers the template "free to
   download". *Value Proposition Design* prints the canvas.
2. **Its written form is fixed.** The book says "The Value Proposition Canvas has two sides" (PDF p.31). One side
   is a customer profile of jobs, pains and gains. The other is a value map of products and services, pain
   relievers and gain creators. A fit step joins them.
3. **It is not duplicated.** The customer side overlaps `user-persona`, `lean-ux-canvas` and `lean-canvas`
   under other names. A search of every bundle file on 2026-12-01, tolerant of line wraps, found no "pain
   reliever", "gain creator" or "value map" in any of them. That lifts the fresh read's headings-only reading.
   Whether a bundle maps an offer to a named pain or gain in other words was not searched; the spec's research
   should check.
4. **It clears the software-audience check.**
   [ADR 0080](0080-admission-gains-a-software-audience-check.md) (the software-audience check) asks for a named
   source showing a software, UX or technology team using the document. Mihaela Negura, UX Lead for DNV's
   Pipeline Solutions Portfolio, describes her team's work on a Regulator Station application: "We used this
   information to create the Value Proposition Canvas, where we listed the “jobs-to-be-done” along with the
   pains and gains." The book's Owlet case, a wearable-and-app company, shows filled canvases for nurses,
   hospital administrators and parents (PDF pp.274 to 279). It is the publisher's own book, so it supports the
   check rather than carrying it.

**One type, not a section of the Business Model Canvas.** Strategyzer calls the canvas "like a plug-in tool to
the Business Model Canvas" that "zooms in on two of those building blocks". It still ships the two on separate
pages, in separate books, under separate licences. That supports a `pairs_with` link between two bundles, not
one bundle.

## Decision Drivers

- **The admission bar does not move.** One named source must publish the written form, under
  [ADR 0048](0048-one-named-source-clears-the-admission-test.md) (one named source clears the admission test).
- **A phase value has to mean one thing.** The canvas weighs a value proposition and chooses no concept for
  design, so the honest phase is `discover`, as for `lean-ux-canvas`.
- **A widening must be the smallest honest one.** Each cadence exception weakens the family's "written once"
  rule. A second member under an existing exception costs less than a third exception.
- **A licence restriction is stated where it binds, and the maintainer decides what it costs.**

## Considered Options

1. **Keep it parked, and ask Strategyzer first.** This was the recommendation the maintainer declined on
   2026-12-01.
2. **`strategy-docs` at `classification: utility`.** *Value Proposition Design* says its tools "work for
   managing and renewing value propositions", in "an undertaking that never ends" (PDF p.22). That reads as a
   standing instrument, which this contract sends to a `classification` family.
3. **A section or format of the Business Model Canvas or of `lean-ux-canvas`.** Strategyzer ships it as its own
   tool, and a format would carry a licence its host bundle does not.
4. **`discovery-docs` at `phase: discover`, with a third cadence exception.** This was the fresh read's
   suggested path. It adds a rule where an existing one already fits.
5. **`discovery-docs` at `phase: discover`, as a second member under the existing second exception.** Chosen.

## Decision Outcome

**Chosen: option 5.** `value-proposition-canvas` joins `discovery-docs` as its seventh member, at
`phase: discover`.

### Why it fits

1. **The membership sentence fits as written.** A member exists "to decide whether to build something, or which
   concept to design, before anyone commits to building it." The canvas tests whether an offer fits what one
   customer segment needs. Strategyzer's page says "Fit is a claim until customers confirm it".
2. **Its sourced use comes before building.** DNV's team made the canvas from customer interviews, then drew a
   story map and a release plan from it. The canvas came first.
3. **The book draws the same line.** "Your canvases will radically change and constantly evolve during this
   phase while you test every critical hypothesis." The next sentence ends that phase: "Only when you have
   validated your ideas do you get into the execution mode and scale." (PDF p.211.)

### Why not `strategy-docs`

**The book also describes managing value propositions that already sell** (PDF p.22). This record weighs the
sourced use instead. DNV built the canvas at the start of one application. The book's own p.211 says canvases
"will stabilize with increasing knowledge from your experiments". The choice is the library's POSITION, at
medium confidence. A reader who weighs p.22 most heavily would place the canvas in `strategy-docs` at
`utility`, beside the Business Model Canvas.

### The cadence exception

**The clause says every member "is written once for a decision, and is finished when that decision is made."**
Its second exception, added by
[ADR 0082](0082-lean-ux-canvas-joins-discovery-docs-at-discover.md) (lean-ux-canvas joins discovery-docs),
covers "A `discover` member that frames one initiative's hypotheses". Such a member "may be revised while the
team's experiments on them run". It "is finished when the team commits to building, changes course or stops the
initiative".

**The Value Proposition Canvas has that shape.** Its sources describe revision while hypotheses are tested, and
an end when the ideas are validated and execution starts. So this record leaves the exception's first two
sentences alone. It changes the sentence that names the member: that sentence now names two, and states the
second member's subject and end, "one value proposition's hypotheses, finished when its fit is validated and
building begins". The added clause narrows the exception for this member; it does not widen it for the first. A
third exception would restate the second one.

### The licence, and the maintainer's ruling on it

**Strategyzer restricts this canvas more tightly than the Business Model Canvas.** Its usage page says the canvas
was "released with a slightly more restricted use guideline of Copyright". It allows inclusion in software, and
adaptation, only "under the express permission and agreement of the Strategyzer AG". Its launch post
says the canvas is free "as long as you are not a software company", and that "the latter needs to license it
from us".

**This library ships as a plugin and as an MCP server.** Whether a Markdown template served that way counts as
software or as an adaptation is not settled. Strategyzer's own page advises that "it would be good business
practice to first contact Strategyzer AG". So this record first made permission a condition of merging the
bundle, not of specifying it. This is a reading of Strategyzer's terms, not legal advice, at medium confidence.

**The maintainer deferred the request on 2026-12-01 and chose to proceed.** The risk is stated, not smoothed
over: the library would ship a canvas whose owner asks software makers to seek permission first. The bundle
lowers that risk without removing it. It names the elements, quotes the book briefly with attribution, writes
every guidance comment in the library's own words, reproduces no layout, and credits Strategyzer and the book
prominently in every file, as the spec's credit design sets out. If Strategyzer objects, the bundle is withdrawn
or rewritten to meet its terms. This last sentence was the record's reading of the ruling, and the maintainer confirmed it at V1 on 2026-12-01.

### What widens, and by how much

- **Section 1's member list** gains a seventh bullet for the Value Proposition Canvas.
- **Section 1's second cadence exception** names two members, `lean-ux-canvas` and `value-proposition-canvas`,
  and states the second member's subject and end condition. Its first two sentences are unchanged. The first
  exception is untouched.
- **Section 4** gains the canvas's shared-scenario bullet.
- **The header's Members line** and the change note record the new member and version `0.7.0`.

The membership sentence, the header's Axis line, section 2, section 3, section 5 and section 6 do not change.
Check K does not change: it already gates `["discover", "define"]`, and `[lean]` is already an allowed size
shape. The exact text is in the contract diff that accompanies this record.

### What the decision costs, stated rather than smoothed over

1. **The bundle ships without Strategyzer's permission.** The maintainer deferred the request. If Strategyzer
   later objects, the bundle is withdrawn or rewritten, and every install that already holds it keeps a copy.
2. **The cadence exception now covers two members.** That is a smaller loosening than a third exception, but the
   exception's scope is now a pattern rather than one case.
3. **The phase is argued against the book's own wider claim.** Page 22's "never ends" stands against `discover`.
4. **The software-audience evidence is one team's statement.** DNV's article shows the customer side, jobs, pains
   and gains, and a story map. It does not show the filled canvas or its value map. Owlet's filled canvases come
   from the publisher's own book.
5. **The unproven surface grows.** The library's efficacy runs found that documents written with these
   templates score no better than a strong generic-prompt control on decision-usefulness criteria. A
   facilitation canvas keeps much of its value in the conversation, which widens that surface faster.

### Consequences

- **The contract moves to `0.7.0`.** Check K does not change.
- **The bundle id is `value-proposition-canvas`.** "VPC" and "value map" are aliases, recommended.
- **The catalog gains an entry when the bundle lands.** No catalog row is added by this record.
- **The successor obligation binds the new member.** Section 1 requires its companion to name the document that
  takes over. For a fit still in doubt, that is `experiment-design-doc`. When the team commits to building, it is
  `design-brief` or the PRD. The choice is the library's POSITION.
- **The example maps the Recurring Analyst's jobs, pains and gains against what Acme offers**, dated before the
  documents it anticipates and citing none of them. The spec sets the constraints.
- **`pairs_with: []`, recommended.** No skill in `tools/known-skills.txt` addresses a Value Proposition Canvas,
  checked on 2026-12-01.
- **No built bundle changes family or phase.** Existing members are not swept for a reciprocal mention, the
  precedent [ADR 0076](0076-positioning-statement-joins-strategy-docs-as-a-sixth-member.md) recorded.
- **The bundle stays subject to [ADR 0030](0030-templating-scope-markdown-documents.md) (templating scope).**
  This record removes the family objection only.

## More Information

- The family contract: [`discovery-docs`](../contracts/discovery-docs.md), adopted by
  [ADR 0031](0031-adopt-discovery-docs-family-contract.md) (adopt the discovery-docs family contract) and amended
  by ADRs 0063, 0069, 0077, 0079 and 0082.
- The sources, every quotation raw-checked on 2026-11-30 or 2026-12-01: Strategyzer's
  [The Value Proposition Canvas](https://www.strategyzer.com/library/the-value-proposition-canvas),
  [Usage of our tools](https://www.strategyzer.com/legal/usage-of-our-tools) and
  [Achieve product-market fit with our brand-new Value Proposition Designer Canvas](https://www.strategyzer.com/library/achieve-product-market-fit-with-our-brand-new-value-proposition-designer-canvas);
  Mihaela Negura,
  [Developing software applications that customers love](https://www.dnv.com/article/developing-software-applications-that-customers-love-212813/)
  (DNV), read from a copy the maintainer supplied on 2026-12-01, because the page refuses automated fetches; and
  the maintainer's copy of Osterwalder, Pigneur, Bernarda and Smith, *Value Proposition Design* (Wiley, 2014),
  cited by PDF page.
- The research, in gitignored working files: `_local/research/2026-11-14_admission-sweep-8/` and
  `_local/research/2026-11-30_canvas-fresh-read/`.

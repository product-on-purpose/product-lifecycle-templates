---
status: accepted
date: 2026-12-01
decision-makers: [jprisant]
consulted: [claude]
---

# `business-model-canvas` joins `strategy-docs` as a ninth member, at `classification: utility`

## TL;DR

- **Decision.** Alexander Osterwalder's Business Model Canvas, catalog entry 4, is admitted as the bundle
  **`business-model-canvas`**. It declares **`family: strategy-docs`** and **`classification: utility`**
  (recommended). The [contract](../contracts/strategy-docs.md) moves to `0.6.0`.
- **Why now.** On 2026-12-01 the maintainer chose to admit the canvas, under
  [ADR 0041](0041-maintainer-preference-sets-the-build-order.md) (maintainer preference sets the build order).
  The choice followed a fresh read of both Strategyzer canvases on 2026-11-30, which recommended admitting this
  one at medium-high confidence.
- **Why an amendment.** The membership sentence admits the canvas, with some strain. What blocks it is the
  closed list of eight questions that follows the sentence. This is the fifth widening of that list, after
  [ADR 0070](0070-north-star-metrics-joins-strategy-docs-as-a-fifth-member.md) (north-star-metrics joins
  strategy-docs), [ADR 0076](0076-positioning-statement-joins-strategy-docs-as-a-sixth-member.md)
  (positioning-statement joins strategy-docs),
  [ADR 0083](0083-lean-canvas-joins-strategy-docs-as-a-seventh-member.md) (lean-canvas joins strategy-docs)
  and [ADR 0091](0091-competitive-analysis-joins-strategy-docs-as-an-eighth-member.md) (competitive-analysis
  joins strategy-docs).
- **The licence is Apache-2.0, like every other bundle.** The canvas is published under Creative Commons
  Attribution-Share Alike 3.0. The maintainer first chose to license this bundle's files under that licence,
  then switched to Apache-2.0 at this record's read, as spec choice B3 recommended. The licensed figure covers
  the canvas's block names, not the book's guiding questions, and the bundle reproduces no layout, so its
  guidance is the library's own words. Its credit block names the canvas's own licence and its authors.
- **What this does not admit.** It does not admit the Value Proposition Canvas. That canvas is placed separately,
  by [ADR 0095](0095-value-proposition-canvas-joins-discovery-docs-at-discover.md) (value-proposition-canvas
  joins discovery-docs).
- **Status:** proposed 2026-12-01, **accepted 2026-12-01 after the maintainer's read** of this record, its
  contract diff and its spec in [`tier2-specs.md`](../tier2-specs.md). The maintainer ruled the spec's choices B1
  to B8 as recommended. B3 switched the bundle's licence to Apache-2.0. The build-candidate issue is #389
  (bundle: business-model-canvas), at `status:queued`.

## Context and Problem Statement

**Sweep 8 parked the canvas on 2026-11-14 for want of reading.** Strategyzer's terms then barred automated
reading. The maintainer lifted the terms rule that day and asked for a fresh read. Since 2026-11-22 the
maintainer's own copies of *Business Model Generation* (2010) and *Value Proposition Design* (2014) have been
available to read.

**The fresh read ran on 2026-11-30.** It read Strategyzer's pages and both books in full, and Codex reviewed it
adversarially. Every quotation it kept passed a raw check against the page or the book text. It recommended
admitting this canvas.

**The canvas clears the admission checks.**

1. **A named source publishes it as a document.** Strategyzer AG's own library page ships the template, "Free
   to download and to share with anyone on your team". *Business Model Generation* prints a blank nine-block
   template (PDF p.50). It also calls for "A Canvas document describing each business model" (PDF p.265).
2. **Its written form is fixed.** The canvas has nine named blocks, each with guiding questions. Under
   [ADR 0078](0078-maps-canvases-and-session-records-are-templatable-through-their-written-form.md) (maps,
   canvases and session records are templatable through their written form), that is the written form.
   `lean-canvas` already ships a nine-box canvas as one section per box.
3. **It is not duplicated.** No shipped bundle carries Key Partners, Key Activities, Key Resources or Customer
   Relationships as fields. `lean-canvas` names them as the blocks it replaced, and three research logs mention
   them.
4. **It clears the software-audience check.**
   [ADR 0080](0080-admission-gains-a-software-audience-check.md) (the software-audience check) asks for a named
   source showing a software, UX or technology team using the document. Globant, a technology services company,
   reports that "we used the business model canvas to see how it would be consumed by IT project teams, CTOs,
   product owners, and business units". Its report shows the filled canvas. The book's Owlet case, a
   wearable-and-app company, adds support from the publisher's own book.

## Decision Drivers

- **The admission bar does not move.** One named source must publish the written form, under
  [ADR 0048](0048-one-named-source-clears-the-admission-test.md) (one named source clears the admission test).
- **The family's own test decides placement.** A pm-skills skill pairing carries no weight here.
- **The axis call follows the contract's own distinction**, "argued-and-durable versus maintained-and-periodic".
- **A new member must carry content no built member carries.** The boundary against `lean-canvas` has to be
  stated, because one reader treats the two as one canvas.

## Considered Options

1. **Leave it parked.** The canvas stays a backlog row.
2. **A format of `lean-canvas`**, under [ADR 0028](0028-adopt-a-format-axis.md) (the format axis). The two
   canvases share five blocks, and four of each differ. A format that swaps four of nine sections is a second
   type wearing one name, and the two canvases serve different stages of a business.
3. **`discovery-docs` at `phase: discover`.** That contract bars "a standing instrument revised on a cadence".
   Osterwalder describes the canvas as exactly that, as the next section shows.
4. **A new type in `strategy-docs`, at `classification: utility`, as a ninth member.** Chosen.

## Decision Outcome

**Chosen: option 4.** `business-model-canvas` joins `strategy-docs` as its ninth member, at
`classification: utility` (recommended).

### Why it fits

1. **The membership sentence fits, with some strain.** A member "sets or tracks product direction above the
   level of any single deliverable". A Business Model Canvas states how the business around a product creates,
   delivers and captures value. That sits above any single deliverable. The strain is that it describes a
   business, not only a product's direction. The Lean Canvas, already a member, carries the same strain.
2. **The axis needs no change.** The contract already gates the set `foundation` or `utility`.
3. **Its content is distinct where it matters.** No member or neighbour carries partners, activities,
   resources and customer relationships as one model of a running business.

### Why `utility`, not `foundation`

**Osterwalder describes a model kept current by regular review.** *Business Model Generation* says:

- "regularly assessing a business model is an important management activity" (PDF p.218);
- "the last phase, Manage, is about continuously managing your business model(s)" (PDF p.254);
- "Consider organizing regular workshops with cross-functional teams to evaluate your business model" (PDF
  p.264).

**`utility` is the closer reading, at medium-high confidence.** The book names regular review as a management
activity, which is the contract's "maintained-and-periodic". `foundation` is the considered alternative. A
reader who treats the canvas as the company's argued model, revised only at a pivot, would choose it.

### The boundary against `lean-canvas`

**This record scopes the canvas to a business model as it runs.** `lean-canvas`'s guide already routes an
established business here. It quotes Maurya's company calling the Business Model Canvas "the better tool for
mapping and communicating established business models". It also quotes the opposite case: "If you are
pre-product-market fit, start with Lean Canvas".

**That scoping is the library's POSITION, not Osterwalder's.** His book says the canvas can "paint pictures of
new or existing business models" (PDF p.48). SVPG names the Business Model Canvas "or its popular derivative
Lean Canvas" as one tool, which reads the two as one canvas. It adds that "A Canvas is especially helpful when you
are starting a new business, or creating an entirely new product line". The library keeps two bundles because the sources draw the
stage line, and because the four blocks that differ ask different questions. The companion must state the
boundary and name the overlap.

### Where it sits in the chain, and why

**At the business-model link, second in the chain, just before the Lean Canvas (recommended).** The vision says
where the product is going. The Business Model Canvas states how the business that carries it works today. The
Lean Canvas then models a new line under test against that running model. The strategy commits to problems and
segments that both can support.

**No source states this sequence.** The placement is argued from what the canvas depends on and what depends on
it. *Business Model Generation* starts by mapping the existing model before designing new ones, which would put
the canvas before the vision instead. The chain link is the library's POSITION, labelled so under
[procedure 11](../decision-procedures.md#11-a-family-contract-asserts-something-about-the-world).

### The licence

**The bundle's files are Apache-2.0, as the maintainer ruled at this record's read on 2026-12-01** (spec choice
B3). *(This section was written while the maintainer's earlier choice that day, CC BY-SA 3.0, stood. The
paragraphs below keep that reasoning, because it is why the choice was reopened.)* The canvas figure in *Value
Proposition Design* carries "Creative Commons Attribution-Share Alike 3.0" (PDF p.19). Strategyzer's usage page
says the canvas is "released under Creative Commons license", without a version. The other choice was to keep the
bundle Apache-2.0, with every guidance comment in the library's own words, as `lean-canvas` does.

**The licence covers less than the choice assumed.** The licensed figure carries the nine block names and four
header fields: "Designed for", "Designed by", "Date" and "Version". It carries no guiding questions. The guiding
questions read so far are in *Business Model Generation*, whose copyright page says "All rights reserved" (PDF
p.4). So under either choice the guidance comments must be the library's own words. What CC BY-SA adds is the
right to reproduce the canvas itself, with attribution. Whether Strategyzer's downloadable canvas carries guiding
questions under the same licence is unknown: the poster PDF did not load during the fresh read.

**The choice was made on a premise the record corrects.** The maintainer's reply said that under the other choice
the canvas "has been modified" and so should not carry its name. That other choice changes no block and no name;
it changes only the guidance wording. The correction was given before this record was written, and the reply
that followed did not switch. The finding above, that the licence does not cover the guiding questions, came
after both. At this record's read the maintainer changed the licence, to Apache-2.0.

**This record changes no licence file**, and under Apache-2.0 the bundle needs none: it carries the library's
licence like every other bundle. Its credit block names the canvas's own licence, CC BY-SA 3.0, and its
authors. This is a reading of the licence, not legal advice.

### What widens, and by how much

- **Section 1's list.** "eight questions" becomes "nine questions". A new second bullet names the canvas's
  question. Every later bullet moves down one place, with no wording change.
- **Section 1's chain sentences** gain a fifth POSITION link, for a Lean Canvas that ignores the running
  business model. The Lean Canvas's own sentence loses its ordinal, "second", and keeps "between the vision and
  the strategy".
- **Section 2.** The classification row and the axis note name the canvas as `utility` (recommended). The
  methodology row names it as methodology-bound. The axis note's "All eight members" becomes "All nine members".
- **Section 4.** The shared-scenario obligation gains the canvas's example.
- **The header** gains an amended-by note, the members line gains the canvas, and the version moves to `0.6.0`.

The membership sentence, the axis set, the structural obligations and the enforcement section are unchanged.
The exact text is in the contract diff that accompanies this record.

### What the decision costs, stated rather than smoothed over

1. **The bundle stays Apache-2.0 beside a canvas published under CC BY-SA 3.0.** That rests on the bundle
   reproducing nothing the licence covers, which the review has to check. *(Rewritten 2026-12-01 at the read:
   this cost read "The library gains a second licence" while CC BY-SA 3.0 was the choice.)*
2. **The boundary with `lean-canvas` is a stage line, not a structural one.** SVPG's one-canvas reading stands
   against it, and Osterwalder's own book covers new models too.
3. **The chain position is argued, not sourced.** The alternative, before the vision, is stated above.
4. **The chain now lists two canvases that a team may treat as alternatives.** The contract says its members
   answer, "in order", questions an organization "cannot avoid". `lean-canvas`'s guide routes a team to one canvas
   or the other by stage. A team with no new line under test needs no Lean Canvas, and a pre-product-market-fit
   startup may have no running model to map. The chain reads as the full set of questions, not as a sequence every
   team fills in.
5. **The software-audience evidence is a technology services company.** Globant's team designed its own
   consulting offering, not a software product. Owlet's case comes from the publisher's own book.
6. **The unproven surface grows.** The library's efficacy runs found that documents written with these
   templates score no better than a strong generic-prompt control on decision-usefulness criteria. This bundle
   joins that surface.

### Consequences

- **The contract moves to `0.6.0`.** Check K does not change, because `utility` is already in the set it gates.
- **The bundle id is `business-model-canvas`.** "BMC" and "business model" are aliases, recommended.
- **The catalog row needs corrections on landing**, per
  [procedure 1](../decision-procedures.md#1-a-catalog-call-loses-to-research). Its `stage` reads "early
  ideation, pivots", which this record's scoping to a running business contradicts.
- **The example models Acme Analytics' established business**, as the product strategy example describes it,
  and contradicts no sibling. The Lean Canvas example's embedded-analytics OEM line is the new model tested
  against it.
- **`lean-canvas`'s guide gains a dated note at landing**, replacing "not yet built in this library" with the
  bundle's id.
- **`pairs_with: []`, recommended.** No skill in `tools/known-skills.txt` addresses a Business Model Canvas,
  checked on 2026-12-01.
- **Existing members gain no line.** They are not swept for a reciprocal mention, the precedent ADR 0076
  recorded.
- **The bundle stays subject to [ADR 0030](0030-templating-scope-markdown-documents.md) (templating scope).**
  This record removes the family objection only.

## More Information

- The family contract: [`strategy-docs`](../contracts/strategy-docs.md), adopted by
  [ADR 0027](0027-adopt-strategy-docs-family-contract.md) (adopt the strategy-docs family contract) and amended
  by ADRs 0070, 0076, 0083 and 0091.
- The sources, every quotation raw-checked on 2026-11-30 or 2026-12-01: Strategyzer's
  [The Business Model Canvas](https://www.strategyzer.com/library/the-business-model-canvas) and
  [Usage of our tools](https://www.strategyzer.com/legal/usage-of-our-tools); Globant's
  [Reinventing technology consulting](https://reports.globant.com/wp-content/uploads/2021/12/Reinventing-technology-consulting.pdf)
  (PDF p.3); SVPG's [Lean Canvas vs. Opportunity Assessment](https://www.svpg.com/lean-canvas-vs-opportunity-assessment/),
  raw-checked by admission sweep 8 on 2026-11-14; and the maintainer's copies of Osterwalder and Pigneur, *Business Model Generation* (Wiley, 2010),
  and Osterwalder, Pigneur, Bernarda and Smith, *Value Proposition Design* (Wiley, 2014), cited by PDF page.
- The research, in gitignored working files: `_local/research/2026-11-14_admission-sweep-8/` and
  `_local/research/2026-11-30_canvas-fresh-read/`.

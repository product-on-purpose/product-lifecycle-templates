# business-model-canvas: history

Change log for the `business-model-canvas` bundle. Each entry records what changed and why, so a reader can
tell a correction from a preference.

## 0.1.0, corrected 2026-12-02 - the Value Proposition Canvas lands

**A prose correction, not a template change**, so the version stays 0.1.0. The guide's "which document instead"
row and two companion passages called `value-proposition-canvas` planned. That bundle landed on 2026-12-02, so
each now links it, with a dated note, and the meta drops the `future:` prefix.

## 0.1.0 - 2026-12-01

**Initial release.** The four-lens review raised 27 findings; 26 were applied, in whole or in part, and one
was rejected because another finding's fix resolved the same conflict the other way. Researched 2026-12-01 through the build-bundle workflow, building on the fresh read of
both Strategyzer canvases on 2026-11-30. Six research dimensions covered origins, structure, practice,
debates, relationships and the gap question, and the maintainer's own copies of the two Strategyzer books were
read beside them.
[`business-model-canvas_research-log.md`](business-model-canvas_research-log.md) records **27 sources**, all
fetched and verified: 25 web entries and two books. By tier the web entries are 10 primary, 8 practitioner,
5 vendor and 2 reference. Every web quotation was checked against the page's raw text rather than a retrieval
summary, and every book quotation against the extracted text of its stated PDF page, leaving **148 Quotable
lines**. The book text is read from the maintainer's own copies and is never committed.

**The ninth `strategy-docs` member, added by amendment**, admitted by
[ADR 0094 (business-model-canvas joins strategy-docs as a ninth member)](../../docs/internal/decisions/0094-business-model-canvas-joins-strategy-docs-as-a-ninth-member.md),
which also amended the family contract to 0.6.0 and placed this type second in the chain, just before the
Lean Canvas. That placement is this library's own POSITION, not a sequence any one source states. The book's
habit of mapping an existing model first argues for placing the canvas before the vision, and its line that
strategy drives the business model pulls toward placing it after the strategy. The companion's section 8 names
both pulls.

The maintainer ruled the spec's eight choices, B1 to B8, as recommended on 2026-12-01. They fix the
classification, the chain position, one size, eleven sections, the licence, the shared credit block, the
example and the build order.

### One size only

This bundle ships `lean` and no `full`. Strategyzer publishes one canvas on one page, and no source read
splits it into a lighter and a fuller form. The book's ladder runs from a napkin sketch to a business case, and
the step to the business case is a change of document that this library sends to `business-case`. The choice
to ship one size is the library's own and follows from Strategyzer's one page, not from a source that says no
fuller form could exist.

### classification: utility, not foundation

The maintainer's ruling of 2026-12-01 fixes `utility`. *Business Model Generation* says "regularly assessing
a business model is an important management activity", which describes an instrument kept current. The book
names no interval, and no source read gives one, so neither the guide nor the companion states one.
`foundation`, read as the company's argued model revised only at a pivot, is the considered alternative.

### The scope to a business that already runs is the library's POSITION

Strategyzer reads the canvas both ways, as describing a business you run or designing one you do not yet
have. This library scopes it to a business that already runs, which is what separates it from `lean-canvas`.
The scope follows the way the originator of the Lean Canvas frames the two, and no study tests either
reading. The template, guide and companion each label the scope as the library's POSITION.

### Two sections are the library's own POSITION, not sourced practice

Section 10 (Assessment) and section 11 (Versions) are not blocks Strategyzer publishes on the canvas. The
book has an assessment chapter, and the `utility` class calls for a dated record of revisions, so both
sections rest on practice layered over the nine blocks. The template and companion label both sections the
library's POSITION.

### The credit and the licence

The bundle's own files are Apache-2.0. The canvas itself was created by Alexander Osterwalder with Yves
Pigneur and is released under Creative Commons Attribution-Share Alike 3.0 Unported. The template, guide,
companion and example are written in this library's own words, apart from short quotations attributed to named
sources, and reproduce no canvas figure and no layout.
The template's `canvas_credit` frontmatter field carries Strategyzer's requested credit and must be kept. The
book is "All rights reserved", so no guidance comment adapts its wording. This library is not affiliated with
or endorsed by Strategyzer AG.

### What the research could not settle

The study of software startups that the research read says research on the canvas's effectiveness there "is
scarce", and no study comparing the Business Model Canvas with the Lean Canvas was found, so this bundle makes
no claim that the canvas improves outcomes. Three dates between the 2004 thesis and the 2010 book rest on
Wikipedia alone, which is a tertiary source, and the companion presents them as Wikipedia's, not as settled
fact. For Channels, Customer Relationships, Key Activities and Cost Structure, the lead question and the kinds
rest on the book alone, so they are the thinnest-sourced blocks.

### pairs_with and related_templates

`pairs_with` ships `[]`. [`tools/known-skills.txt`](../../tools/known-skills.txt) was checked on 2026-12-01.
The only canvas skill it carries is `foundation-lean-canvas`, which serves the Lean Canvas, the document this
bundle draws its boundary against, so no pairing is claimed. `related_templates` names `lean-canvas`,
`product-vision`, `product-strategy`, `competitive-analysis`, `positioning-statement`, `business-case`,
`north-star-metrics`, `product-roadmap` and `okrs`, the siblings the companion's section 8 relates this type
to. `value-proposition-canvas` is listed with the `future:` prefix, because that bundle is built after this one
(choice B8) and links back to it. *(Dated note, 2026-12-02: that bundle has landed, and the prefix is dropped,
with no version change.)*

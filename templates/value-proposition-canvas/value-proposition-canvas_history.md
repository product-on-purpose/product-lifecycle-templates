# value-proposition-canvas: history

Change log for the `value-proposition-canvas` bundle. Each entry records what changed and why, so a reader
can tell a correction from a preference.

## 0.1.0 - 2026-12-02

**Initial release.** Researched 2026-12-01 across six dimensions: origins, structure, practice, debates,
relationships and the gap question. Two maintainer-supplied sources joined them: the maintainer's own copy
of *Value Proposition Design*, cited by PDF page, and the maintainer's copy of the DNV article, because that
page refuses automated fetches.
[`value-proposition-canvas_research-log.md`](value-proposition-canvas_research-log.md) records **26
sources, and all 26 are fetched-and-verified**: 10 primary, 9 vendor and 7 practitioner. Of the 26, 23 are
web entries and three are maintainer-supplied. The agents recorded 68 quotations from web pages, and all 68
passed a strict match against the raw page text. Nine pages the agents wanted could not be read because of a
block, and no claim or quotation in this bundle rests on them. The build rests on
[ADR 0095 (the Value Proposition Canvas joins discovery-docs at discover)](../../docs/internal/decisions/0095-value-proposition-canvas-joins-discovery-docs-at-discover.md),
the family contract at [`discovery-docs.md`](../../docs/internal/contracts/discovery-docs.md) version 0.7.0,
and the spec in [`tier2-specs.md`](../../docs/internal/tier2-specs.md), "discovery-docs (seventh member, at
`discover`): the Value Proposition Canvas." The maintainer ruled all six of that spec's choices as
recommended on 2026-12-01. This bundle is issue #390 (bundle: value-proposition-canvas) and adds catalog
entry 215.

### The seventh `discovery-docs` member, and the second to name the cadence exception

The canvas maps one segment's jobs, pains and gains against one offer and names the fit still to be
confirmed, before anyone commits to building. The family's membership sentence admits that as written. What
needed amending was the cadence clause, because the canvas is revised while its fit is tested. ADR 0095
names the canvas as the second member under the clause's existing second exception, beside `lean-ux-canvas`,
with its own end condition: the canvas is finished when customers have confirmed its fit and building begins, and it never
becomes a standing instrument. The template tells the filler to revise it in place and update the date and
version until then.

### One size, because no source splits the canvas

`sizes_available: [lean]`. *Value Proposition Design* prints one canvas, and the research found no source that
offers a lighter or fuller form of it. The choice to ship one size is this library's own, ruled by the
maintainer on 2026-12-01, and the companion reports it as such. A civic-tech team's recorded exercise used only
the customer half, and a team that does the same can use the first four sections alone, so the library ships no
variant for it.

### Nine sections, and the ninth is the library's own

Sections 1 to 4 are the customer profile: the segment, its jobs, its pains and its gains. Sections 5 to 7 are
the value map: products and services, pain relievers and gain creators. Section 8 is the fit between them.
Section 9, What to Test Next, is the library's POSITION: the practice it records, testing fit with customers,
is the book's and Strategyzer's, but the section is not, and the template labels it so. Strategyzer's Test Card
is a separate tool, and this library does not reproduce it. Every boundary the template draws, except the one
against the Business Model Canvas, is this library's own reasoning, and the companion says so row by row.

### The credit and the licence

Strategyzer keeps the Value Proposition Canvas under copyright, and its usage page names Strategyzer.com and
Strategyzer AG as the source to credit. The template's `canvas_credit` frontmatter field carries that credit
and must be kept. The bundle names the canvas's elements, quotes the book briefly with attribution, writes
every guidance comment in the library's own words, and reproduces no canvas figure and no layout. Its files
stay Apache-2.0, and it is not affiliated with or endorsed by Strategyzer AG. The credit block is the one
design shared with [`business-model-canvas`](../business-model-canvas/business-model-canvas_history.md), whose
figure is under a different licence.

**Strategyzer's permission has not been asked.** Its pages ask software makers to seek permission to include
the canvas in software or adapt it. On 2026-12-01 the maintainer deferred the request and chose to proceed.
ADR 0095 reads that as: the build and the merge go ahead, the request waits rather than lapses, and the
bundle is withdrawn or rewritten if Strategyzer objects. Writing in the library's own words and crediting
Strategyzer loudly lowers the risk. It does not remove it.

### The worked example

The example is a canvas for the Recurring Analyst segment against Saved Views, the candidate offer the design
brief later chooses. It is dated 2026-05-28, after the 2026-05 Reporting friction study and before the design
brief, so its body cites neither the design brief nor the PRD. Its profile draws on the persona's pains and barriers
and contradicts none of them, and its Fit section leaves at least one claim unconfirmed, with What to Test Next
naming the test.

### What the research could not settle

- **No source measures that the canvas improves outcomes.** The book's own fit stages say problem-solution fit
  exists mainly on paper, and Strategyzer says fit is a claim until customers confirm it. A filled canvas is a
  hypothesis, and the bundle makes no claim that it predicts a better outcome.
- **The software-team evidence rests on one named team.** DNV's article is the only first-hand software
  account, and it does not show a filled value map. A civic-tech team's half-canvas workshop is the second named
  account.
- **Most of the structure comes from one publisher.** The element definitions, the types and the ranking rules
  are the book's, and most of the review criteria come from Strategyzer's own posts.
- **The phase and the boundaries are argued, not sourced.** `discover` is ADR 0095's call. The book also
  describes managing value propositions that already sell, which a reader could weigh toward a standing
  instrument, and the research did not re-read that passage.
- **The copyright holder is named two ways.** The book's canvas figure names Business Model Foundry AG, and the
  current usage page and canvas page name Strategyzer AG. No page read explains the difference.
- **The name Value Proposition Designer is unresolved.** It appears in a post's URL slug and in one
  practitioner's entry and in no page body the research read, so the bundle does not use it.
- **Jobs as activity or as progress.** The position of the progress camp is known only from search summaries,
  and the bundle assigns no position on the canvas to any named figure in it.

### pairs_with and related_templates

`pairs_with` ships `[]`. [`tools/known-skills.txt`](../../tools/known-skills.txt) was checked on 2026-12-02.
The only canvas skill it carries is `foundation-lean-canvas`, which serves the Lean Canvas, a different
document, so no pairing is claimed. `related_templates` names `user-persona`, `product-strategy`,
`product-roadmap`, `business-model-canvas`, `user-research-report`, `design-brief`, `prd`, `lean-ux-canvas`,
`lean-canvas`, `problem-statement`, `experiment-design-doc` and `competitive-analysis`: the neighbours the
companion's section 8 relates this type to, plus the examples the worked example cites. `experiment-design-doc`
and `design-brief` or the PRD are the successors, which is this library's POSITION.

### Follow-up at landing

`business-model-canvas_meta.yaml` listed this bundle as `future:value-proposition-canvas`, as ADR 0095 and the
Business Model Canvas build planned. Landing this bundle dropped that prefix. The skill-description order table
gained this id at landing, beside the other canvases, and the catalog gained entry 215.

# business-model-canvas: research log

Research conducted 2026-12-01 through the build-bundle workflow. Six parallel Sonnet research agents covered
origins, structure, practice, debates, relationships and the gap question, and the maintainer's own copies of the
two Strategyzer books were read beside them. The research builds on the fresh read of both Strategyzer canvases on
2026-11-30, whose working files sit in the gitignored folder `_local/research/2026-11-30_canvas-fresh-read/`. It
builds on [ADR 0094](../../docs/internal/decisions/0094-business-model-canvas-joins-strategy-docs-as-a-ninth-member.md)
(the Business Model Canvas joins strategy-docs as a ninth member), on the family contract
(`docs/internal/contracts/strategy-docs.md`, 0.6.0) and on the approved spec, the section of
`docs/internal/tier2-specs.md` headed "strategy-docs (ninth member, by amendment): the Business Model Canvas". The
credit design that this bundle shares with `value-proposition-canvas` sits just above that section, under "Credit
and further reading: one design for both Strategyzer canvases". The maintainer ruled all eight of the spec's
choices, B1 to B8, as recommended on 2026-12-01. They fix the classification `utility`, second place in the chain
just before the Lean Canvas, one size, eleven sections (the nine blocks, then Assessment and Versions, the last two
labelled the library's POSITION), Apache-2.0 for the bundle's files, the shared credit block with a
`canvas_credit` frontmatter field, an example of Acme Analytics as it runs in FY26, and a build ahead of the Value
Proposition Canvas. This bundle is issue #389 (bundle: business-model-canvas), and it fills catalog entry 4.

The working files are numbered by return order, not by dimension: `dim1.md` holds structure, `dim2.md` the gap
question, `dim3.md` relationships, `dim4.md` debates, `dim5.md` origins and `dim6.md` practice.

**27 sources are recorded below: 25 web entries and two books.** By tier the web entries are 10 primary, 8
practitioner, 5 vendor and 2 reference. Strategyzer's own pages are [2], [3], [4], [19], [20], [21], [23] and
[25]; Ash Maurya's are [10] and [11]. The two books, [26] and [27], are primary and were read from the maintainer's
own copies; their text is never committed, and they carry no URL for that reason. **148 Quotable lines remain: 85
from the web entries, 56 from [26] and 7 from [27].** Quotable lines keep curly apostrophes and quotation marks as
the pages print them; copy them as they stand.

## What the checks caught, and what was not read

**Every web quotation passed a strict check against raw page text**, never against a retrieval tool's summary.
There were 86 checks across the 25 web entries, and all 86 passed strict. 59 of them also passed against a fresh
fetch of the page; the recheck records no fresh-fetch result for the other 27. One line, "Fill it once for one
business model, not for the whole company.", was reported by two dimensions, so the entries carry 85 Quotable
lines from 86 checks [3].

**Every book quotation passed a fold-and-match check on the PDF page its entry gives.** That is 56 quotations in
[26] and 7 in [27], each tested against the extracted text of the stated page, not against the whole book. One
apparent failure in [26] was a parsing artefact: an escaped quotation mark cut the governance line on p.265 short,
and the full phrase passed once the escape was repaired [26].

**Three URLs were owned by two dimensions each**, and each has one entry: Strategyzer's canvas page [3], the
LEANSpark comparison page [11] and SVPG's Lean Canvas post [12].

**Wikipedia is a lead, not a source.** Entries [5] and [6] are tertiary. Every date that rests on them alone is
labelled as such below, and none of those dates should reach the companion as settled fact.

**A quotation that matches does not prove the claim attached to it.** The check proves that the words are on the
page. It cannot prove that the page means what this log says it means. The clearest case here is SVPG [12]: its
lines speak of "a Canvas" in a post titled Lean Canvas vs. Opportunity Assessment, so reading them as a remark on
the Business Model Canvas is an interpretation, flagged where it is used.

**Some book facts were read but not logged as Quotable lines.** The structure dimension wrote its book quotations
in a shape the collecting script did not recognise. After this head was drafted, the main loop added the nine lead
questions to [26], with an elision where a printed page number splits the sentence (pp.33, 35 and 47), and the
canvas figure's four header labels and its licence sentence to [27] (PDF p.19). Each passed the same page check.
Finding 2 still paraphrases the questions, which is how the guidance comments must ask them. A few other book
details were confirmed by this log's writer with a search of the maintainer's extracted text on
2026-12-01. Each one is marked as read in the copy, not a Quotable line, where it appears, so a drafting agent knows
it may paraphrase the detail but not quote it.

**The blocked pages** are listed in the closing section. They include Maurya's original post on his old blog, the
University of Lausanne's catalogue record for the thesis, and the 2020 journal version of the critique by Felin
and others. No claim here rests on any of them.

**What could not be found.** No source read states a calendar interval for revising a canvas. No named software or
product team publishes its own canvas together with who filled it, from what evidence and how often it is
revisited. No post-mortem of a canvas used badly was found. No reply by Osterwalder or Strategyzer to the Lean
Canvas was found. No source read places the canvas against a business case as two document types, and no source
states the library's chain. No study was found that compares the outcomes of the two canvases, and no source
publishes a collection of filled or reviewed canvases with a judging rubric.

## Findings

### 1. Origins: a thesis, a co-created book and a publisher

**The nine blocks began as a doctoral ontology in 2004.** Alexander Osterwalder's thesis, The Business Model
Ontology: A Proposition in a Design Science Approach, was presented at the HEC school of the University of
Lausanne for the degree of "Docteur en Informatique de Gestion" [1]. It sorts a business model into four pillars,
"Influenced by the Balanced Scorecard approach" [1], and nine building blocks, saying "the nine elements are the
core of the ontology" [1]. Its nine "consist of value proposition, target customer, distribution channel,
relationship, value configuration, capability, partnership, cost structure and revenue model" [1]. The thesis does
not use the word canvas for its own model [1]. It was read from a 2012 Internet Archive copy of the university's
own file, because the live host did not connect and the catalogue record is behind a bot challenge. Confidence:
high.

**The canvas renamed most of the ontology's blocks.** The canvas the book prints names Customer Segments, Value
Proposition, Channels, Customer Relationships, Revenue Streams, Key Resources, Key Activities, Key Partners and
Cost Structure (p.50) [26]. So target customer became Customer Segments, distribution channel became Channels,
relationship became Customer Relationships and revenue model became Revenue Streams [1], [26]. That value
configuration and capability became Key Activities and Key Resources is the origins dimension's inference from the
two lists; no source states it. Confidence: high on the two lists, medium on the mapping.

**The dates between the thesis and the book rest only on Wikipedia.** The book's own history records that
Osterwalder "completes a Ph.D. dissertation on the topic of business model innovation" (p.280) [26]. Wikipedia
says the canvas was "based on his PhD work supervised by Yves Pigneur" [5], that the blocks were "initially
proposed in 2005 by Alexander Osterwalder" [5], and it refers to a time "Since the release of Osterwalder's work
around 2008" [5]. It also says "in 2010 he co-founded the consultancy firm Strategyzer" [6]. No primary page read
confirms 2005, 2008 or 2010. Confidence: low on all three dates. The companion may give them only as Wikipedia's.

**Business Model Generation was written in the open and co-created by a crowd, by its own account.** The book is
"Written by Alexander Osterwalder and Yves Pigneur" (p.5), "Published by John Wiley & Sons, Inc." (p.4), and its
copyright page says "All rights reserved." (p.4) [26]. Its cover says it was "co-created by an amazing crowd of
470 practitioners from 45 countries" (p.1) [26]. Strategyzer's book page repeats the claim as "co-created by 470
practioners from 45 countries", spelled that way on the page [4]. The back matter tells the story: at a workshop
someone asked "why is there no book accompanying the method?" (p.280), the authors chose to "launch the hub, an
online platform to share their writings" (p.280), and "The writing of the book becomes completely transparent."
(p.281) [26]. It adds that "The first print run of 5,000 books sold out in two months" (p.283) [26]. Strategyzer
says the book is "Available in 36 languages" and offers "Download a free 72-page preview" [4]. Every one of these
figures is the book's or the publisher's own claim, and no independent source checks them. Confidence: high that
the claims are made; none on whether they are accurate.

**Strategyzer publishes the canvas today.** Its official page says "The Business Model Canvas comes from the
best-selling book", offers the template "Free to download and to share with anyone on your team", and is signed
"Strategyzer AG" [3]. The phrase best-selling is Strategyzer's own description of its book; this log makes no
claim about sales. Confidence: high.

**The canvas carries an open licence, and the book does not.** Strategyzer's usage page says the "Business Model
Canvas was released under Creative Commons" [2], names no version, and contrasts it with the Value Proposition
Canvas, which it keeps under copyright [2]. It says the canvas "is open for building other approaches and
variations" [2], names the source to credit, "Business Model Canvas is Strategyzer.com" [2], and requires that
"The text and link Strategyzer.com should be clearly visible and legible under every canvas" [2]. Strategyzer's
canvas page states no licence name or version [3]. The book as a whole is "All rights reserved." (p.4) [26].
Confidence: high.

The licence version rests on a repository record and the maintainer's book, not on a logged line. ADR 0094 records
that the canvas figure in *Value Proposition Design* carries "Creative Commons Attribution-Share Alike 3.0" (PDF
p.19). This log's writer searched the extracted text on 2026-12-01 and found, on that page, the full licence
sentence naming the 3.0 Unported licence, beside a designer credit to Business Model Foundry AG as the makers of
Business Model Generation and Strategyzer (read in the copy, not a Quotable line). The extracted text of *Business
Model Generation* carries no Creative Commons wording at all. The companion should state the version as ADR 0094
does and say where it is printed.

### 2. Structure: nine blocks, a blank canvas and its fields

**The book builds the canvas from nine blocks and offers it for existing and new models alike.** It describes a
business model through "nine basic building blocks" (p.21), calls the canvas "a tool for describing, analyzing,
and designing business models" (p.14), and says it lets a team "paint pictures of new or existing business models"
(p.48) [26]. It prints a blank template headed "The Business Model Canvas" (p.50) [26]. On p.21 it offers the
concept as a shared language, without which, it says, it is hard to "systematically challenge assumptions about
one's business model" [26]. Strategyzer describes the layout in two sentences: "The right side is the market." and "The left side is
what it takes to serve that market, with value propositions sitting between them." [3]. The book labels the left
half of a small canvas with the word efficiency on p.55 (read in the copy, not a Quotable line) [26]. Confidence:
high.

**The nine blocks, in the book's order, with each lead question in this log's own words.** Each question's exact
wording is a Quotable line of [26]; it is paraphrased here because the guidance comments must ask in the
library's own words. Pages are PDF
pages, confirmed by a search of the extracted text on 2026-12-01. The guidance comments must ask each question in
the library's own words, never in the book's.

- **1. Customer Segments (pp.26-27).** The groups of people or organizations the business sets out to reach and
  serve, chosen deliberately. The book asks for whom the business creates value, and which customers matter most
  (p.27). It names five kinds: mass market, niche market, segmented, diversified and multi-sided platforms (p.27)
  [26].
- **2. Value Propositions (pp.28-31).** The bundle of products and services that creates value for one segment,
  and the reason a customer picks this business over another. The book asks what value is delivered to the
  customer, which problems it solves, which needs it meets, and which bundle each segment is offered (p.29). Its
  list of value elements, which it calls non-exhaustive, runs newness, performance, customization, getting the job
  done, design, brand or status, price, cost reduction, risk reduction, accessibility, and convenience or usability
  (pp.29-31) [26].
- **3. Channels (pp.32-33).** How the business communicates with segments and delivers the value proposition to
  them. The book asks through which channels each segment wants to be reached, how it is reached now, how the
  channels fit together, which work best and which cost least (p.33). It names five channel phases: awareness,
  evaluation, purchase, delivery and after sales (p.33). It sorts channels as direct or indirect and as owned or
  partner (p.33) [26].
- **4. Customer Relationships (pp.34-35).** The kind of relationship the business keeps with each segment, from
  personal to automated. The book asks what relationship each segment expects the business to set up and keep,
  which exist already, what they cost and how they fit the rest of the model (p.35). It names three motives,
  acquisition, retention and boosting sales (p.34), and six kinds: personal assistance, dedicated personal
  assistance, self-service, automated services, communities and co-creation (p.35) [26].
- **5. Revenue Streams (pp.36-39).** The cash each segment generates. The book asks for what value customers are
  really willing to pay, what and how they pay now, how they would rather pay, and how much each stream
  contributes (p.37). It separates one-time transaction revenue from recurring revenue (p.36). Its ways to earn
  are asset sale, usage fee, subscription fees, lending, renting or leasing, licensing (p.37), brokerage fees and
  advertising (p.38). Its pricing falls into fixed and dynamic mechanisms (pp.38-39) [26].
- **6. Key Resources (pp.40-41).** The most important assets the model needs. The book asks which key resources
  the value propositions need, and then the same of channels, relationships and revenue streams (p.41). It names
  four kinds, physical, intellectual, human and financial, which may be owned, leased or obtained from partners
  (pp.40-41) [26].
- **7. Key Activities (pp.42-43).** The most important things the business must do for the model to work. The
  book asks which key activities the value propositions need, and again the channels, relationships and revenue
  streams (p.43). It names three kinds: production, problem solving and platform or network (p.43) [26].
- **8. Key Partners (pp.44-45).** The network of suppliers and partners that makes the model work. The book asks
  who the key partners are, which key resources come from them and which key activities they perform (p.45). It
  names four kinds of partnership, strategic alliances between non-competitors, coopetition, joint ventures and
  buyer-supplier relationships (p.44), and three motives: optimization and economy of scale, reduction of risk and
  uncertainty, and acquisition of particular resources and activities (p.45) [26].
- **9. Cost Structure (pp.46-47).** Every cost of operating the model. The book asks which costs are most
  important to the model and which key resources and activities cost most (p.47). It contrasts cost-driven and
  value-driven models, and names four characteristics: fixed costs, variable costs, economies of scale and
  economies of scope (pp.46-47) [26].

Confidence: high on the blocks, their sub-types and their pages.

**Two block names differ between the chapters and the blank canvas.** The chapter calls the eighth block Key
Partnerships and the second Value Propositions, while the canvas on p.50 prints Key Partners and Value Proposition
[26]. The spec's section names are Key Partners and Value Propositions. The template should use the spec's names
and the companion should mention the variation once.

**The book numbers the blocks but prescribes no fill order.** The structure dimension found no sentence in the
block chapters that requires an order; the numbering runs from Customer Segments round to Cost Structure. The
book's storytelling technique says that any starting point is possible if it supports the story (p.165, read in
the copy, not a Quotable line) [26]. The spec's section order follows the book's numbering, and the companion
should present it as the book's presentation order, not as a rule. Confidence: medium, since the dimension read
pp.14-55 and the storytelling page, not the whole book, for an order.

**No header field was found on the book's blank canvas, and Strategyzer asks for a date and a version.** The
extracted text of the blank canvas on p.50 holds only its title and the nine block names [26]. The page is a
graphic, so the extract cannot show whether the printed canvas carries header fields; nobody has checked it by eye. Strategyzer's page says "Date
and version the canvas, then redraw it as evidence comes in." and "Fill it once for one business model, not for
the whole company." [3]. It also says "Treat it as a claim, not a plan" and "A filled-in canvas isn't a decision"
[3]. So one canvas holds one business model, carries a date and a version, and is read as a claim. Confidence:
high.

ADR 0094 records that the licensed canvas figure carries four header fields (designed for, designed by, date
and version) and no guiding questions. This log's writer found those four labels on the canvas figure at PDF
p.19 of the maintainer's copy of *Value Proposition Design*, now Quotable lines of [27]. This log
recommends, as its own call, that they become the template's frontmatter fields for the canvas: which business it
is designed for, who designed it, its date and its version.

### 3. Practice: who fills it, from what, and how often

**Named use by technology teams is thin.** Globant, a technology services company, reports that "we used a
business model canvas to build a set of tech consulting products" and that "we used the business model canvas to
see how it would be consumed by IT project teams, CTOs, product owners, and business units" [7]. It also uses the
canvas facing outward: "Using the canvas, we can create a compelling value proposition and proposal for clients"
[7]. The report says nothing about who filled the canvas, from what evidence or how often it was revised [7]. Wales's digital service guidance lists the canvas as a
service-design tool: "A business model canvas is a tool to help you to plan and understand in advance the business
model and constraints of the service you are designing", which "helps you to understand what activities are needed
to build and deliver a service and identify potential trade-offs" [9]. That is guidance, not a report of a team's
use. Teresa Torres writes that "The canvas serves multiple purposes for product teams." and that "Product people
can also use it to understand their current company" [22]. Confidence: high on what each says; medium that
published team-level practice is genuinely sparse.

**One small study looked at software startups.** Kemell and others report that "we interviewed 5 startup teams and
in total 8 respondents" [8], at a university startup laboratory. They found that the canvas "places little
emphasis on the team" and proposed that "the team could even be a category of its own in BMC" [8]. They also state
that "research to empirically analyze BMC's effectiveness or suitability in software startup contexts is scarce"
[8]. Their remark that "BMC was the most widely used" lean-startup approach comes second-hand from a study they
cite [8]. Their line that "The ways of working in the startups were considered an iterative process" is about the
teams' way of working, not about revising a canvas [8]. Confidence: medium; the sample is small and the authors
name the case-study method as their main limit.

**The book's process is fuller than any practice found.** The book runs five phases, Mobilize, Understand, Design,
Implement and Manage, and says "the Understanding and Design phases tend to proceed in parallel" (p.254) [26]. It
advises teams to "establish the Business Model Canvas as the shared language of the design effort" (p.256) [26].
In the Understand phase it warns that deep knowledge of the customer is "often neglected, particularly in
technology-focused projects" (p.258) [26]. That sentence bears directly on software teams. It names dangers for
its phases, among them "Overestimating value of initial idea(s)" (p.256), "Over-researching: disconnect
between research and objectives" (p.258) and "Becoming a victim of your own success, failing to adapt" (p.264)
[26]. For ownership it suggests "At least one person on the organizational strategy team" with responsibility for
business models (p.264), and for a larger firm it says "Consider establishing a 'business model governance'
authority" (p.265) [26]. These are the book's recommendations, written for established companies, not observed
software-team practice. Confidence: high on what the book says.

**The book asks for regular review and names no interval.** It says "regularly assessing a business model is an
important management activity" (p.218), "Consider organizing regular workshops with cross-functional teams to
evaluate your business model" (p.264), and "Take a fresh look at your model regularly" (p.265) [26]. Strategyzer
ties revision to evidence instead: "Date and version the canvas, then redraw it as evidence comes in." [3]. Isaac
Jeffries lists a one-and-done canvas among the common mistakes, and advises comparing options side by side:
"Compare them on canvases" [24]. The practice dimension saw a quarterly review suggested in consultancy search
results that it did not read; that interval is unsourced and must not appear. Confidence: high that no source read
gives an interval.

**Two lines the practice dimension reported as the book's advice are readers' comments.** On p.266 the book prints short comments from
readers, each under the reader's own name (read in the copy, not a Quotable line). "Visualizing your current
business model can demonstrate the logical gaps" and "Do not get too attached to the first idea or implementation"
are two of them [26]. The companion may use them only as readers' remarks printed in the book, never as
Osterwalder's or Pigneur's.

### 4. Debates

**The Lean Canvas against the original.** Ash Maurya says he first found the canvas "too simple" and adapted it by
"capturing that which was most uncertain" [10]. He swapped four blocks: he added Problem, Solution, Key Metrics and
Unfair Advantage, and removed Key Activities, Key Resources, Customer Relationships and Key Partners [10]. Of
partners he wrote, "When you are an unknown startup with an untested product, pursuing key partnerships from day
one can be a form of waste." [10]. He says "Lean Canvas was designed for entrepreneurs, not consultants, customers,
advisors, or investors." [10], and "I have used Lean Canvas successfully from ideation to Product/Market Fit" [10].
His republished account is a 2024 listing; the original post on his old blog was blocked by a certificate error,
so its date and wording are unchecked. Three camps are visible. Maurya's camp holds that the original is too
general for uncertainty. Steve Blank keeps the original as the frame for startup hypotheses: "Use the Business
Model Canvas to frame hypotheses" [14], and commenters on that post steer users of variants back to the original
[14]. A third camp treats the split as settled convention: a textbook says "It is generally accepted that the lean
canvas model is a better fit for startups" [18], without citing a study, and Maurya's company's comparison table
assigns the original to "Established businesses or corporate innovation" [11]. That table is the company page's
framing, not Maurya's own prose, and it sits uneasily with his claim to use the Lean Canvas past product-market
fit. The same page says "This is not a contest" [11]. No reply by Osterwalder or Strategyzer was found.

**A running business, or a new one.** Strategyzer says the canvas works for "describing a business you run or
designing one you don't yet" [3], and the book says it can "paint pictures of new or existing business models"
(p.48) [26]. Maurya's company page says "The Business Model Canvas is the better tool for mapping and
communicating established business models." and "If you are pre-product-market fit, start with Lean Canvas." [11].
Marty Cagan says "A Canvas is especially helpful when you are starting a new business, or creating an entirely new
product line." and "In the case of an existing product, the majority of a Canvas is irrelevant." [12]. For an
existing product he advises "Once you have an existing product that you are investing in, consider using an
Opportunity Assessment" [12], and he warns that "many startup teams still spend too much time on the Canvas" [12].
His post is titled Lean Canvas vs. Opportunity Assessment, so his "Canvas" may mean the Lean Canvas alone. ADR
0094 reads the post as naming the two canvases as one tool, from a line that is not Quotable in [12]. So the
canvas's originator covers both stages, Maurya's company page assigns the Business Model Canvas to established
models, and Cagan's post points the other way. The library's scoping to a running business follows
Maurya's company line, and ADR 0094 labels it the library's POSITION. No study tests any of the three positions.

**Static, or kept moving.** Boris Fritscher and Yves Pigneur, Pigneur being the book's co-author, write that use
of the canvas is "limited to static analysis of one business model at a given time" [15], and they propose
versions and storylines to make it dynamic [15]. Blank calls the canvas alone "a tool for brainstorming hypotheses
without a formal way of testing them", and says that with Customer Development it becomes "much more than a static
planning tool" [13]. Strategyzer's own answer is to date, version and redraw the canvas as evidence arrives [3].

**Competition and context.** Bastian Coes's master's thesis names "the exclusion of external forces to a business
model, such as competition" as a limitation, along with a lean toward profit-seeking organisations and uneven
detail across blocks [16]. It is a student thesis and weaker evidence than a peer-reviewed paper. The book handles
context outside the canvas, in a separate map: "Business models are designed and executed in specific
environments" (p.206), with "competitive analysis" as one area of that map (p.207) [26]. The Lean Canvas handles
it inside, through existing alternatives: "Your true competition is NOT who you think they are, but who your
customers think they are." [10]. Whether the environment map answers Coes is a judgment the sources do not settle.

**Mapping, or theory first.** Teppo Felin and three co-authors argue that a startup's hypotheses should come from a
theory of its own, with the canvas's blocks as downstream questions, "rather than an exercise in mapping business
models across categories" [17]. They cite Blank and Eckhardt (2023) as arguing the opposite, that the canvas helps
build a complete, falsifiable theory of a business [17]. That 2023 paper was not read, and the authors' 2020
critique was blocked by a rate limit.

**How much detail.** Benson Garner, writing for Strategyzer, says the level of detail should match the canvas's
objective [23]. Jeffries counts too much information among the mistakes [24]. The two can coexist if the purpose
is stated, but neither source reconciles them.

**How much evidence.** Strategyzer's webinar write-up scores each block on a scale from 0 to 5 by the kind of
evidence behind it, and insists "evidence strength is a category, not a quantity" [25]. The book's prototype ladder
sets a lighter bar for an elaborated canvas: it asks for basic fact-checking at that stage (p.171, read in the
copy, not a Quotable line) [26]. The scale is the publisher's own method, presented in a webinar write-up, not a
neutral standard [25].

**No source offers evidence that either canvas performs better.** The one study of software startups says research
on the canvas's effectiveness there is scarce [8].

### 5. Relationships

**The Lean Canvas: the originator's swap and a stage line.** Maurya's swap of four blocks and his reasons are in
Finding 4 [10]. His company's page draws the line at product-market fit [11]. That a Lean Canvas should be drawn
against the running Business Model Canvas of the business it would join is the library's POSITION, stated in ADR
0094 and the contract; no source says it. Maurya's company says "This is not a contest" [11], which treats the two
canvases as alternatives by stage rather than as a pair. Confidence: high that the stage line is Maurya's company's;
the pairing is the library's.

**The Value Proposition Canvas: a plug-in, by the publisher's own account.** Osterwalder writes "The Value
Proposition Canvas is like a plug-in tool to the" Business Model Canvas, which "zooms in on two of those building
blocks, the Value Proposition and the Customer Segment" [21]. He adds "The tools work best in combination. One
does not replace the other." [21]. Strategyzer's page for it says "Describe one customer segment: the jobs they
are trying to get done, the pains they hit along the way, and the gains they are after." and describes the toolkit
as "interconnected tools and methods" [20]. The Value Proposition Canvas stays under copyright, unlike this one
[2], and its licence clause reads "as long as you are not a software company" [21]. That clause belongs to the
`value-proposition-canvas` bundle, but any cross-reference wording here should not imply the two canvases share a
licence. Confidence: high.

**The business case: a later rung on the book's prototype ladder.** The book advises thinking through several
business model possibilities "before developing a business case for a specific model" (p.170) [26]. Its business
case stage would "turn the detailed canvas into a spreadsheet to estimate your model's earning potential" (p.171)
[26]. On that page the ladder runs napkin sketch, elaborated canvas, business case and field test (read in the
copy, not a Quotable line) [26]. So the book treats the business case as a financial elaboration of one chosen
canvas. No source read places the two as separate document types; that line in the spec is the library's.
Confidence: medium.

**The business plan: the nearest sourced neighbour.** The book's storytelling technique comes "before getting into
the full business plan" (p.179) [26]. The book defers "the relationship between business models and business
plans" as a topic for the future (p.269) [26]. Its sample business plan puts "Vision, Mission, and Values" inside
its business-model section (p.275) [26]. A reader's comment on p.266 calls a business model the company's "SHORT
STORY" [26]; it is a reader's line, not the authors'. Cagan writes "I much prefer the Canvas to old style business
plans" [12].

**The product strategy: narrower than strategy, and driven by it.** Osterwalder defines a business model as "a
simplified description of how a company does business and makes money without having to go into the complex
details of all its strategy" [19], and calls the canvas "a particularly helpful unit of strategic analysis tailored
to today's competitive business environment" [19]. The book's strategy section is about "re-interpreting strategy
through the lens of the Business Model Canvas" (p.205), and it says the canvas "complements Blue Ocean by
providing a visual" (p.232) [26]. It also prints "Strategy drives the business model." (p.276) [26]. On that page
the book draws the business model at the centre of five organizational areas, strategy among them, in a passage
built on another author's organizational model (read in the copy, not a Quotable line). So the line reads as one
of five alignment claims, not plainly as an order, and the companion should not present it as Osterwalder's coinage
on sequence. Strategyzer's Value Proposition Canvas page says "A canvas alone isn't a strategy" [20]. No source
says a product strategy should cite or match a canvas; the contract's drift claim stays the library's POSITION.

**The product vision: no source.** No source read relates the canvas to a product vision as separate documents.
The book's sample business plan treats vision as part of the business-model section (p.275) [26], which is
evidence against treating them as two steps but says nothing about the library's order.

**The competitive analysis: an input around the canvas.** The book places competitors in the environment map
around the canvas, under "competitive analysis" (p.207) [26]. Maurya's company lists "You are analyzing
competitors' business models" as a reason to use the Business Model Canvas [11]. So a canvas can describe a
rival's model, while the comparison is a separate piece of work. Neither source says one document feeds the other.

**The chain position is the library's, and one source pulls against it.** No source states the order vision,
Business Model Canvas, Lean Canvas, strategy. In its Understand phase, the book says an established company starts
from its existing models, by "mapping and assessing your current business model" (p.259) [26]. ADR 0094 reads the
book's habit of mapping the existing model before designing new ones as an argument for placing the canvas before
the vision. The
p.276 line on strategy and the business model pulls toward placing it after the strategy [26]. ADR 0094 and the
contract both label the position the library's POSITION and name the alternative.

### 6. The gap question: candidates, routed under decision procedure 12

The gap dimension did not read this bundle's spec or files, so its candidates were drawn from sources alone. Each
candidate below is routed as decision procedure 12 requires. None adds a section by itself. Two are absorbed by
the sections the spec already labels the library's POSITION, and most of the rest become guide rubric rows.

1. **Facts marked apart from assumptions.** Garner's checklist for Strategyzer asks whether a canvas separates
   known facts from unknown assumptions [23], and the book wants a team to "systematically challenge assumptions
   about one's business model" (p.21) [26]. **Routing: a quality property, so a guide rubric row**: each block
   shows which entries are known and which are assumed. Confidence: medium.
2. **Evidence beside each block, graded by kind.** Strategyzer's webinar write-up says "Score every block, write
   the evidence next to it", asks "what evidence do you have that supports this?", and warns "A 5 on one dimension
   is not a 5 on the project." [25]. **Routing: absorbed by section 10, Assessment**, whose strengths and
   weaknesses should each name their evidence, **plus a rubric row**. The nine blocks get no evidence column; that
   is this log's routing call, because the scale is one publisher's method [25]. Confidence: medium.
3. **The model as it runs, apart from the model as intended.** Garner asks whether a canvas separates the current
   state from the future one [23]. Jeffries puts it as "History is precise, future plans are guesses." [24]. In
   its Understand phase the book has an established company begin by "mapping and assessing your current business
   model" (p.259) [26]. **Routing: a
   rubric row** that the nine blocks describe the model as it runs, with intended changes sent to section 10's
   next change or to a Lean Canvas. This fits the bundle's scope to a running business. Confidence: medium-high.
4. **Connections between the blocks.** Jeffries says "the aim is to understand the connections and relationships
   between the boxes" [24]. The book's elaborated canvas asks a team to "Understand the relationships between
   Building Blocks" (p.171) [26]. Garner says no block should be left unconnected to another [23]. **Routing: a
   rubric row**: every revenue stream traces to a segment and a value proposition, and every key partner supplies
   a resource or an activity. Three sources agree, so this has the widest support. Confidence: high.
5. **Precision and numbers.** Garner says that writing products "in revenue streams is unclear" [23], and Jeffries
   lists "Not putting in numbers" as a mistake [24]. **Routing: a rubric row**, with the level of detail left to
   the canvas's stated purpose, since the two sources disagree on how much (Finding 4). Confidence: medium.
6. **One model per canvas, dated and versioned.** Strategyzer says "Fill it once for one business model, not for
   the whole company." and "Date and version the canvas, then redraw it as evidence comes in." [3]. Jeffries says
   "Compare them on canvases" [24], and Fritscher and Pigneur propose versions [15]. **Routing: the one-model rule
   becomes guidance and a rubric row; dating and versioning are absorbed by section 11, Versions.** This corrects
   two of the gap dimension's null results: it reported that no source asks for a date or a version and that none
   speaks to one canvas per model, and Strategyzer's page does both [3]. What no source asks for is a statement of
   what changed and why, so the Versions table's change columns stay the library's POSITION. Confidence: high on
   the date and version, POSITION on the change columns.
7. **An assessment of each block.** The book says "Business model assessment, therefore, alternates between
   individual elements and overall integrity" (p.218), and offers a way to "assess the strengths and weaknesses of
   each of your business model" building blocks (p.222) [26]. It warns that plain SWOT "can lead to vague
   discussions" and has caused "SWOT-fatigue" (p.222), and it calls the result "a snapshot of where you are now"
   (p.230) [26]. **Routing: absorbed by section 10, Assessment.** The section stays the library's POSITION under
   clause E2, because the book publishes an assessment method, not a canvas that carries an assessment section.
   Confidence: high on the practice, POSITION on the section.
8. **The team.** Kemell and others found the canvas "places little emphasis on the team" [8]. **Routing: a
   guidance line in Key Resources** asking whether the team is named there, not a tenth block. Confidence: medium;
   one small study.
9. **Competition and context.** Coes names the exclusion of competition [16]. **Routing: a boundary note** sending
   the comparison to `competitive-analysis`, which the spec's boundary table already makes. Confidence: medium.
10. **Null results.** No source read publishes a collection of filled or reviewed canvases with a judging rubric.
    No source read asks for a what-changed statement. No authoritative source was read on one canvas per segment,
    or one per side of a multi-sided platform; the book lists multi-sided platforms as one kind of segment (p.27)
    [26], and the one page said to advise a canvas per side was a third-party summary that was not read. Nothing
    was found that the bundle should add as a section of its own.

## Claims flagged contested or time-bound

- **The dates between thesis and book** rest on Wikipedia alone: 2005 for the blocks and about 2008 for the
  release [5], and 2010 for Strategyzer's founding [6]. The thesis is dated 2004 [1].
- **The licence version.** Strategyzer's usage page names Creative Commons without a version [2]. The version, 3.0
  Unported, is printed on the canvas figure in *Value Proposition Design* (PDF p.19); [27] carries that sentence as
  a Quotable line.
- **Lean Canvas or original.** Maurya's camp [10], Blank's camp [14] and the settled-convention camp [11], [18]
  are all named in Finding 4. No source tests which works better.
- **Running business or new.** Strategyzer and the book say both [3], [26]; Maurya's company says established
  models [11]; Cagan's post says new businesses and product lines, and may be about the Lean Canvas alone [12].
- **Static or dynamic.** Fritscher and Pigneur say use is static [15]; Blank says the canvas becomes more than a
  static tool with Customer Development [13]; Strategyzer says redraw as evidence arrives [3].
- **Competition and context.** Coes says the canvas excludes them [16]; the book maps them around it (p.206-207)
  [26]; the Lean Canvas puts them inside, as existing alternatives [10].
- **Mapping or theory.** Felin and others say hypotheses come from a theory first [17]; Blank and Eckhardt,
  unread, are cited as saying the canvas builds that theory [17].
- **Revision rhythm.** The book says regularly, with no interval [26]; Strategyzer says on evidence [3]. ADR 0094
  chose `utility` on the book's reading.
- **Detail and evidence.** Garner and Jeffries disagree on detail [23], [24]; Strategyzer's 0-to-5 scale [25] sets
  a heavier bar than the book's prototype ladder [26].
- **Block names.** Key Partnerships in the chapter and Key Partners on the canvas; Value Propositions in the
  chapter and Value Proposition on the canvas [26].
- **The sites are time-bound.** Maurya's comparison material sits on leanspark.leanstack.com today [10], [11];
  his original post's host returned a certificate error.

## Honest framing

This bundle states, on one page in Osterwalder's nine blocks, how a business that already runs creates, delivers
and captures value. It is honest about six things.

- **No source shows the canvas improves outcomes.** The one study of software startups says research on its
  effectiveness there is scarce [8], and no study comparing the two canvases was found. The library's own efficacy
  limits, in `AGENTS.md`, apply to this bundle as to every other.
- **The popularity figures are the book's and the publisher's own.** The cover's "co-created by an amazing crowd of
  470 practitioners from 45 countries" (p.1) and the claim that the first print run sold out (p.283) are quoted and
  attributed to the book [26]; the languages count and the best-selling label are Strategyzer's [3], [4]. None is
  restated as the library's own claim.
- **Three of the bundle's calls are argued, not sourced.** The scoping to a running business follows Maurya's
  company [11] against Strategyzer's own both-ways reading [3]. The `utility` class rests on the book's call for
  regular assessment (p.218) [26]. The chain position has no source at all, and one book line pulls against it
  (p.276) [26].
- **Sections 10 and 11 are the library's POSITION.** The practices behind them are the book's assessment chapter
  [26] and Strategyzer's date-and-version advice [3]; the sections are not.
- **Dates that rest on Wikipedia are labelled.** The 2005, 2008 and 2010 dates are Wikipedia's [5], [6].
- **The book is copyrighted and the canvas is openly licensed, and they are different things.** The book is "All
  rights reserved." (p.4) [26]; the canvas "was released under Creative Commons" [2]. The bundle names the blocks,
  quotes the book briefly with attribution, writes every guidance comment in its own words and reproduces no
  layout.

## Notes for the companion

**Facts the companion must carry.**

- The nine blocks began as the nine elements of Osterwalder's 2004 thesis ontology [1], renamed on the canvas the
  book prints (p.50) [26]. The thesis does not call its model a canvas [1].
- *Business Model Generation* is by Osterwalder and Pigneur (p.5), published by Wiley (p.4), and by its own account
  "co-created by an amazing crowd of 470 practitioners from 45 countries" (p.1) [26]. It was written in the open
  through an online platform (pp.280-281) [26].
- Strategyzer publishes the canvas today, free to download [3]. The canvas is under Creative Commons [2]; the book
  is "All rights reserved." (p.4) [26].
- Each block's question and sub-types, as in Finding 2, with PDF pages, in the library's own words [26].
- One canvas holds one business model, dated and versioned, and redrawn as evidence arrives [3]. It is a claim, not
  a plan, and not a decision [3].
- The book asks for regular assessment and names no interval (pp.218, 264-265) [26].

**Hazards.**

- **The book is "All rights reserved." (p.4) [26].** Every guidance comment in the template and the guide must be
  in the library's own words. Never adapt the book's lead questions, sub-type glosses or examples into a comment.
  Quote the book only in short phrases, attributed to it with a PDF page, and only phrases that are Quotable lines
  in [26].
- **The lead questions are Quotable, but not template text.** The companion may quote one, short and attributed
  with its page [26]. A guidance comment must never quote or adapt them: ask in the library's own words, as
  Finding 2 does.
- **Misattribution is this family's named hazard.** The p.266 lines are readers' comments, not the authors' [26].
  The p.276 line on strategy sits in a passage built on another author's model [26]. The comparison table on [11]
  is the company page's framing, not Maurya's prose. SVPG's "Canvas" sits under a Lean Canvas title [12]. The 470
  practitioners and the sold-out print run are the book's own claims [26], and best-selling is Strategyzer's word
  [3].
- **The Lean Canvas boundary.** This canvas maps a business that already runs; a new line under test belongs in
  `lean-canvas`. Name the overlap honestly: Strategyzer says the canvas works both ways [3], and the line drawn
  here follows Maurya's company [11]. Four blocks differ, and Maurya's reasons for removing them are his [10].
- **No invented cadence.** The book says regularly and gives no interval [26]. A quarterly review appeared only in
  unread consultancy search results and must not appear. The guide may say to review the canvas regularly and
  whenever evidence changes a block, citing the book and Strategyzer [26], [3].
- **The header fields come from the canvas figure, not the book's chapter.** They are recorded in ADR 0094 and
  printed on the figure in *Value Proposition Design*; the book's blank canvas in its extracted text carries none
  [26].
- **The licence version is not on Strategyzer's pages** [2], [3]. State it as ADR 0094 does.
- **Example reuse.** Grep the template for `Acme`, `Recurring Analyst`, `enterprise data-platform`, `services
  team`, `OEM` and `embedded` before review.

**The section design.** The spec fixes eleven sections, in this order: Customer Segments, Value Propositions,
Channels, Customer Relationships, Revenue Streams, Key Resources, Key Activities, Key Partners, Cost Structure,
Assessment and Versions. The first nine follow the book's numbering (pp.27-47) [26]. Section 10, Assessment,
records strengths, weaknesses and the next change, drawn from the book's assessment chapter (p.218 onward) [26];
the section itself is the library's POSITION. Section 11, Versions, holds a dated row per revision; it is the
library's POSITION from the `utility` class, with the date and version supported by Strategyzer [3] and the change
columns the library's own. The bundle ships one size, `lean`, because Strategyzer publishes one canvas on one page
and no source read splits it [3]. It is `classification: utility`, argued from the book's call for regular
assessment (p.218) [26], with `foundation` as the considered alternative. It sits second in the `strategy-docs`
chain, just before the Lean Canvas; that is the library's POSITION, and the alternative is before the vision. What
stays out: a single segment's jobs, pains and gains go to `value-proposition-canvas` [20], a financial model goes
to `business-case`, and a new line's untested model goes to `lean-canvas` [11].

**The licence.** The bundle's files are Apache-2.0, as the maintainer ruled on 2026-12-01 (spec choice B3), like
every other bundle. The credit block names the canvas's own licence, CC BY-SA 3.0, and its authors, Osterwalder
with Pigneur. Strategyzer's usage page requires that "The text and link Strategyzer.com should be clearly visible
and legible under every canvas" [2], and it names the source to credit as "Business Model Canvas is Strategyzer.com"
[2]. The bundle reproduces no canvas figure and no layout, so the requirement bites on a filled document rather
than on the bundle. The spec's design honours it in three places: the credit block in the guide and the companion
opens with a link to strategyzer.com, and the `canvas_credit` frontmatter field survives the strip, so every filled
canvas carries the credit. The `canvas_credit` value should therefore contain the text Strategyzer.com with its
link. Whether frontmatter at the top of a filled document satisfies "under every canvas" is a reading the
maintainer has not ruled on; flag it rather than resolve it.

**The credit block.** The spec's shared design, "Credit and further reading: one design for both Strategyzer
canvases", applies here in full. The maintainer asked on 2026-12-01 for "proper, overt and exciting disclosure" of
the two books and their concepts, with links to the publisher's site and to the books on Amazon, with images. The
website renders the guide and only links the companion, so the guide carries the full block. Which file carries
what:

| File | What it carries |
|---|---|
| Guide | The **Credit, and where to go deeper** block, between the title and "When to use". This is the block the website shows |
| Companion | The same block, between the opening line and section 1. Section 2 (Origins and evolution) tells the canvas's story at full length |
| Template | The credit inside the opening comment block, as `lean-canvas` credits Maurya, plus a `canvas_credit` frontmatter field that survives the strip. The body stays headings, placeholders and tables |
| Example | The same `canvas_credit` field, filled |
| Research log | The two books as maintainer-supplied sources, cited by PDF page |

The two books, exactly as the spec gives them, verified there on 2026-12-01:

| Book | ISBN-13 | Amazon | Cover image (Open Library cover id) |
|---|---|---|---|
| Alexander Osterwalder and Yves Pigneur, *Business Model Generation: A Handbook for Visionaries, Game Changers, and Challengers* (Wiley, 2010) | 9780470876411 | <https://www.amazon.com/dp/0470876417> | <https://covers.openlibrary.org/b/id/15105941-M.jpg> |
| Alexander Osterwalder, Yves Pigneur, Gregory Bernarda and Alan Smith, *Value Proposition Design: How to Create Products and Services Customers Want* (Wiley, 2014) | 9781118968055 | <https://www.amazon.com/dp/1118968050> | <https://covers.openlibrary.org/b/id/10196731-M.jpg> |

The block uses Markdown image syntax inside each Amazon link, and no raw HTML tags, because a raw `<img>` tag
would break the MDX page the site generates. It uses the cover-id URLs, because the spec records that Open Library
rate-limits access by other keys, and it hot-links them rather than committing them, because a cover is the
publisher's art. It carries a courtesy link to Open Library. The spec's sample block links one Open Library page,
the first book's ISBN page, while its prose speaks of linking each book's page; the build should carry the sample
as given and raise the difference with the maintainer. The shape, from the spec:

```markdown
> **Credit, and where to go deeper.** The Business Model Canvas was created by Alexander Osterwalder with
> Yves Pigneur, and Strategyzer publishes it at
> [strategyzer.com](https://www.strategyzer.com/library/the-business-model-canvas). ... (the build writes the rest)
>
> [![Cover of Business Model Generation](https://covers.openlibrary.org/b/id/15105941-M.jpg)](https://www.amazon.com/dp/0470876417)
> [![Cover of Value Proposition Design](https://covers.openlibrary.org/b/id/10196731-M.jpg)](https://www.amazon.com/dp/1118968050)
>
> Cover images from [Open Library](https://openlibrary.org/isbn/9780470876411). This library is not affiliated
> with or endorsed by Strategyzer AG, and these are not affiliate links.
```

The spec defines "exciting" as enthusiastic and true. The block says plainly why a reader should get each book:
what it teaches that a template cannot. Every claim in it is a logged, attributed quotation. It makes no claim
about sales, influence or rankings that no logged source supports, and it does not say the canvas or the books are
proven to work. What the disclosure must not do: use Strategyzer's logo or the canvas's graphic layout, imply that
Strategyzer reviewed or approved the bundle, or carry affiliate tags. The build must check that the generated
pages render both covers and both links, that the guide shape checks still pass with the block in place, and that
`validate-fill.py` accepts a filled document carrying `canvas_credit`.

For *Business Model Generation*, the logged material for the block is rich. The book's cover line is quotable,
"co-created by an amazing crowd of 470 practitioners from 45 countries" (p.1), attributed to the book [26]. What it
teaches that a template cannot includes each block's kinds and options (pp.26-47), a prototype ladder from sketch
to business case (pp.170-171), a map of the environment around a model, with "competitive analysis" among its
areas (p.207), a way to "assess the strengths and weaknesses of each of your business model" blocks (p.222), and a
five-phase process that ends in managing the model over time (pp.254-265) [26].

For *Value Proposition Design*, this log carries no quotation about what the book teaches: [27] holds only its
copyright and imprint lines. The block's claims about the second book must therefore come from Strategyzer's pages
and be attributed to them: the Value Proposition Canvas "zooms in on two of those building blocks, the Value
Proposition and the Customer Segment" [21], and it asks a team to "Describe one customer segment: the jobs they are
trying to get done, the pains they hit along the way, and the gains they are after." [20]. The
`value-proposition-canvas` research log, built later, may carry more.

**The example.** The spec rules the example as a Business Model Canvas for Acme Analytics as it runs in FY26
(choice B6). These are the facts it must carry and stay consistent with.

- It is dated inside FY26, which runs "February 2026 to January 2027" (`product-strategy_example.md:5`).
- Its segments match the strategy's. The first is the unaccompanied analyst at "a 50-500 person company"
  (`product-strategy_example.md:45`), whom delivery documents call the Recurring Analyst
  (`product-strategy_example.md:47`), and who makes up "61 percent of new accounts and 22 percent of revenue"
  (`product-strategy_example.md:48`). The second is the enterprise data-platform teams, which the strategy holds
  but does not target (`product-strategy_example.md:50-54`): "Enterprise is 31 percent of revenue and under
  contract through FY26" (`product-strategy_example.md:126`).
- It shows no embedded-analytics OEM line as running. That line is the Lean Canvas example's new model
  (`lean-canvas_example.md:13-26`). The strategy does record "Two deals last year, both delivered by the services
  team" (`product-strategy_example.md:56-57`), and the Lean Canvas example says they were paid as flat project fees
  (`lean-canvas_example.md:116`). The canvas must not deny those deals, and must not present them as a segment or
  a revenue stream that Acme runs.
- Its Versions table shows at least two dated revisions, both inside FY26.

Other facts in the siblings constrain the blocks. Accounts that succeed "either arrive with a data analyst or buy
our services team's time" (`product-strategy_example.md:36-37`), so services time is part of how Acme earns today.
The services team does semantic modelling per account and is moving to per-vertical defaults
(`product-strategy_example.md:75-81`), which bears on Key Activities and Key Resources. Acme has four connectors
already committed and adds no more this year (`product-strategy_example.md:102-103`). Revenue per new account has
been flat for five quarters while sign-ups grew 40 percent (`product-strategy_example.md:38`). The lagging measure
is self-serve net revenue retention (`product-strategy_example.md:110`). The vision declines bespoke warehouse
integrations because each "moves us toward being a services business" (`product-vision_example.md:96-97`). The
owner of every strategy-docs example except the Lean Canvas is "Dana Okoro, VP Product"
(`product-strategy_example.md:4`).

A search of all 52 Acme examples in `templates/` on 2026-12-01 found no statement of how Acme prices its product,
and no example read says where the remaining 47 percent of revenue comes from; the two named segments account for
22 and 31 percent. Some costs and partners do exist in the thread. The business case prices its build at $420,000
for 14 engineer-weeks (`business-case_example.md:73`), and the business continuity plan names a hosting provider
(`business-continuity-plan_example.md:156`). Anything the example adds about pricing, partners or costs is new,
must be labelled illustrative like every figure in the thread, and must not contradict those facts or the two
shares.

Two date facts need a decision at the build, not here. The spec dates the example inside FY26, which begins in
February 2026, so its first version will fall after the Lean Canvas example's sketch of 2026-01-19 and revision of
2026-01-21 (`lean-canvas_example.md:20-22`), although the chain now puts the Business Model Canvas first. And the
Lean Canvas example said this type sits second in the `strategy-docs` chain, which the contract's 0.6.0 no
longer says. *(Dated note, 2026-12-01: the landing corrected that sentence, and the matching ones in the Lean
Canvas guide and companion, with dated notes; line citations into that example in this log were remapped after
the edit.)*

**Sourcing by block, thinnest first.** Every block rests on the book for its question and its kinds [26].
Channels, Customer Relationships, Key Activities and Cost Structure rest on the book alone [26]. Key Resources adds
the team finding [8]. Key Partners adds Maurya's reason for dropping the block from the Lean Canvas [10]. Revenue
Streams adds Garner's precision point [23] and Jeffries's numbers [24]. Customer Segments and Value Propositions
are the richest, with Strategyzer's pages on the Value Proposition Canvas [20], [21] beside the book [26].

## Sources

### Origins: a thesis, a co-created book and a publisher

**[1] Alexander Osterwalder, The Business Model Ontology: A Proposition in a Design Science Approach (doctoral thesis, Universite de Lausanne, Ecole des HEC, 2004). Read via Internet Archive snapshot (2012) of the university's own file hec.unil.ch/aosterwa/PhD/Osterwalder_PhD_BM_Ontology.pdf; text extracted with pdftotext.** primary. **fetched-and-verified.**
`http://web.archive.org/web/2012/http://www.hec.unil.ch/aosterwa/PhD/Osterwalder_PhD_BM_Ontology.pdf`
Supports: The 2004 thesis exists, was presented at the HEC school of the University of Lausanne for the degree of Docteur en Informatique de Gestion, defines four pillars and nine building blocks (section 4.1.1, Table 16), and does not use 'canvas' for its own model
Quotable: "the nine elements are the core of the ontology"
Quotable: "consist of value proposition, target customer, distribution channel, relationship, value configuration, capability, partnership, cost structure and revenue model"
Quotable: "Docteur en Informatique de Gestion"
Quotable: "Influenced by the Balanced Scorecard approach"

**[2] Strategyzer AG, Usage of our tools (legal page).** vendor. **fetched-and-verified.**
`https://www.strategyzer.com/legal/usage-of-our-tools`
Supports: Strategyzer states the Business Model Canvas was released under Creative Commons (no version named on this page), contrasted with the Value Proposition Canvas under copyright; attribution to Strategyzer.com is required; adaptations must credit the source
Quotable: "Business Model Canvas was released under Creative Commons"
Quotable: "The text and link Strategyzer.com should be clearly visible and legible under every canvas"
Quotable: "is open for building other approaches and variations"
Quotable: "Business Model Canvas is Strategyzer.com"

**[3] Strategyzer, The Business Model Canvas (official tool page).** vendor. **fetched-and-verified.**
`https://www.strategyzer.com/library/the-business-model-canvas`
Supports: How Strategyzer describes the canvas today: nine blocks on one page, right side = market, left side = what it takes to serve it, value propositions in between, fill once per business model, date and version the canvas, treat it as a claim; Scope of one canvas (one business model, not the company), works for existing or new models, treat as a claim not a plan, dated and versioned, redrawn as evidence arrives; and the publisher's own caveat that a filled canvas is not a decision; Strategyzer is the canvas's publisher today; the page ties the canvas to the book Business Model Generation and offers a free download. It states no licence name or version
Quotable: "The right side is the market."
Quotable: "The left side is what it takes to serve that market, with value propositions sitting between them."
Quotable: "Date and version the canvas, then redraw it as evidence comes in."
Quotable: "Fill it once for one business model, not for the whole company."
Quotable: "Treat it as a claim, not a plan"
Quotable: "Works either way , describing a business you run or designing one you don't yet"
Quotable: "A filled-in canvas isn't a decision"
Quotable: "Free to download and to share with anyone on your team"
Quotable: "The Business Model Canvas comes from the best-selling book"
Quotable: "Strategyzer AG"

**[4] Strategyzer AG, Business Model Generation (book page in its library).** vendor. **fetched-and-verified.**
`https://www.strategyzer.com/library/business-model-generation`
Supports: Strategyzer presents the book today, repeats the 470 practitioners from 45 countries co-creation claim, and lists a free 72-page preview and 36 languages
Quotable: "co-created by 470 practioners from 45 countries"
Quotable: "Available in 36 languages"
Quotable: "Download a free 72-page preview"

**[5] Wikipedia, Business model canvas.** reference. **fetched-and-verified.**
`https://en.wikipedia.org/wiki/Business_model_canvas`
Supports: Secondary lead only: gives 2005 as when the nine blocks were initially proposed, and links the canvas to the PhD work supervised by Yves Pigneur. Anonymous tertiary source; not independently confirmed by a primary page
Quotable: "initially proposed in 2005 by Alexander Osterwalder"
Quotable: "based on his PhD work supervised by Yves Pigneur"
Quotable: "Since the release of Osterwalder's work around 2008"

**[6] Wikipedia, Alexander Osterwalder.** reference. **fetched-and-verified.**
`https://en.wikipedia.org/wiki/Alexander_Osterwalder`
Supports: Secondary lead only: Wikipedia dates Strategyzer's co-founding to 2010 and gives his PhD year as 2004 under Yves Pigneur
Quotable: "in 2010 he co-founded the consultancy firm Strategyzer"

### Practice: who fills the canvas, and how it is revisited

**[7] Globant, Reinventing technology consulting (report, 2021).** practitioner. **fetched-and-verified.**
`https://reports.globant.com/wp-content/uploads/2021/12/Reinventing-technology-consulting.pdf`
Supports: A technology company uses the canvas on itself, to design its own consulting products, and also as a client-facing proposal tool. Shows the canvas read by consumers (IT teams, CTOs, product owners, business units), not only by its authors. Silent on cadence, evidence, assessment and failure
Quotable: "we used a business model canvas to build a set of tech consulting products"
Quotable: "we used the business model canvas to see how it would be consumed by IT project teams, CTOs, product owners, and business units"
Quotable: "Using the canvas, we can create a compelling value proposition and proposal for clients"

**[8] Kemell et al., Business Model Canvas Should Pay More Attention to the Software Startup Team (SEAA 2020 preprint, arXiv 2102.06500).** primary. **fetched-and-verified.**
`https://arxiv.org/pdf/2102.06500`
Supports: Peer-reviewed qualitative study of five early-stage software startups (eight respondents, University of Jyvaskyla Startup Laboratory): the canvas under-weights the team, filed under key resources. Also states that empirical research on canvas effectiveness in software startups is scarce, and reports the canvas as the most widely used lean-startup approach in one cited study (Ghezzi 2019, second-hand). Interviews covered the startups' business models and canvas areas such as key partners and unique value proposition. Limits: small student-incubator sample, authors say the main limitation is the case-study method, and the paper studies the team, not canvas revision cadence
Quotable: "research to empirically analyze BMC's effectiveness or suitability in software startup contexts is scarce"
Quotable: "BMC was the most widely used"
Quotable: "places little emphasis on the team"
Quotable: "the team could even be a category of its own in BMC"
Quotable: "we interviewed 5 startup teams and in total 8 respondents"
Quotable: "The ways of working in the startups were considered an iterative process"

**[9] Digital Public Services Wales (Welsh Government), Service design tools: Business model canvas.** practitioner. **fetched-and-verified.**
`https://digitalpublicservices.gov.wales/guidance-and-standards/meet-user-needs/service-design-tools/business-model-canvas`
Supports: A government digital service standard lists the canvas as a service-design tool, to be used before building, for a one-page overview and for identifying trade-offs. The page is short guidance with an embedded video; it gives no cadence, evidence source or assessment method
Quotable: "A business model canvas is a tool to help you to plan and understand in advance the business model and constraints of the service you are designing"
Quotable: "It helps you to understand what activities are needed to build and deliver a service and identify potential trade-offs"

### Debates: the Lean Canvas, mapping against designing, and what the canvas leaves out

**[10] Ash Maurya (LEANSpark/Leanstack), Why Lean Canvas versus Business Model Canvas (May 19, 2024 listing of Maurya's account).** primary. **fetched-and-verified.**
`https://leanspark.leanstack.com/learn/why-lean-canvas-versus-business-model-canvas/`
Supports: Maurya's own account of why he swapped four blocks: added Problem, Solution, Key Metrics, Unfair Advantage; removed Key Activities, Key Resources, Customer Relationships, Key Partners; audience, competitor handling, and his claim to use it through Product/Market Fit and beyond
Quotable: "too simple"
Quotable: "Your true competition is NOT who you think they are, but who your customers think they are."
Quotable: "capturing that which was most uncertain"
Quotable: "Lean Canvas was designed for entrepreneurs, not consultants, customers, advisors, or investors."
Quotable: "When you are an unknown startup with an untested product, pursuing key partnerships from day one can be a form of waste."
Quotable: "I have used Lean Canvas successfully from ideation to Product/Market Fit"

**[11] Ash Maurya (LEANSpark / LEANSTACK), 'Lean Canvas vs Business Model Canvas: Which Should You Use?'.** primary. **fetched-and-verified.**
`https://leanspark.leanstack.com/compare/lean-canvas-vs-bmc`
Supports: The Lean Canvas originator's own account of what he swapped (four blocks), why, and when to use each canvas. Vendor-hosted (Maurya's company sells the tool), so it carries a commercial interest, but it is the originator speaking; Vendor-published comparison table that assigns the original canvas to established businesses and corporate innovation and Lean Canvas to pre-PMF ventures; the table is a vendor framing, not shown to be Maurya's wording beyond the page's own attribution
Quotable: "The Business Model Canvas is the better tool for mapping and communicating established business models."
Quotable: "If you are pre-product-market fit, start with Lean Canvas."
Quotable: "This is not a contest"
Quotable: "Use Business Model Canvas When:"
Quotable: "You are analyzing competitors’ business models"
Quotable: "The worst thing you can do is spend weeks perfecting either canvas without testing the assumptions it contains."
Quotable: "Established businesses or corporate innovation"

**[12] Marty Cagan (SVPG), 'Lean Canvas vs. Opportunity Assessment'.** practitioner. **fetched-and-verified.**
`https://www.svpg.com/lean-canvas-vs-opportunity-assessment/`
Supports: A product-practice author treats the canvas as a start-up / new-product-line risk tool and says that for an existing product most of it is irrelevant; also contrasts it favourably with old-style business plans. Re-fetched this session after the cached copy went stale; New-business versus existing-product use: Canvas for a new company or product line, Opportunity Assessment for an existing product; warns teams over-invest in the Canvas
Quotable: "A Canvas is especially helpful when you are starting a new business, or creating an entirely new product line."
Quotable: "I much prefer the Canvas to old style business plans"
Quotable: "In the case of an existing product, the majority of a Canvas is irrelevant."
Quotable: "many startup teams still spend too much time on the Canvas"
Quotable: "the majority of a Canvas is irrelevant"
Quotable: "Once you have an existing product that you are investing in, consider using an Opportunity Assessment"

**[13] Steve Blank, Entrepreneurship as a Science - The Business Model/Customer Development Stack, Oct 25, 2010 (Goodreads author-blog repost).** practitioner. **fetched-and-verified.**
`https://www.goodreads.com/author_blog_posts/732050-entrepreneurship-as-a-science-the-business-model-customer-development?tab=book`
Supports: Blank's view that the canvas alone is a brainstorming tool with no way to test, and that it can serve as more than a static planning tool when paired with Customer Development
Quotable: "a tool for brainstorming hypotheses without a formal way of testing them"
Quotable: "much more than a static planning tool"

**[14] Steve Blank, Why Build, Measure, Learn isn't just throwing things against the wall to see if they work, May 6, 2015.** practitioner. **fetched-and-verified.**
`https://steveblank.com/2015/05/06/build-measure-learn-throw-things-against-the-wall-and-see-if-they-work/`
Supports: Blank's later one-line division of labour: canvas frames hypotheses, Customer Development tests them. Comments on the page show practitioners steering users of other canvas variants back to the original
Quotable: "Use the Business Model Canvas to frame hypotheses"

**[15] Boris Fritscher and Yves Pigneur, Extending the Business Model Canvas: A Dynamic Perspective (SCITEPRESS, 2015).** primary. **fetched-and-verified.**
`https://www.scitepress.org/PublishedPapers/2015/58858/58858.pdf`
Supports: Static critique from a co-author of the canvas itself: usage of the canvas is basic and limited to static analysis, which they link to the original ontology; they propose versions and storylines to make it dynamic
Quotable: "limited to static analysis of one business model at a given time"

**[16] Bastian Coes, Critically Assessing the Strengths and Limitations of the Business Model Canvas, University of Twente master's thesis, March 13, 2014.** primary. **fetched-and-verified.**
`https://essay.utwente.nl/64749/1/Coes_MA_MB.pdf`
Supports: Competition and external-forces critique, narrowness to profit-seeking organisations, uneven detail between blocks. Student thesis with interviews and an online review; weaker evidence than a peer-reviewed paper
Quotable: "the exclusion of external forces to a business model, such as competition"

**[17] Teppo Felin, Alfonso Gambardella, Elena Novelli, Todd Zenger, A Scientific Method for Startups, Journal of Management 50(8), 2024 (Oxford ORA copy).** primary. **fetched-and-verified.**
`https://ora.ox.ac.uk/objects/uuid:a448b136-e388-4781-a30b-11247b8febf5/files/r1v53jz46n`
Supports: Academic critique that the canvas's blocks are downstream questions rather than the source of hypotheses, answering Blank and Eckhardt (2023), who defend the canvas as a way to build a complete falsifiable theory of a business
Quotable: "rather than an exercise in mapping business models across categories"

**[18] OpenStax (Rice University), Entrepreneurship, section 11.2 Designing the Business Model.** practitioner. **fetched-and-verified.**
`https://openstax.org/books/entrepreneurship/pages/11-2-designing-the-business-model`
Supports: Textbook statement of the convention that Lean Canvas suits startups and the original suits established businesses; presented as general acceptance, without citing a study
Quotable: "It is generally accepted that the lean canvas model is a better fit for startups"

### Relationships: the neighbours in this library

**[19] Alexander Osterwalder (Strategyzer), 'What is a business model?'.** primary. **fetched-and-verified.**
`https://www.strategyzer.com/library/what-is-a-business-model`
Supports: Originator defines a business model as narrower than strategy, and calls the canvas a unit of strategic analysis. Note: cached as tag-stripped page text, not raw HTML
Quotable: "a simplified description of how a company does business and makes money without having to go into the complex details of all its strategy"
Quotable: "a particularly helpful unit of strategic analysis tailored to today's competitive business environment"

**[20] Strategyzer AG, 'The Value Proposition Canvas' (official template page).** primary. **fetched-and-verified.**
`https://www.strategyzer.com/library/the-value-proposition-canvas`
Supports: Strategyzer ships the VPC as a separate download and describes the toolkit as interconnected tools; it describes the VPC as covering one customer segment. It does not use the word plug-in; that is in the blog post below
Quotable: "Describe one customer segment: the jobs they are trying to get done, the pains they hit along the way, and the gains they are after."
Quotable: "interconnected tools and methods"
Quotable: "A canvas alone isn't a strategy"

**[21] Alexander Osterwalder (Strategyzer), 'Achieve Product-Market Fit with our Brand-New Value Proposition Canvas'.** primary. **fetched-and-verified.**
`https://www.strategyzer.com/library/achieve-product-market-fit-with-our-brand-new-value-proposition-designer-canvas`
Supports: The publisher's own statement of the BMC / VPC relationship: a plug-in that zooms into two blocks; both are needed; neither replaces the other. Also the VPC's software-company licence clause (relevant to any pairs_with or cross-reference wording, not to relationships)
Quotable: "The Value Proposition Canvas is like a plug-in tool to the"
Quotable: "zooms in on two of those building blocks, the Value Proposition and the Customer Segment"
Quotable: "The tools work best in combination. One does not replace the other."
Quotable: "as long as you are not a software company"

**[22] Teresa Torres (Product Talk), glossary: Business Model Canvas.** practitioner. **fetched-and-verified.**
`https://www.producttalk.org/glossary-discovery-business-model-canvas/`
Supports: Describes product teams using the canvas to think past the product to how the business works, and to understand their current company
Quotable: "The canvas serves multiple purposes for product teams."
Quotable: "Product people can also use it to understand their current company"

### Gaps: what a nine-block fill leaves unasked

**[23] Benson Garner (Strategyzer), How to create a crystal-clear business Model Canvas, 19 March 2015.** vendor. **fetched-and-verified.**
`https://www.strategyzer.com/library/how-to-design-a-crystal-clear-business-model-canvas`
Supports: A seven-item review checklist from the canvas's own publisher: granularity matched to objective, every block connected, precise language, imagery, colour-coding, as-is versus to-be, and facts versus assumptions
Quotable: "You should not have any “orphan” building blocks in your Canvas that don’t connect to another building block."
Quotable: "Does your Canvas distinguish between “as-is” and “to-be”"
Quotable: "Does your Canvas distinguish between “knowns/facts” and “unknowns/assumptions”?"
Quotable: "writing “products” in revenue streams is unclear"

**[24] Isaac Jeffries, Nine Big Business Model Canvas Mistakes, 2016.** practitioner. **fetched-and-verified.**
`https://isaac-jeffries.squarespace.com/blog/2016/2/3/nine-big-business-model-canvas-mistakes`
Supports: Practitioner list drawn from teaching over 220 social entrepreneurs: checklist-style fills miss the connections, one-and-done canvases, mixing current and future, no numbers, too much information, features instead of benefits, customer versus beneficiary
Quotable: "the aim is to understand the connections and relationships between the boxes"
Quotable: "History is precise, future plans are guesses."
Quotable: "Not putting in numbers"
Quotable: "Compare them on canvases"

**[25] Osterwalder, Viki and Bostelaar (Strategyzer), How close is your business project to success? (webinar write-up).** vendor. **fetched-and-verified.**
`https://www.strategyzer.com/library/business-project-succcess`
Supports: A 0-to-5 evidence scale applied to each block of a canvas, with the line between what customers say and what they do; the instruction to write evidence beside each block; the warning that volume is not strength
Quotable: "evidence strength is a category, not a quantity"
Quotable: "what evidence do you have that supports this?"
Quotable: "Score every block, write the evidence next to it"
Quotable: "A 5 on one dimension is not a 5 on the project."

### Books and pages read from the maintainer's own copies

**[26] Alexander Osterwalder and Yves Pigneur - Business Model Generation: A Handbook for Visionaries, Game Changers, and Challengers (John Wiley & Sons, 2010), ISBN 9780470876411.** primary (book). **fetched-and-verified, read from the maintainer's own copy on 2026-12-01.**
No URL: a copyrighted book ("All rights reserved", PDF p.4), read from the maintainer's own copy, cited by PDF page. A bookseller link would imply a retrieval that did not happen, and the text is never committed. The guide's credit block links the book's Amazon page for readers, which is not where this entry was read.
Supports: The canvas's own source. The nine building blocks, each block's lead question and its sub-types, the blank canvas, the book's account of its co-creation, its process and assessment chapters, and its own claims about what the canvas is for. Each quotation below passed a fold-and-match check against the extracted text on the PDF page given in the Pages line. The guidance comments of this bundle must not adapt the book's wording.
Pages, in the order of the Quotable lines: p.1, p.1, p.4, p.4, p.5, p.14, p.21, p.21, p.27, p.29, p.33, p.35, p.37, p.41, p.43, p.45, p.47, p.48, p.50, p.170, p.171, p.171, p.179, p.205, p.206, p.207, p.218, p.218, p.222, p.222, p.222, p.230, p.232, p.254, p.256, p.256, p.258, p.258, p.259, p.264, p.264, p.264, p.265, p.265, p.266, p.266, p.266, p.269, p.274, p.275, p.276, p.280, p.280, p.280, p.281, p.283.
Quotable: "co-created by an amazing crowd of 470 practitioners from 45 countries"
Quotable: "An amazing crowd of 470 practitioners from 45 countries"
Quotable: "Published by John Wiley & Sons, Inc."
Quotable: "All rights reserved."
Quotable: "Written by Alexander Osterwalder and Yves Pigneur"
Quotable: "a tool for describing, analyzing, and designing business models"
Quotable: "systematically challenge assumptions about one's business model"
Quotable: "nine basic building blocks"
Quotable: "For whom are we creating value?"
Quotable: "What value do we deliver to the customer?"
Quotable: "Through which Channels do our Customer Segments ... want to be reached?"
Quotable: "What type of relationship does each of our Customer ... Segments expect us to establish and maintain with them?"
Quotable: "For what value are our customers really willing to pay?"
Quotable: "What Key Resources do our Value Propositions require?"
Quotable: "What Key Activities do our Value Propositions require?"
Quotable: "Who are our Key Partners?"
Quotable: "What are the most important costs inherent in our business ... model?"
Quotable: "which allows you to paint pictures of new or existing business models"
Quotable: "The Business Model Canvas"
Quotable: "before developing a business case for a specific model"
Quotable: "Understand the relationships between Building Blocks"
Quotable: "turn the detailed canvas into a spreadsheet to estimate your model's earning potential"
Quotable: "before getting into the full business plan"
Quotable: "re-interpreting strategy through the lens of the Business Model Canvas"
Quotable: "Business models are designed and executed in specific environments"
Quotable: "competitive analysis"
Quotable: "regularly assessing a business model is an important management activity"
Quotable: "Business model assessment, therefore, alternates between individual elements and overall integrity"
Quotable: "assess the strengths and weaknesses of each of your business model"
Quotable: "can lead to vague discussions"
Quotable: "SWOT-fatigue"
Quotable: "a snapshot of where you are now"
Quotable: "complements Blue Ocean by providing a visual"
Quotable: "the Understanding and Design phases tend to proceed in parallel"
Quotable: "establish the Business Model Canvas as the shared language of the design effort"
Quotable: "Overestimating value of initial idea(s)"
Quotable: "often neglected, particularly in technology-focused projects"
Quotable: "Over-researching: disconnect between research and objectives"
Quotable: "mapping and assessing your current business model"
Quotable: "Consider organizing regular workshops with cross-functional teams to evaluate your business model"
Quotable: "At least one person on the organizational strategy team"
Quotable: "Becoming a victim of your own success, failing to adapt"
Quotable: "Take a fresh look at your model regularly"
Quotable: "Consider establishing a 'business model governance' authority"
Quotable: "SHORT STORY"
Quotable: "Visualizing your current business model can demonstrate the logical gaps"
Quotable: "Do not get too attached to the first idea or implementation"
Quotable: "the relationship between business models and business plans"
Quotable: "describe and communicate a"
Quotable: "Vision, Mission, and Values"
Quotable: "Strategy drives the business model."
Quotable: "completes a Ph.D. dissertation on the topic of business model innovation"
Quotable: "why is there no book accompanying the method?"
Quotable: "launch the hub, an online platform to share their writings"
Quotable: "The writing of the book becomes completely transparent."
Quotable: "The first print run of 5,000 books sold out in two months"

**[27] Alexander Osterwalder, Yves Pigneur, Gregory Bernarda and Alan Smith - Value Proposition Design: How to Create Products and Services Customers Want (John Wiley & Sons, 2014), ISBN 9781118968055.** primary (book). **fetched-and-verified, read from the maintainer's own copy on 2026-12-01.**
No URL: a copyrighted book ("All rights reserved", PDF p.4), read from the maintainer's own copy, cited by PDF page. A bookseller link would imply a retrieval that did not happen, and the text is never committed.
Supports: The Value Proposition Canvas's own source. Each quotation below passed a fold-and-match check against the extracted text on the PDF page given in the Pages line.
Pages, in the order of the Quotable lines: p.4, p.4, p.19, p.19, p.19, p.19, p.19.
Quotable: "All rights reserved."
Quotable: "Published by John Wiley & Sons, Inc., Hoboken, New Jersey."
Quotable: "Designed for:"
Quotable: "Designed by:"
Quotable: "Version:"
Quotable: "designed by: Business Model Foundry AG"
Quotable: "This work is licensed under the Creative Commons Attribution-Share Alike 3.0 Unported License."

## Pages not read under the terms rule

The terms rule was lifted on 2026-11-14, so this section now lists pages the research agents wanted and could not
read because of a block: a bot challenge, a refused automated fetch, a rate limit or a certificate error. The
maintainer has not read any of them by hand. No claim or quotation in this bundle rests on them.

- `https://apphaus.sap.com/resource/validate-your-business-model` - HTTP 403 to an automated fetch. It would have
  supported SAP AppHaus's guidance on ranking a model's assumptions by risk.
- `https://uq.pressbooks.pub/introduction-software-innovation/chapter/business-model-canvas/` - HTTP 403, a
  request block. It would have shown how a university software-innovation course teaches the canvas.
- `https://dspace.mit.edu/bitstream/handle/1721.1/134124/1-s2.0-S0024630119301505-main.pdf?sequence=2` - HTTP 429,
  rate-limited on two attempts. It would have given the exact wording of Felin and others' 2020 critique.
- `https://blog.leanstack.com/why-lean-canvas-vs-business-model-canvas-af62c0f250f0` - a certificate error (HTTP
  526). It is Ash Maurya's original post, which would have confirmed the date and wording of the republished copy.
- `https://iris.unil.ch/entities/publication/2946a1c2-6d59-4440-99e7-f768ca26b8d3` - a bot challenge. It is the
  University of Lausanne's catalogue record for Osterwalder's thesis; the thesis itself was read from an Internet
  Archive copy of the university's own file.
- `https://patrinum.ch/record/15985` - an empty response on every automated fetch, consistent with a bot
  challenge. It would have given the thesis's repository record.

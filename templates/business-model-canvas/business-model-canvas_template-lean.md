---
title: "{{business_designed_for}} Business Model Canvas"
designed_for: "{{business_designed_for}}"
designed_by: "{{designed_by}}"
date: "{{canvas_date}}"
version: "{{canvas_version}}"
canvas_credit: "Business Model Canvas is Strategyzer.com (https://www.strategyzer.com/library/the-business-model-canvas). Created by Alexander Osterwalder with Yves Pigneur, and released under Creative Commons Attribution-Share Alike 3.0 Unported."
doc_type: business-model-canvas
size: lean
source_template: business-model-canvas
source_template_version: 0.1.0
---

<!--
BUSINESS MODEL CANVAS. This bundle ships one size, deliberately: Strategyzer publishes one canvas
on one page, and no source this research read splits it into a lighter and a fuller form. See
business-model-canvas_guide.md, "Picking a variant," for the fuller argument; it is not repeated
here.

WHAT THIS DOCUMENT IS, AND IS NOT. A Business Model Canvas states on one page, in nine blocks,
how one business that already runs creates value for its customers, delivers it, earns from it,
and what that takes in resources, activities, partners and costs. Osterwalder and Pigneur's book
calls it "a tool for describing, analyzing, and designing business models" (Business Model
Generation, PDF p.14). Strategyzer says "Fill it once for one business model, not for the whole
company." It is a claim, not a decision: "Treat it as a claim, not a plan" and "A filled-in canvas
isn't a decision." It is NOT a Lean Canvas, which states a new line's untested model as beliefs to
test. It is NOT one segment's jobs, pains and gains, which this library sends to the planned
`value-proposition-canvas` bundle. It is NOT a financial model, which belongs in `business-case`.
It is NOT a comparison with rivals, which belongs in `competitive-analysis`. See
business-model-canvas_companion.md section 8 for each boundary.

WHEN TO USE IT. This library scopes the canvas to a business that already runs, and names that
scope its own POSITION. Strategyzer reads the canvas both ways, as "describing a business you run
or designing one you don't yet". This library follows the originator of the Lean Canvas instead:
his company's page says "The Business Model Canvas is the better tool for mapping and
communicating established business models." and "If you are pre-product-market fit, start with
Lean Canvas." That page is the company's framing, and no study tests either reading. A new line
whose model is untested goes to `lean-canvas`. See business-model-canvas_companion.md section 6
(Debates).

HOW OFTEN TO REVISE IT. Regularly, and whenever evidence changes a block. No source this research
read gives a calendar interval, so this template gives none. The book asks for regular review
without naming one: "Take a fresh look at your model regularly" (PDF p.265). Strategyzer ties
revision to evidence: "Date and version the canvas, then redraw it as evidence comes in."

WHERE THIS SITS IN THE CHAIN. This library places the canvas second among its strategy-docs
family, just before the Lean Canvas, and names that place its own POSITION: no source states the
sequence. The book's habit of mapping the existing model first would put the canvas before the
product vision. Nothing in this template depends on which place is right.

THE HEADER FIELDS. Which business the canvas is designed for, who designed it, its date and its
version sit in the frontmatter. The labels "Designed for:", "Designed by:" and "Version:" are
printed on the canvas figure in Value Proposition Design (PDF p.19); turning them into frontmatter
fields is this library's own choice.

CREDIT AND LICENCE. Strategyzer says the canvas "was released under Creative Commons", names the
credit to give as "Business Model Canvas is Strategyzer.com", and asks that "The text and link
Strategyzer.com should be clearly visible and legible under every canvas". Version 3.0 Unported
is printed in Value Proposition Design (PDF p.19). The book itself is "All rights reserved."
(PDF p.4). This bundle's files are Apache-2.0, and they reproduce no canvas figure and no layout.
Apart from short quotations attributed to named sources, every comment below is in this
library's own words. KEEP the canvas_credit field when you strip
the comments, because it is the credit. Whether frontmatter satisfies "under every canvas" is a
reading this library has not settled, so if you show the filled canvas anywhere, put the credit
under it too.

GOOD AND WEAK TEXTS. They describe an invented scheduling service for independent physiotherapy
clinics. Every name and figure in them is invented.

HOW TO FILL THIS IN
1. Read the comment under each heading: WHAT it wants, WHY it matters (with a pointer into
   business-model-canvas_companion.md for the deep reasoning), questions to ASK, a GOOD and a
   WEAK example, and the TRAP to avoid. The four table sections (Revenue Streams, Key Partners,
   Assessment and Versions) also carry PRIORITY and ROW HINT.
2. Replace each {{placeholder}} with your content. The order is the book's numbering, from
   Customer Segments round to Cost Structure. It is a way of presenting the blocks, not a rule
   for filling them, so start where you know most.
3. Describe the model as it runs. "History is precise, future plans are guesses." A change you
   intend goes in Assessment's Next Change column, or in a Lean Canvas, never in a block.
4. End every entry with "(known)" or "(assumed)". Strategyzer's own checklist asks whether a
   canvas separates the two. For a known entry, say what makes it known, either in the block
   beside the mark or in Assessment.
5. Check the connections. Every revenue stream traces to a segment and a value proposition, and
   every key partner supplies a resource or an activity. Three sources agree that the
   connections between blocks matter; the Revenue Streams comment names them.
6. If a section does not apply, write "N/A" and one line of why, rather than deleting it.
7. Self-grade against business-model-canvas_guide.md, then DELETE every HTML comment. They are
   guidance, not content. Keep the frontmatter, including canvas_credit and source_template.
-->

# {{business_designed_for}} Business Model Canvas

## Customer Segments

<!-- WHAT  The groups of customers the business has chosen to serve, one group to a line.
     WHY   Customers are the market side of the canvas: "The right side is the market." The book
           sets out the kinds of segment at PDF pp.26-27, including multi-sided platforms; read
           it there. One segment's jobs, pains and gains are a different level of detail, and
           Strategyzer says the Value Proposition Canvas "zooms in on two of those building
           blocks, the Value Proposition and the Customer Segment". This research found no
           authoritative source on whether a canvas should be drawn per segment or per side of a
           platform, so this template states no rule. Deep dive:
           business-model-canvas_companion.md section 3 (Customer Segments).
     ASK   Which groups of customers does the business choose to serve, as distinct from the
           buyers who happen to turn up? Which groups bring in the revenue today? For each, do
           you know the group exists in your own records, or are you assuming it?
     GOOD  "Independent physiotherapy clinics with one to five practitioners (known: 212
           accounts). Clinic groups with more than five sites (known: nine accounts). Patients
           who book through a clinic's page, who use the service but do not buy it (known: the booking logs)."
           (names chosen groups in concrete terms, and marks what is known)
     WEAK  "Healthcare." (a sector, not a group anyone chose, and nothing is marked known or
           assumed)
     TRAP  Listing every buyer who has ever signed up. That turns a choice into a census, and the
           other blocks cannot be read against it. A segment here is a deliberate choice. -->

{{customer_segments}}

## Value Propositions

<!-- WHAT  What the business offers each segment, and why that segment picks it over another
           offer, one proposition to a line.
     WHY   Strategyzer places this block in the middle: "The left side is what it takes to serve
           that market, with value propositions sitting between them." So every proposition
           should connect to a segment. Benson Garner, writing for Strategyzer, says "You should
           not have any “orphan” building blocks in your Canvas that don’t connect to another
           building block." One practitioner's list of canvas mistakes includes writing features
           where the benefit to the customer belongs. The book offers a list of value elements
           at PDF pp.29-31; read it there. Deep dive: business-model-canvas_companion.md section
           3 (Value Propositions).
     ASK   For each segment, what does the business give them, and what do they get that they
           could not get as easily elsewhere? Is each proposition tied to a segment named above?
           Is each one written as a benefit to the customer, or as a feature of the product?
     GOOD  "Independent clinics: fewer missed appointments, because patients confirm by text and
           empty slots are refilled from a waitlist (known: the missed-appointment rate fell at
           the clinics that adopted it). Clinic groups: one calendar view across all sites
           (assumed: two groups asked, nobody has measured it)."
           (benefits, each tied to a segment, each marked)
     WEAK  "A powerful, easy-to-use scheduling platform with smart features." (features, and tied
           to no segment)
     TRAP  Writing a feature list, or one proposition for the whole business. Either one cuts the
           link to a segment that the block exists to make. -->

{{value_propositions}}

## Channels

<!-- WHAT  How the business reaches each segment and delivers its propositions, naming which
           segment each channel reaches.
     WHY   The book gives reaching and delivering a block of its own (PDF pp.32-33), with its own
           ways of sorting channels; read it there. The question and the kinds rest on the book
           alone, as they do for Customer Relationships, Key Activities and Cost Structure, so
           the research found no second source for them. The guidance here is thin on purpose, and this template adds no
           structure the research did not find. Deep dive: business-model-canvas_companion.md
           section 3 (Channels).
     ASK   Through which routes does each segment learn of the business, buy, and receive what
           it bought? Which of those routes exist today, as against routes the team hopes to
           open? Which segment does each channel reach?
     GOOD  "Independent clinics: a direct sales call, then self-service signup on the website
           (known: the signup form and the sales log). Clinic groups: direct sales only (known: the
           sales log). Patients: reached only through a clinic's booking link (known: the
           booking-link logs)."
           (each channel names the segment it reaches, and all of them run today)
     WEAK  "Online and offline." (reaches no named segment, and says nothing about how)
     TRAP  Listing a channel that reaches no named segment. That is an orphan, in the spirit of
           Garner's rule for blocks. A channel the team hopes to open belongs in Assessment's Next Change, because
           this canvas describes what runs. -->

{{channels}}

## Customer Relationships

<!-- WHAT  The kind of relationship the business keeps with each segment, and what that
           relationship is for.
     WHY   The book treats the relationship as a block of its own, separate from the channel that
           carries it (PDF pp.34-35); read it there for the kinds and motives. Like Channels,
           its question and kinds rest on the book alone. Ash Maurya removed it from his Lean
           Canvas, along with three other blocks, saying he adapted the canvas by "capturing that
           which was most uncertain", a general reason for all four. Whether that reason carries over to a business that already runs is
           this library's question, and he does not address it. Deep dive:
           business-model-canvas_companion.md section 3 (Customer Relationships).
     ASK   What does each segment actually get from the business once it has bought, and who
           provides it, a person or a system? What is that relationship for, and what does it
           cost to keep?
     GOOD  "Independent clinics: a named onboarding contact for the first month, to get each clinic
           to its first booked week, then self-service help and email to keep it running (known:
           the onboarding checklist). Clinic groups: a dedicated account manager, to keep the
           group renewing and add sites (known: the account list). Patients: automated text
           reminders, provided by the system, to keep patients attending (known: the reminder
           settings)."
           (a relationship per segment, with its purpose and who provides it, stated as it runs)
     WEAK  "We care about our customers." (names no relationship, and no segment)
     TRAP  Writing the relationship the team hopes to build. This canvas describes a model that
           runs, so a hoped-for relationship goes in Assessment's Next Change column. -->

{{customer_relationships}}

## Revenue Streams

<!-- WHAT  Each way the business earns cash from a segment, traced to the segment and the value
           proposition behind it.
     WHY   Garner says "writing “products” in revenue streams is unclear", and Isaac Jeffries
           lists "Not putting in numbers" among the mistakes. How much precision to give is
           contested: Garner says the detail should match the canvas's objective, Jeffries
           counts too much information a mistake, and neither reconciles the two, so give the
           precision your purpose needs. Three sources agree that the connections matter:
           Jeffries ("the aim is to understand the connections and relationships between the
           boxes"), the book's elaborated canvas ("Understand the relationships between Building
           Blocks", PDF p.171), and Garner's orphan rule. A costed financial model is a
           different document: the book's business-case stage would "turn the detailed canvas
           into a spreadsheet to estimate your model's earning potential" (PDF p.171), and this
           library sends that work to `business-case`. Deep dive:
           business-model-canvas_companion.md section 3 (Revenue Streams).
     ASK   Through what mechanism does each segment pay, as distinct from what the business
           sells? Which segment and which value proposition does each stream trace to? What
           figure do you have, and is it known or assumed?
     PRIORITY  List the streams that carry the most revenue first, so a reader sees where the
           model's weight sits.
     ROW HINT  A good row names how the money arrives, the segment and the proposition it traces
           to, and a figure marked known or assumed. A weak row names a product, or a stream
           that traces to no segment.
     GOOD  | Monthly fee per practitioner seat | Independent clinics | Fewer missed
           appointments | Recurring fee, billed monthly | 39 dollars a seat (known: the price list) |
     WEAK  | Software | Customers | Our platform | Sales | Growing |
           (a product, no segment, no mechanism, no figure)
     TRAP  Writing what the business sells instead of how it earns, or leaving every figure out.
           The first hides the mechanism, and the second leaves a reader nothing to check. -->

| Revenue Stream | Segment | Value Proposition | How It Earns | Amount |
|---|---|---|---|---|
| {{revenue_stream}} | {{revenue_segment}} | {{revenue_value_proposition}} | {{how_it_earns}} | {{revenue_amount}} |

## Key Resources

<!-- WHAT  The most important assets the model depends on, each tied to the proposition, channel,
           relationship or revenue stream that needs it.
     WHY   The book gives assets a block of their own and names four kinds, which may be owned,
           leased or obtained from partners (PDF pp.40-41); read it there. Human resources are
           one of those kinds, so the team can be written here. A small qualitative study of
           five startup teams, by Kemell and others, found the canvas "places little emphasis on
           the team". Treat that as a prompt to look, not as evidence that a block is missing:
           the sample is small, and the study is about software startups, not running
           businesses. Deep dive: business-model-canvas_companion.md section 3 (Key Resources).
     ASK   Which assets would the model stop working without? Which proposition or channel needs
           each one? Have you written in the team, if the model depends on particular people or
           skills?
     GOOD  "The booking engine and the text-reminder integration, which every proposition needs
           (known: both run in production). Three engineers who understand the calendar-sync code,
           which nobody else has touched (known: the code history). The cloud hosting account the
           booking engine runs on, without which no clinic can book (known: the hosting invoice)."
           (assets tied to what stops working without them, and the team is named)
     WEAK  "Technology and people." (no asset is named, and nothing says what needs it)
     TRAP  Leaving the team out because the block reads as equipment. The opposite error is
           listing everything the business owns, which buries the few assets the model would
           fail without. -->

{{key_resources}}

## Key Activities

<!-- WHAT  The most important things the business must do for the model to work, each tied to
           the proposition or channel it serves.
     WHY   The book gives doing a block of its own, as it does having (PDF pp.42-43); read it
           there for the kinds. The question and the kinds rest on the book alone, so the research
           found no second source for them. Maurya also removed it from his Lean Canvas, for the
           same general reason as the other three removals. Deep dive:
           business-model-canvas_companion.md section 3 (Key Activities).
     ASK   What must the business keep doing for each proposition to reach its segment? Which of
           those would break the model if they stopped? Which proposition or channel does each
           one serve?
     GOOD  "Refilling empty appointment slots from clinic waitlists, which delivers the clinics'
           main proposition (known: the waitlist refill counts). Keeping the calendar sync working
           with the three calendar products clinics use (known: the integration monitor)."
           (few activities, each tied to what it serves)
     WEAK  "Operations, innovation and growth." (names no activity anyone could stop doing)
     TRAP  Listing every task the team performs. List the few the model would fail without, and
           say which proposition or channel each one serves. -->

{{key_activities}}

## Key Partners

<!-- WHAT  The suppliers and partners the model depends on, each tied to the resource or
           activity it supplies.
     WHY   This block records what the business gets from outside itself. Maurya's stated reason
           for dropping it from the Lean Canvas is: "When you are an unknown startup with an
           untested product, pursuing key partnerships from day one can be a form of waste." His
           condition is an unknown startup with an untested product. A business that already
           runs sits on the other side of that condition, which is one reason this library keeps
           the block. That is this library's reading, and Maurya does not say it. The book asks
           which resources and activities each partner supplies (PDF p.45). Applying Garner's
           orphan rule, which he states for whole blocks, to each partner is this library's own
           step. Deep dive:
           business-model-canvas_companion.md section 3 (Key Partners).
     ASK   Who outside the business does the model depend on? Which resource or activity does
           each one supply? Would the model break, or only cost more, if that partner left?
     PRIORITY  List the partners whose loss would break the model first.
     ROW HINT  A good row names one partner and the specific resource or activity it supplies. A
           weak row names a category of vendor, or a partner that supplies nothing another block
           names.
     GOOD  | A text-message gateway provider | Key Resource: delivery of reminder texts, which
           every proposition depends on (known: the gateway contract) |
     WEAK  | Various vendors | Support (assumed) |
           (a category, not a partner, and no resource or activity named)
     TRAP  Listing every vendor on the payables ledger. A partner whose removal changes nothing
           in another block is an orphan, and the block is for the few the model depends on. -->

| Key Partner | What It Supplies |
|---|---|
| {{key_partner}} | {{what_partner_supplies}} |

## Cost Structure

<!-- WHAT  The most significant costs of running the model, each tied to the resource or
           activity that causes it.
     WHY   This block closes the model by counting what the other eight consume. The book gives
           cost a block of its own (PDF pp.46-47) and asks that the largest costs be tied to the
           resources and activities behind them; read it there. The question and the
           characteristics rest on the book alone, so the research found no second source for
           them. A costed financial model is a
           later rung on the book's own ladder, after the elaborated canvas (PDF p.171), and a
           different document: this block says what the costs are, not what they will total,
           which is why `business-case` exists. Deep dive: business-model-canvas_companion.md
           section 3 (Cost Structure).
     ASK   Which costs are the largest, and which resource or activity causes each? Which stay
           the same as the business grows, and which grow with each customer? Which figures
           come from your books, and which are estimates?
     GOOD  "Engineering salaries, tied to the booking engine and the calendar-sync work, which stay
           the same as clinics are added (known: the cost ledger, the largest cost). Text-message
           fees, which grow with each appointment booked (known: the gateway invoices). Cloud
           hosting for the booking engine, which grows with the number of clinics on it (known: the
           hosting invoice)."
           (costs tied to what causes them, with the largest first, and which stay fixed or grow)
     WEAK  "Costs: staff, rent, other." (no tie to any resource or activity, and no sense of
           which cost matters)
     TRAP  Building a budget. This block states what the costs are; a forecast or a total is a
           financial model, and belongs in `business-case`. -->

{{cost_structure}}

## Assessment

<!-- WHAT  A short record of which parts of the model work, which do not, and the next change to
           make, each tied to its evidence. This section is this library's own addition to the
           nine blocks: the book publishes an assessment method, not a canvas that carries an
           assessment section. POSITION.
     WHY   The practice behind it is the book's: "Business model assessment, therefore,
           alternates between individual elements and overall integrity" (PDF p.218). It warns
           that plain SWOT "can lead to vague discussions" (PDF p.222) and calls the result "a
           snapshot of where you are now" (PDF p.230). Strategyzer's webinar write-up adds the
           evidence habit: "what evidence do you have that supports this?" This template does
           not adopt that write-up's 0-to-5 scale, which is the publisher's own method. It
           routes evidence to this section instead of adding an evidence column to each block,
           and that routing is this library's own call. Deep dive:
           business-model-canvas_companion.md section 3 (Assessment).
     ASK   Which block, or the whole model, is working, and what is the evidence? Which is not?
           Is each piece of evidence a record, a measurement or something a customer did, or is
           it something people believe? What single change would you make next, and which block
           would it alter?
     PRIORITY  List weaknesses first, then strengths, so the reader meets what needs changing
           before what to keep.
     ROW HINT  A good row names one block, or the whole model, states a strength or a weakness,
           names evidence a reader could check, and names the next change. A weak row rests on
           opinion, or names no next change.
     GOOD  | Revenue Streams | Weakness: most recurring revenue comes from one segment | Billing
           export for the last four quarters: 78 percent from independent clinics (known) | Add
           a per-site price for clinic groups, and record it as a new version |
     WEAK  | Whole model | Things are going well | The team feels positive | Keep going |
           (an opinion, no evidence anyone could check, no change named)
     TRAP  Writing a wished-for model into the nine blocks and calling the gap an assessment. The
           blocks describe what runs; the gap between that and what you want is what this table
           records. -->

| Block | Finding | Evidence | Next Change |
|---|---|---|---|
| {{assessed_block}} | {{assessment_finding}} | {{assessment_evidence}} | {{next_change}} |

## Versions

<!-- WHAT  A dated row per revision: which block changed, what changed, and why. This section is
           this library's own addition, chosen to match the `utility` classification the family
           contract gives the canvas: a standing instrument that earns its value by being kept
           current. POSITION. The date and version are Strategyzer's advice; the change columns
           are this library's own.
     WHY   The practice it records is Strategyzer's: "Date and version the canvas, then redraw
           it as evidence comes in." Boris Fritscher and Yves Pigneur, Pigneur being the book's
           co-author, propose versions and storylines to make the canvas dynamic. The book asks
           for regular review and names no interval: "Take a fresh look at your model regularly"
           (PDF p.265). No source this research read gives a calendar interval, or asks for a
           statement of what changed and why. Deep dive: business-model-canvas_companion.md
           section 3 (Versions).
     ASK   What changed since the last row, and which block did it alter? What evidence made it
           change? Do the date and version in the frontmatter match the newest row?
     PRIORITY  List the most recent revision first, so a reader sees at once whether this canvas
           has been kept current or has sat untouched since it was first drawn.
     ROW HINT  A good row names the block that changed, says what changed, and points to the
           evidence behind it. A weak row records that the canvas was "updated".
     GOOD  | 1.1 | 2025-09-02 | Revenue Streams | Added a per-site price for clinic groups |
           The pilot with two groups showed they would not pay per seat |
     WEAK  | 1.1 | 2025-09-02 | Whole canvas | Updated | Things changed |
           (names no block, no change and no reason)
     TRAP  Adding a row on a calendar with no evidence behind it, which records the calendar and
           not the model. The opposite error is drawing the canvas once and never adding a row
           after the first. -->

| Version | Date | Block Changed | What Changed | Why |
|---|---|---|---|---|
| {{revision_version}} | {{revision_date}} | {{block_changed}} | {{what_changed}} | {{why_changed}} |

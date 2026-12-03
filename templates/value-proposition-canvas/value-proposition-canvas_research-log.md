# value-proposition-canvas: research log

Research conducted 2026-12-01. Six parallel Sonnet research agents ran through the build-bundle workflow, one per
dimension: origins, structure, practice, debates, relationships and the gap question. Two maintainer-supplied
sources joined them: the maintainer's own copy of *Value Proposition Design*, cited by PDF page, and the
maintainer's copy of the DNV article by Mihaela Negura, because that page refuses automated fetches. The research
builds on [ADR 0095](../../docs/internal/decisions/0095-value-proposition-canvas-joins-discovery-docs-at-discover.md)
(the Value Proposition Canvas joins discovery-docs at `discover`), on the family contract
(`docs/internal/contracts/discovery-docs.md`, 0.7.0), and on the approved spec, the section of
`docs/internal/tier2-specs.md` headed "discovery-docs (seventh member, at `discover`): the Value Proposition
Canvas", with the shared credit design for both Strategyzer canvases that precedes it. The maintainer ruled all six
of that spec's choices as recommended on 2026-12-01, V1 on permission among them. They fix `phase: discover`, one
size (`lean`), nine sections with the ninth labelled the library's POSITION, the Recurring Analyst example, and the
shared credit block. This bundle is issue #390 (bundle: value-proposition-canvas).

The working files are numbered by return order, not by dimension: `dim1.md` holds structure, `dim2.md` the gap
question, `dim3.md` origins, `dim4.md` practice, `dim5.md` relationships and `dim6.md` debates.

**26 sources are recorded below.** 23 are web entries, [1] to [23], and three are maintainer-supplied: [24]
*Business Model Generation*, recorded for bibliographic facts and the credit block only; [25] *Value Proposition
Design*, the canvas's own source, cited by PDF page; and [26] the DNV article. By the tiers printed in the entry
headers, 10 entries are primary, 9 vendor and 7 practitioner. The main loop set the tiers of like sources to
agree after the fan-out: Osterwalder's own posts [1], [2] and [22] are primary, as the canvas's originator's;
posts by other Strategyzer staff [9], [10], [11] and [21] are vendor; both Microsoft Learn units [20] and [23]
are vendor. The companion should still weigh a source by who wrote it.

## What the checks caught, and what was not read

**Every web quotation was checked against raw page text**, never against a retrieval tool's summary. The research
agents recorded 68 quotations from web pages, and all 68 passed a strict match against the raw page text. 51 of
them also passed against a fresh fetch made for this log. Merged into entries, they make 66 Quotable lines in
[1] to [23].

**The book quotations passed a page-level check.** Each Quotable line in [25] passed a fold-and-match check
against the extracted text of the PDF page its Pages line names. One quotation appeared to fail: its stored form
was cut short at an escaped quote mark, a parsing artefact. The full phrase, the scoreboard line on PDF p.88,
passed. It is stored with single quotes around the word scoreboard, and it must be copied that way. The
structure write-up dropped two other book quotations, on PDF pp.42 and 57, because the PDF's text layer
interleaves columns on those pages. Their content is paraphrased below from reading the page.

**The DNV quotations were matched against the maintainer's copy.** All eight Quotable lines in [26] match the
copy the maintainer saved from a browser on 2026-12-01.

**Four URLs were owned by two dimensions each, and each has one entry**: the 2012 launch post [2], the current
canvas page [4], Bostelaar's persona post [9] and Garner's mistakes post [10]. Garner's post was also reached at a second spelling of its address, with and
without `www.`; the main loop merged the two into one entry, [10], with the quotations of both.

**What this does not prove.** A quotation that matches its page proves the words are there. It does not prove
that the claim attached to it in this log is right. A paraphrase from a book page passed no mechanical check at
all, and the companion should treat every paraphrase below as the reading of one research agent.

**What was not read.** The blocked pages are listed in the closing section. Beyond them: Strategyzer's Copyright
and IP Policy page, linked from the canvas page's footer [4]; Strategyzer's downloadable PDF template, which sits
behind a form; the printed canvas image on PDF p.27, read only through its text layer; the book's testing
chapters, read only near the lines quoted; the full text of the Belleflamme and Neysen paper [16], [17]; and any
primary text by Clayton Christensen, Bob Moesta or Alan Klement.

## Findings

### 1. Origins: a prototype, a launch post, a book and a current owner

**A prototype in January 2012.** Osterwalder's post of 2012-01-10 announced a prototype he first called the
Customer Value Map: "The result of my endeavor is a prototype conceptual tool, the Customer Value Map v.0.8." [1].
The post's own heading says it is now called the Value Proposition Canvas, and its text says "The result is a
prototype conceptual tool, now called Value Proposition Canvas." [1]. He describes its making as eclectic: "the
result turned out to become a mash-up of several approaches from various different thinkers." [1]. The plan
behind it was a visual jobs-to-be-done canvas, after a conversation with Mark Johnson [1]: "The JOBS Canvas would
be like a plug-in that complements the Business Model Canvas." [1]. Confidence: high.

**A public launch on 2012-08-29.** "So I came up with the Value Proposition Canvas together with Yves Pigneur and
Alan Smith." [2]. The launch post calls it "like a plug-in tool to the Business Model Canvas" [2] and says "The
Value Proposition Canvas zooms in on two of those building blocks, the Value Proposition and the Customer Segment"
[2]. It already separated the canvas's terms from those of the Business Model Canvas: "Contrary to the Canvas, the
Value Proposition Canvas poster and methodology is copyrighted." [2], free to use "as long as you are not a
software company (the latter needs to license it from us)" [2]. Confidence: high.

**The book in 2014.** *Value Proposition Design*, by Osterwalder, Pigneur, Bernarda and Smith, was "Published by
John Wiley & Sons, Inc., Hoboken, New Jersey" [25] (PDF p.4) and calls itself the "Sequel to Business Model
Generation" [25] (PDF p.12). It restates the relationship: the canvas "zooms into the details of two of the
building blocks of the Business Model Canvas" (PDF p.16) and is "like a plug-in to the former that allows you to
zoom into the details of how you are creating value for customers" (PDF p.18) [25]. The book's copyright page
says "All rights reserved" [25] (PDF p.4). The origins write-up reports two further facts from the book, neither a
Quotable line. The Business Model Canvas printed on PDF p.19 carries a Creative Commons Attribution-Share Alike 3.0
notice [25]. The Value Proposition Canvas figure on PDF p.27 carries a copyright line naming Business Model Foundry
AG, described as the makers of *Business Model Generation* and Strategyzer [25]. The book's front matter, as read,
gives no publication date beyond the copyright year. Confidence: high on the quoted facts, medium on the two
paraphrased notices.

**Strategyzer today.** The canvas page offers the official template, "Free to download and share with your team"
[4], and its footer reads "Copyright 2026 - Strategyzer AG" [4]. The usage page says "the Business Model Canvas was
released under Creative Commons and the Value Proposition Canvas under copyright" [3], and names the party to
credit: the source of "the Value Proposition Canvas is Strategyzer.com and Strategyzer AG" [3]. For uses outside
its guidelines, "you must contact the copyright holders, Strategyzer AG, for permission" [3]. Its entry records
those uses as inclusion in software, adaptation, and selling copies of the canvas [3]. The paragraph headed The
licence and permission, in the Notes below, carries what this means for the bundle. Confidence: high.

**The name Value Proposition Designer is unresolved.** The launch post's URL slug reads
`brand-new-value-proposition-designer-canvas` [2], while its title and text say Value Proposition Canvas [2]. The
origins write-up found the Designer name nowhere else in the pages and book front matter it read. Thomson's
entry, however, describes his 2013 critique as being about the 2012 Value Proposition Designer [14], and the spec
describes the origins dimension as the history from the Value Proposition Designer to the book. Whether Designer was a
working name or a slug accident is not settled by any page body read for this log. The documented earlier name is
the Customer Value Map v.0.8 [1]. Confidence: low on the Designer name; the companion must not state it as fact.

### 2. Structure: two sides, six areas, ranking and fit

**The overall shape.** "The Value Proposition Canvas has two sides." [25] (PDF p.31). The customer profile
"describes a specific customer segment in your business model in a more structured and detailed way" [25] (PDF
p.37). The value map "describes the features of a specific value proposition" [25] (PDF p.36). The two meet in
fit: "You achieve Fit when your value map meets your customer profile" [25] (PDF p.37). Strategyzer's current page
says the same in plainer words: "Describe one customer segment: the jobs they are trying to get done, the pains
they hit along the way, and the gains they are after." and "List what you offer, then name the pains it relieves
and the gains it creates." [4]. The current page names no job types, pain types, gain types or kinds of fit [4].
Confidence: high.

**One canvas per segment.** The profile covers one segment [25] (PDF p.37). Garner's post explains why mixing
segments fails: "each distinct customer segment has different jobs, pains, and gains" [10]. Microsoft's
course says to "create a Value Proposition Canvas for each segment" [23]. The structure write-up reports, as
paraphrase, that the book's list of common profile mistakes opens with mixing segments (PDF p.52), and that for
business-to-business cases the book lists stakeholder roles, such as influencers, recommenders, economic buyers,
decision makers, end users and saboteurs, each of whom may need a profile of their own (PDF pp.78 to 79) [25].
Confidence: high on one segment; medium on the per-role reading, which is paraphrase.

**The customer profile, element by element.** Each element below gives the book's definition, its types and its
ranking scale. The type names and scales are paraphrased from the pages named; they are not Quotable lines.

- **Customer jobs** (PDF pp.37, 40 to 41). The tasks customers are trying to perform, the problems they are
  trying to solve, or the needs they are trying to satisfy, described as the customer would describe them; this
  definition is paraphrase. The book's instruction is "Make sure you take the customer's perspective when
  investigating jobs." [25] (PDF p.40). It names three main job types: **functional** jobs (complete a specific
  task or solve a specific problem), **social** jobs (how customers want to look to others, or to gain power or
  status) and **personal or emotional** jobs (a specific emotional state the customer seeks, such as feeling
  secure). It adds **supporting jobs** that arise from three roles: the **buyer of value** (comparing, deciding,
  buying), the **cocreator of value** (such as posting a review or taking part in design) and the **transferrer
  of value** (such as cancelling, disposing of or reselling) [25] (PDF p.40). **Job context** is a separate idea:
  what a customer can do depends on the situation they are in (PDF p.41). Importance runs from **important** to
  **insignificant** (PDF p.41) [25].
- **Pains** are "bad outcomes, risks, and obstacles related to customer jobs" [25] (PDF p.37). The book names
  three kinds: **undesired outcomes, problems and characteristics** (functional, social, emotional or ancillary);
  **obstacles**, which prevent a customer from starting a job or slow them down; and "Risks (undesired potential
  outcomes)" [25] (PDF p.42). Severity runs from **extreme** to **moderate** (PDF p.42). The text layer interleaves
  columns on that page, so everything but the risks line is paraphrase. Confidence: medium on the type wording.
- **Gains** are "the outcomes customers want to achieve or the concrete benefits they are seeking" [25] (PDF
  p.37). The book names four kinds: **required**, **expected**, **desired** and **unexpected** gains, the last
  being gains customers would not name if asked (PDF p.44). Relevance runs from **essential** to **nice to have**
  (PDF p.44) [25].

The structure write-up also reports, as paraphrase, three teaching points from the profile chapter [25]: make
pains and gains concrete enough to measure (PDF pp.42, 44 and 52), do not treat pains as the mere opposite of gains
(PDF p.53), and ask why several times to reach the job underneath a request (PDF p.53). On density the book is
direct: "If you have only a few sticky notes on your profile, that probably indicates a lack of customer
understanding." [25] (PDF p.46). Confidence: high on the quoted lines, medium on the paraphrase.

**The value map, element by element.**

- **Products and services** (PDF p.57). The list of what the value proposition is built around, which the book
  types as physical or tangible, intangible, digital and financial, with supporting products and services for
  the buyer, cocreator and transferrer roles [25]. Relevance runs from **essential** to **nice to have** [25] (PDF
  p.57). The text layer interleaves columns on that page, so this is paraphrase. Confidence: medium.
- **Pain relievers** describe "how exactly your products and services alleviate specific customer pains" [25]
  (PDF p.59).
- **Gain creators** describe "how your products and services create customer gains" [25] (PDF p.61).
- **Two rules join them to the profile.** "Each pain reliever addresses at least one or more pains or gains."
  (PDF p.62), and of the reliever and creator areas, "Don't add products or services here." (PDF p.62) [25]. The
  book draws the line between the two sides by control: "You have control over the former, whereas you don't have
  control over the latter." [25] (PDF p.66). Not every pain or gain needs an answer: the structure write-up
  reports, as paraphrase, that good value propositions address a few of them very well (PDF pp.59, 61) [25].

**Ranking, on both sides.** "Ranking jobs, pains, and gains is essential in order to design value propositions
that address things customers really care about." [25] (PDF p.48). The three profile rules are "Rank jobs
according to their importance to customers.", "Rank pains according to how extreme they are in the customers'
eyes." and "Rank gains according to how essential they are in the customers' eyes." [25] (PDF p.49). The value map
is ranked by one rule: "Rank products and services, pain relievers, and gain creators according to how essential
they are to customers." [25] (PDF p.65). A first ranking may rest on the team's own view, so long as the team then
tests it against what customers say, which is how the book means to "get a sense of customer priorities" [25]
(PDF p.48); the condition is paraphrase. The profile exercise orders each area in a column, most important at the
top (PDF p.50, paraphrase) [25]. Confidence: high.

**The fill order is the book's default, not its rule.** The book presents the profile, then the value map, then
fit (PDF p.31) [25]. Its profile exercise runs: choose the segment, identify jobs, identify pains, identify gains,
then prioritize all three (PDF p.50, paraphrase). Its value map exercise runs: list products and services, outline
pain relievers, outline gain creators, then rank (PDF p.65, paraphrase), and starts from the finished profile (PDF
p.64, paraphrase) [25]. The same book allows other starts: "great new value propositions don't always have to
start with the customer." [25] (PDF p.116), and it treats a technology-push start as a recognised alternative (PDF
p.122, paraphrase). A Strategyzer post states the condition on that freedom: "you don't always have to start with
the customer, but you always have to end with the customer" [11]. Confidence: high.

**How fit is marked.** "You achieve fit when customers get excited about your value proposition" [25] (PDF p.70).
On the canvas, the team goes through each pain reliever and gain creator to "check to see whether they fit a
customer job, pain, or gain." [25] (PDF p.74). One that fits nothing is a warning: "If a pain reliever or gain
creator doesn't fit anything, it may not be creating customer value" [25] (PDF p.75). Unchecked profile items are
expected: "Don't worry if you haven't checked all pains" [25] (PDF p.75). The book's own filled example marks fit
with check marks on the value map and marks unaddressed jobs, pains and gains on the profile (PDF pp.72 to 73,
paraphrase) [25]. The book gives no numeric fit score or formula; the structure write-up searched the fit chapter
for one. Confidence: high.

**Three kinds of fit.** "Fit happens in three stages." [25] (PDF p.76).

1. **Problem-solution fit.** There is evidence that customers care about certain jobs, pains and gains, and the
   team has designed a value proposition that addresses them (paraphrase). The book is plain that this stage is
   not proof: "The fit you achieve is not yet proven and exists mainly on paper." [25] (PDF p.77).
2. **Product-market fit.** There is evidence that the products and services, pain relievers and gain creators
   create customer value and get traction in the market, reached through a long, iterative process (PDF p.77,
   paraphrase) [25].
3. **Business model fit.** "You don't have business model fit until you can generate more revenues with your
   value proposition than you incur costs to create and deliver it" [25] (PDF p.77).

The book credits the first two terms to the startup movement (PDF p.76, paraphrase) [25]. Its chapter summary
treats both sides of the canvas as a scoreboard for evidence: "Apply it as a 'scoreboard' to track if assumed
customer jobs, pains, and gains exist when you talk to real customers." [25] (PDF p.88). Strategyzer's page puts
the point in one line: "Fit is a claim until customers confirm it." [4]. Confidence: high.

**The fields on the blank canvas.** The intro figure on PDF p.27 carries eight labels in its text layer: Value
Proposition, Products & Services, Gain Creators, Pain Relievers, Customer Segment, Gains, Pains and Customer
Job(s) [25]. It carries the copyright line described in section 1, and no other field: no title, date, version or
designed-by line. The Business Model Canvas printed beside it has Designed for, Designed by, Date and Version
fields [25]. Confidence: medium, because the structure write-up read the text layer and not the image.

### 3. Practice: who fills it, from what evidence, and what follows

**DNV's account, the one first-hand software-team source.** Mihaela Negura "is the UX Lead for DNV's Pipeline
Solutions Portfolio" [26]. Her article describes her team building a software application, a Regulator Station
application, from customer research [26]. The research came first: "We started talking with our customers to see
how they are doing this type of analysis today" [26]. The canvas came from that research: "We used this
information to create the Value Proposition Canvas, where we listed the 'jobs-to-be-done' along with the pains and
gains." [26]. She does not treat the result as fixed: "the artifacts we produce with this process are not set in
stone." [26], and "These artifacts are not documents; they are more like discussion vehicles" [26]. Confidence:
high on what the article says.

**What the DNV article does not show.** ADR 0095, which read the same copy, records that the team then drew a user
story map and a release plan from the canvas, and that the article shows the customer side and the story map but
not the filled canvas or its value map. After this paragraph was drafted, the main loop added three Quotable lines
to [26], each matched against the maintainer's copy: the user story map, the release plan and the prototype as the
next step. The companion may quote them short and attributed; that the article shows no filled value map stays a
paraphrase of what the copy lacks. The practice write-up adds, from the same copy, that
the article's names for the two halves do not match the book's, and that it reports no outcome data and no failure
of its own canvas use. The article's printed date is in the maintainer's copy but in no entry, so this log does not
give it.

**Code for Canada: a workshop on half the canvas.** A named civic-tech product team ran a Sprint Zero exercise
with its team members and stakeholders [5]: "we focused on the half of the value proposition canvas that identifies
user Jobs, Gains, and Pains" [5]. Its prompts were plain questions, such as "(Jobs) What does the user need to do?"
and "(Pains) What makes this hard?" [5]. The evidence was the participants' own beliefs about users, the aim being
to see "how our team members and stakeholders conceptualized the work our users need to do" [5]. The team then
compared the groups' canvases: "A few themes emerged when we looked at all of the Value Proposition Canvases
completed by our participants" [5]. The page does not say the canvas was later checked with users or revised.
Confidence: high on what the page says, low on any follow-up.

**Guidance, not accounts.** The Victorian Government's design-methods page places a value proposition after
research, when "You have completed research and need to describe current user needs" [6], advises "Use the value
proposition canvas" [6], and warns that a value proposition is not one of the "Perfect predictions of user
behaviour" [6]. Netguru, a software consultancy, writes about the canvas in general, not about a project of its
own: "These are still assumptions." [7], to be checked by "user interviews, usability tests, mockups etc." [7], and
teams should "revisit their value proposition canvas when new value propositions and customer segments surface"
[7]. Hike One, a UX agency, sells a workshop whose steps include "Prioritise needs" and "Identify gaps between
prioritised needs and your own offering" [8]; it is a sales page and shows no client's result. Confidence: high on
content, low as evidence of practice.

**The book's own account of practice.** A team may begin from belief: "it is not mandatory to start with
preexisting customer knowledge" [25] (PDF p.46). The work loops: "The process is iterative rather than
sequential." [25] (PDF p.90). Research comes before showing solutions: "Don't show customers your value
proposition prototypes too early." [25] (PDF p.98). Interviews alone are not enough, because "they don't provide
enough or sufficiently reliable insights for making critical decisions" [25] (PDF p.141). What customers report
must be checked: "Produce evidence that the jobs, pains, and gains they mention are real" [25] (PDF p.245). ADR
0095 also cites the book's Owlet case, a wearable-and-app company with filled canvases (PDF pp.274 to 279); no
research agent re-read it for this log. Confidence: high.

**How thin the software-team evidence is.** One named software team describes its own use first-hand: DNV [26].
One named civic-tech product team describes a half-canvas workshop [5]. Everything else is guidance from a
government publisher [6], a software consultancy [7], a UX agency's sales page [8] and the canvas's own book [25].
No source read shows a named software team's filled value map, a dated revision history of a real canvas, or a
team reporting its own failure with the canvas. Several searches returned nothing further. Across the sources, the
library's reading is that a UX or product role usually facilitates with stakeholders [5], [26], that the evidence
is either customer conversations [26] or the team's own beliefs [5], and that the canvas feeds something
downstream. That pattern is an inference from two teams, at medium-low confidence.

### 4. Debates

**Customer profile or persona.** Strategyzer's own staff argue that "a buyer persona might not be the right tool
for truly getting into your customer's shoes" [9], that "buyer personas aren't always an accurate collection of
customer segments, customer priorities, or customer learning" [9], and that the profile is "a much more actionable
tool for getting to know your customers" [9]. The book argues against the same tradition: "Traditional
psychodemographic profiles group consumers into categories that have the same socioeconomic characteristics" [25]
(PDF p.83). Nielsen Norman Group argues the opposite way. Laubheimer answers "calls in some corners to abandon
personas" [13], says "Personas and Jobs-to-Be-Done Are Compatible" [13], and blames weak personas that are really
"personas (really, marketing segments being masqueraded as personas)" [13]. Both camps agree that demographic-only
personas are weak. They disagree on whether a well-built persona already does the profile's job. Strategyzer's
post attacks the sales and marketing buyer persona [9]; NN/g defends the UX persona [13]. The two may be arguing
about different documents. Confidence: medium on the camps, each resting on one page.

**Strategyzer's customer jobs or jobs-to-be-done as others frame it.** The book says the jobs idea was
"developed independently by several business thinkers" [25] (PDF p.40), and the canvas counts social and
emotional jobs as jobs (PDF p.40) [25]. Ulwick's method draws the line elsewhere: "we do not define a market around
an emotional job" [12]. He defines a market as "a group of people and the job they are trying to get done" [12],
and warns that "The most common mistake is to define a market around the purchase decision maker" [12]. Ulwick's
page never names the canvas, so this contrast is the debates write-up's construction from his general page and the
canvas's own text. Whether the canvas's pains and gains correspond to Ulwick's desired outcomes was not
established. The jobs-as-progress camp of Christensen, Moesta and Klement was seen only in search summaries, and
no text was found in which any of them addresses the canvas, so this log assigns them no position on it.
Confidence: medium on Ulwick's contrast, none on the progress camp.

**Start from assumptions, or from interviews.** The book allows a belief-first profile: "it is not mandatory to
start with preexisting customer knowledge" [25] (PDF p.46). Strategyzer's posts ask for evidence before solutions.
Osterwalder: "never lead with the solution during customer interviews" [22]. Bostelaar separates "what customers
say and what customers do" [21] and advises "Gather quantitative answers." [21]. Etiemble allows a start from an
existing asset: "you don't always have to start with the customer, but you always have to end with the customer"
[11]. Thomson treats the canvas as hypothesis work: "A value proposition canvas can be a great place to begin the
process of identifying and validating your assumptions" [14]. Blank frames the canvas as a way to set out the
hypotheses that Customer Development then tests [15]; his page has no Quotable line, so it is paraphrased. Three
camps can be named: discovery first, hypothesis first and then test, and asset first. They differ in emphasis, and
no source says a canvas must be refused for lacking evidence. Confidence: medium.

**Published critiques.**

- **Filling the profile through the offer.** The canvas's steward names the risk itself: "they immediately start
  listing only the jobs, pains, and gains that they see their value proposition resolving" [10]. Garner prescribes
  "Proceed like an anthropologist" [10] and the "Five Whys" [10]. Strategyzer treats this as user error; no source
  read argues it is a design flaw.
- **Weak grounding in customer behaviour.** Thomson argues "The customer side isn't grounded enough in behavioural
  psychology or customer behaviour research" [14]. His critique dates from 2013, before the book, and may not
  apply to the 2014 canvas. Garner's line that the profile circle "contains only things that can be observed about
  a customer segment" [10] reads as a partial answer.
- **Competitors and the status quo.** Thomson's own template adds a Substitutes box, on the reasoning that "if it
  isn't better than the existing solutions then you don't have a real-world value proposition" [14]. No source read
  says in so many words that the canvas ignores competitors. The book's index points to a passage on customer
  context that the debates write-up did not read.
- **Platforms.** Belleflamme and Neysen argue that existing value-proposition frameworks fail "as they miss the
  specificities of platform-based business models" [16]; only the abstract was read. The work was later published
  as a peer-reviewed article [17].
- **Empirical scrutiny.** No peer-reviewed test of the canvas itself was found. A search lead claiming that no
  systematic studies exist could not be opened, so this log does not report it as a finding.

### 5. Relationships

**The Business Model Canvas: first-party and strong.** The canvas zooms into two of the Business Model Canvas's
blocks [2], [25] (PDF p.16) and is "like a plug-in tool to the Business Model Canvas" [2]. Osterwalder adds: "The
tools work best in combination. One does not replace the other." [2]. The book uses both canvases together in its
testing phase: "Test all aspects of your Value Proposition and Business Model Canvases" [25] (PDF p.206). No source
says to keep them as separate documents; the separate bundle is ADR 0095's reasoning, resting on separate pages,
separate books and separate licences [2], [3]. Confidence: high.

**The user persona: Strategyzer's alternative, and the library's overlap.** Strategyzer presents the profile as an
alternative to a buyer persona [9], and Garner limits the profile to what can be observed about a segment [10], a
different unit from a named individual. NN/g's position makes the two compatible [13]. Microsoft's course lists a
persona and the canvas as separate steps in one sequence: "Create a basic customer persona to help you understand
the needs of your target customers." [20]. No source says which comes first. The relationships write-up's word
search of the book found no use of the word persona. Confidence: medium; the library's line that the two
overlap is its own reasoning.

**Experiment design: the book supports the link.** Canvases drive the testing phase: "Start with the Value
Proposition and Business Model Canvases to define the critical hypotheses" [25] (PDF p.213), and "Your canvases
will radically change and constantly evolve during this phase while you test every critical hypothesis" [25] (PDF
p.211). The book then hands each test to a separate tool: "Structure all of your experiments with this simple Test
Card" [25] (PDF p.232). The Test Card is a card, not this canvas, and not a document this library ships. Microsoft's
course points the same way: "Aim to run multiple low-fidelity experiments before you commit to building your
product." [20]. Confidence: high that the canvas feeds tests; the successor named in the spec is the library's
POSITION.

**The Lean Canvas and the Lean UX Canvas: no source compares them.** Maurya's Lean Canvas is his adaptation of the
Business Model Canvas: "I chose to work within the existing layout constraints to attribute the work back to Alex
Osterwalder" [18], and its Problem box "is intended to capture the top problems customers face in their
environments" [18]. His page never mentions the Value Proposition Canvas [18]. Gothelf's Lean UX Canvas is "a
facilitation tool for cross-functional teams designed to create a customer-centric conversation about the work the
team is doing" [19], and his page mentions neither the Value Proposition Canvas nor the Business Model Canvas
[19]. The Lean Canvas shares an ancestor, the Business Model Canvas, with this canvas [18], [2]; no source read
links the Lean UX Canvas to it at all. Confidence: high on the absence, within the pages read.

**Problem statement, design brief and PRD: no source.** No source read places the canvas beside a problem
statement, a design brief or a PRD, and the book mentions none of them. Every boundary in the spec's table with
those bundles is the library's own reasoning, and the successors ADR 0095 names, `experiment-design-doc` while fit
is in doubt and `design-brief` or the PRD once the team commits, are its POSITION.

### 6. The gap question: candidates, routed under decision procedure 12

No source read publishes a scored rubric for reviewing a filled canvas, or annotated good and weak filled canvases
beyond the book's own example (PDF pp.72 to 73) [25]. The candidates below come from Strategyzer's posts, the book
and one outside course, so they are practitioner consensus, not tested practice. Each is routed as decision
procedure 12 requires. None adds a section by itself; most become guide rubric rows.

1. **One segment per canvas.** Garner names mixing segments as a mistake, because "each distinct customer segment
   has different jobs, pains, and gains" [10], and Microsoft's course says "create a Value Proposition Canvas
   for each segment" [23]. **Routing: a quality property, so a guide rubric row**, already homed by section 1,
   Customer Segment. A guidance line can add the book's per-role advice for business-to-business cases [25].
2. **Ranked jobs, pains and gains.** The book calls ranking essential [25] (PDF p.48) and gives a rule for each
   area [25] (PDF pp.49, 65). Microsoft's course prioritizes pains by severity and frequency, favouring a product
   that "relieves a severe, frequent pain" [23]. **Routing: absorbed by sections 2 to 4**, which the spec already ranks, **plus a rubric
   row** that the order is stated and says whether it was tested. The book also ranks the value map [25] (PDF
   p.65), which the spec's sections 5 to 7 do not ask for; a guidance line can carry it.
3. **Deliberate scope.** "Great value proposition creators often focus on only few jobs, pains, and gains" [25]
   (PDF p.128); "You must make deliberate tradeoffs" [10]; and "Don't worry if you haven't checked all pains" [25]
   (PDF p.75). **Routing: absorbed by section 8, Fit**, whose spec wording already covers what is not answered,
   **plus a rubric row** that the unaddressed items are named, not hidden.
4. **Fit marked item by item, orphans flagged.** The book's filled example marks fit item by item (PDF pp.72 to 73,
   paraphrase), and a reliever or creator that fits nothing "may not be creating customer value" [25] (PDF p.75).
   **Routing: absorbed by section 8, plus a rubric row** that every pain reliever and gain creator points at a
   ranked profile item or is flagged.
5. **Evidence status per item, and fit labelled as unproven.** Problem-solution fit "exists mainly on paper" [25]
   (PDF p.77); "Realize that evidence trumps opinion" [25] (PDF p.208); a fresh canvas is a "set of untested
   hypotheses" [23]; and "Fit is a claim until customers confirm it." [4]. Bostelaar asks for evidence of what
   customers do as well as say [21]. **Routing: absorbed by section 9, What to Test Next**, which stays the
   library's POSITION under clause E2, **plus a rubric row** that each profile item says what it rests on. A
   per-item evidence column would be a new element; no source read publishes a canvas with one, so it would need
   E2 labelling and the maintainer's ruling, and it is not proposed here. The book permits a first fill from belief
   [25] (PDF p.46), so evidence per item is a property of a strong canvas, not a precondition of filling one.
6. **The profile written apart from the offer, and not only functional jobs.** Garner names listing only what the
   team's offer resolves as a mistake [10], and warns that teams who "label their customer" jobs often find almost
   all of them functional [10]. The book's line on control separates the sides [25] (PDF p.66). **Routing: a
   quality property, so a rubric row**, with a guidance line in section 2.
7. **What the segment does today.** Thomson's Substitutes box [14] asks what a customer would otherwise use. As a
   section, E1 would rest on one practitioner's pre-2014 variant, and E3 names a better home: the
   `competitive-analysis` bundle. **Routing: a guidance line in Customer Jobs or Pains, and a boundary pointer to
   `competitive-analysis`.** Confidence: low as a gap claim about this canvas.
8. **Null results.** No source read asks a canvas to carry a date, an owner or a version history, and the book's
   blank canvas carries no such field [25] (PDF p.27). The template's frontmatter dates are library convention, not
   a claim about the canvas. No empirical study tests whether canvas quality predicts outcomes. Nothing was found
   that the bundle should add as a section of its own.

## Claims flagged contested or time-bound

- **The copyright holder named for the canvas.** The book's canvas figure on PDF p.27 carries a copyright line
  naming Business Model Foundry AG [25]. The current usage page names Strategyzer AG as the copyright holder [3],
  and the canvas page's footer reads "Copyright 2026 - Strategyzer AG" [4]. No page read explains the difference.
  It may be a successor company or a change of name; no source says which.
- **Who made the canvas.** The January 2012 post presents the prototype as Osterwalder's own work [1]; the launch
  post says he came up with it together with Pigneur and Smith [2]; the book lists four authors [25]. These agree in
  substance and differ in emphasis.
- **The name Value Proposition Designer.** It appears in the launch post's URL slug [2] and in Thomson's entry
  [14], and in no page body the origins write-up read. Unresolved.
- **Profile against persona.** Strategyzer says the profile is the better tool [9]; NN/g says good personas and
  jobs are compatible [13]. Each camp may be defending a different kind of persona.
- **Emotional and social jobs.** The canvas counts them [25] (PDF p.40); Ulwick defines no market around an
  emotional job [12].
- **Guessing as user error or design flaw.** Strategyzer treats it as user error [10]; Thomson finds the customer
  side under-grounded [14], writing about the pre-2014 canvas.
- **Assumptions or interviews first.** Discovery first, hypothesis first and asset first are all argued [11], [14],
  [15], [22], [25].
- **Jobs as activity or as progress.** Known only from search summaries for the progress camp; no position on the
  canvas is assigned to Christensen, Moesta or Klement.
- **Phase.** ADR 0095 places the canvas at `discover`, weighing DNV's use at the start of one application [26] and
  the book's end to the search phase [25] (PDF p.211). ADR 0095 also records the book's wider claim that its tools
  serve managing value propositions that already sell (PDF p.22), which a reader could weigh toward a standing
  instrument. This log did not re-read p.22.
- **Reliever and creator links.** The book says each pain reliever addresses pains or gains [25] (PDF p.62) and
  that both areas may touch both (PDF p.66, paraphrase). A template should not insist that a reliever links only to
  pains.
- **The pages are time-bound.** The canvas page sells playbooks beside the free template [4], and its terms and
  footer are as of 2026 [3], [4].

## Honest framing

This bundle maps one customer segment's ranked jobs, pains and gains against what one offer does about them, and
names the fit still to be confirmed. It is honest about six things.

- **No source measures that the canvas improves outcomes.** No empirical study of the canvas itself was found. The
  book's own fit stages say problem-solution fit "exists mainly on paper" [25] (PDF p.77), and the canvas page says
  "Fit is a claim until customers confirm it." [4]. The companion must not present a filled canvas as validated.
- **The software-team evidence rests on one named software team.** DNV's article [26] is the only first-hand
  software account, and it does not show a filled value map. A civic-tech team's half-canvas workshop [5] is the
  second named account.
- **Most of the structure comes from one publisher.** The element definitions, the types and the ranking rules are
  the book's [25], and most of the review criteria come from Strategyzer's own posts [10], [21], [22]. The
  outside voices on how to fill it are few: Microsoft's course [20], [23], the government page [6], a software
  consultancy [7], a UX agency's sales page [8], and the two named teams [5], [26].
- **Section 9 is the library's POSITION.** The practice it records, testing fit with customers, is the book's and
  Strategyzer's [4], [25]; the section is not.
- **The phase and the boundaries are argued, not sourced.** `discover`, the successors and every neighbour line
  except the Business Model Canvas are the library's reasoning [2], [25].
- **The permission question is deferred by the maintainer, not settled.** Strategyzer asks software makers to seek
  its permission [2], [3], and the request has not been made. The bundle lowers that risk by writing in its own
  words and crediting loudly; it does not remove it.

## Notes for the companion

**Facts the companion must carry.**

- The canvas began as a January 2012 prototype called the Customer Value Map v.0.8 [1], launched on 2012-08-29 with
  Pigneur and Smith [2], and was set out in *Value Proposition Design* (Wiley, 2014) by Osterwalder, Pigneur,
  Bernarda and Smith [25].
- It zooms into two blocks of the Business Model Canvas and does not replace it [2], [25] (PDF pp.16, 18).
- Two sides, six areas, one segment: customer jobs, pains and gains; products and services, pain relievers and gain
  creators [25] (PDF pp.31, 36, 37, 59, 61), with one canvas per segment [10], [23].
- The book's types: three job types plus supporting jobs from three roles, three kinds of pain, four kinds of gain
  [25] (PDF pp.40, 42, 44), all paraphrased.
- Ranking on both sides, with the three profile scales and one map scale [25] (PDF pp.48, 49, 65).
- The default fill order is profile, map, fit [25] (PDF p.31), and the book allows other starts [25] (PDF p.116),
  [11].
- Fit is marked item by item, and comes in three stages, the first of which is not yet proven [25] (PDF pp.74 to
  77).
- The canvas is revised while hypotheses are tested [25] (PDF p.211), [26].

**Hazards.**

- **Every guidance comment must be in the library's own words.** The book is "All rights reserved" [25] (PDF p.4),
  and Strategyzer keeps this canvas "under copyright" with usage guidelines [3]. Quote the book only in short,
  attributed phrases from the Quotable lines in [25]. The book's explanations, trigger-question lists and example
  text must not be adapted, as the structure write-up warns. Naming the six areas and the type names is how the
  spec lets the bundle name the elements; explaining them is the library's job.
- **The persona boundary.** The profile describes one segment [10]; a persona describes a person. Strategyzer
  frames the profile as an alternative to a buyer persona [9], and NN/g as compatible with a good persona [13]. The
  companion should name both camps and say the library draws on a persona as evidence for the profile, which no
  source prescribes or forbids [20].
- **The jobs-to-be-done debate.** Do not present the canvas's jobs as the definitive form of jobs-to-be-done. The
  book credits several thinkers [25] (PDF p.40), and Ulwick excludes emotional jobs from his market definition
  [12]. Attribute no view of the canvas to Christensen, Moesta or Klement.
- **The Test Card is a separate tool and must not be reproduced.** The book names it as the structure for each
  experiment [25] (PDF p.232). Section 9 may say that a test plan belongs elsewhere; it must not copy the card's
  fields or wording.
- **No fit score.** The book gives none [25]. A template that asks for a fit percentage invents a number.
- **Quote-form traps.** The scoreboard line [25] (PDF p.88) and the DNV jobs line [26] carry single quotes inside.
  The *Business Model Generation* cover phrase in [24] begins at "An amazing crowd of 470 practitioners from 45
  countries" [24]; the words in front of it on the cover are not a Quotable line.
- **Example reuse.** Before review, grep the template's GOOD and WEAK text for the example's nouns: `Recurring
  Analyst`, `lens`, `filter`, `dashboard`, `Saved Views`, `Meridian` and `Acme`.

**The section design.**

The spec rules nine sections in one size, `lean`, at `phase: discover`. The book's definitions are the anchors; the
guidance comments around them are the library's own words.

| # | Section | What it holds |
|---|---|---|
| 1 | Customer Segment | The one segment this canvas is for [25] (PDF p.37) |
| 2 | Customer Jobs | What the segment is trying to get done, ranked by importance [25] (PDF pp.40, 49) |
| 3 | Pains | "bad outcomes, risks, and obstacles related to customer jobs" [25] (PDF p.37), ranked by severity |
| 4 | Gains | "the outcomes customers want to achieve or the concrete benefits they are seeking" [25] (PDF p.37), ranked by relevance |
| 5 | Products and Services | What the offer is built from [25] (PDF p.57) |
| 6 | Pain Relievers | "how exactly your products and services alleviate specific customer pains" [25] (PDF p.59) |
| 7 | Gain Creators | "how your products and services create customer gains" [25] (PDF p.61) |
| 8 | Fit | Which pain relievers and gain creators answer which ranked jobs, pains and gains, and which do not [25] (PDF pp.74 to 75) |
| 9 | What to Test Next | The fit claims still unconfirmed, and how to test each. "Fit is a claim until customers confirm it." [4]. **The section is the library's POSITION**; the Test Card [25] (PDF p.232) is not reproduced |

The boundary table below is the spec's, and every line in it except the Business Model Canvas row is the library's
own reasoning, as section 5 of the Findings says.

| Neighbour | The line |
|---|---|
| `business-model-canvas` (ADR 0094) | Holds every segment and offer at one line each. This canvas zooms into one segment and one offer |
| `user-persona` | A researched portrait of a person. This canvas lists one segment's jobs, pains and gains, ranked, and maps an offer against them |
| `lean-ux-canvas` | Frames one initiative's outcomes and hypotheses. This canvas tests one offer's fit with one segment |
| `lean-canvas` | A whole new business model on one page. Its Problem and Unique Value Proposition boxes are one line each |
| `problem-statement` | Frames one problem and names no solution. This canvas carries an offer |
| `design-brief` | Hands off one chosen concept. This canvas weighs a concept's fit before that choice |
| `experiment-design-doc` | Plans one test. This canvas names the fit still to test; the experiment design takes it from there |

**The licence and permission.** The bundle's files are Apache-2.0, and its credit block states Strategyzer's
copyright in the canvas. The usage page sets out the terms the bundle works under. The Business Model Canvas is
Creative Commons, while "the Value Proposition Canvas under copyright" [3]. Credit goes to Strategyzer: the source
of "the Value Proposition Canvas is Strategyzer.com and Strategyzer AG" [3]. Including the canvas in software,
adapting it, or selling copies of it falls outside the guidelines, and for those "you must contact the copyright
holders, Strategyzer AG, for permission" [3]. The 2012 launch post said the same in an earlier form: the canvas was
free to use "as long as you are not a software company (the latter needs to license it from us)" [2]. Whether a
Markdown template served as a plugin and an MCP server counts as software or as an adaptation is not settled by
either page, and this log is not legal advice.

The maintainer ruled on 2026-12-01: "I will defer asking strategyzer for permission and move forward." The spec and
ADR 0095 read that ruling as follows, and the maintainer confirmed the reading at choice V1 the same day: the build
and the merge go ahead now, the request to Strategyzer is deferred rather than dropped, and the bundle is withdrawn
or rewritten if Strategyzer objects. The companion should say this plainly, in its own words, and should not
present the bundle as licensed or approved by Strategyzer.

**The credit block.** One design serves both Strategyzer canvases, and the spec sets it once. The website renders
each bundle's guide and only links the companion, so the guide carries the full block. Every file carries the
credit, as the table below shows.

| File | What it carries |
|---|---|
| Guide | The **Credit, and where to go deeper** block, between the title and When to use. This is the block the website shows |
| Companion | The same block, for readers on GitHub, between the opening line and section 1. Section 2, Origins and evolution, tells the canvas's story at full length |
| Template | The credit inside the opening comment block, as `lean-canvas` credits Maurya, plus a frontmatter field, `canvas_credit`, that survives the strip. The body stays headings, placeholders and tables |
| Example | The same `canvas_credit` field, filled |
| Research log | The two books as maintainer-supplied sources, cited by PDF page: [24] and [25] |

The two books, exactly as the spec gives them, verified there on 2026-12-01:

| Book | ISBN-13 | Amazon | Cover image (Open Library cover id) |
|---|---|---|---|
| Alexander Osterwalder and Yves Pigneur, *Business Model Generation: A Handbook for Visionaries, Game Changers, and Challengers* (Wiley, 2010) | 9780470876411 | <https://www.amazon.com/dp/0470876417> | <https://covers.openlibrary.org/b/id/15105941-M.jpg> |
| Alexander Osterwalder, Yves Pigneur, Gregory Bernarda and Alan Smith, *Value Proposition Design: How to Create Products and Services Customers Want* (Wiley, 2014) | 9781118968055 | <https://www.amazon.com/dp/1118968050> | <https://covers.openlibrary.org/b/id/10196731-M.jpg> |

The block uses Markdown image syntax inside each Amazon link, and no raw HTML tag, because a tag would break the MDX
page the site generator builds from the guide. The block's shape, from the spec, with the opening sentence left for
the build to write for this canvas:

```markdown
> **Credit, and where to go deeper.** (The build writes the opening: who created the Value Proposition Canvas,
> that Strategyzer publishes it, and that it is Strategyzer AG's copyright, then what each book teaches.)
>
> [![Cover of Business Model Generation](https://covers.openlibrary.org/b/id/15105941-M.jpg)](https://www.amazon.com/dp/0470876417)
> [![Cover of Value Proposition Design](https://covers.openlibrary.org/b/id/10196731-M.jpg)](https://www.amazon.com/dp/1118968050)
>
> Cover images from [Open Library](https://openlibrary.org/isbn/9780470876411). This library is not affiliated
> with or endorsed by Strategyzer AG, and these are not affiliate links.
```

The covers are hot-linked by cover id, never committed, because a cover is the publisher's art and Open Library's
Covers API limits other kinds of access by rate; the block gives Open Library the courtesy link it asks for. **One
gap in the spec:** its prose says the block links each book's Open Library page, but its shape prints only the
*Business Model Generation* page, `https://openlibrary.org/isbn/9780470876411`. The spec gives no Open Library page
URL for *Value Proposition Design*. *(Dated note, 2026-12-01: the main loop opened
`https://openlibrary.org/isbn/9781118968055`; it redirects to the book's Open Library record, whose title matches and
whose cover id is 10196731, the id the spec's cover URL uses. The block may link it beside the first book's page.)*

The block must say the disclaimer exactly: this library is not affiliated with or endorsed by Strategyzer AG, and
these are not affiliate links. **Exciting means enthusiastic and true.** The block says plainly why a reader should
get each book, in terms of what it teaches that a template cannot, and every such claim is a logged, attributed
quotation. **What the disclosure must not do:** use Strategyzer's logo or the canvas's graphic layout; imply that
Strategyzer reviewed or approved the bundle; use affiliate tags; claim sales, influence or rankings that no logged
source supports; or say the canvas or the books are proven to work.

The facts this bundle's opening sentence and book lines may rest on are these. The canvas was created by
Osterwalder: "So I came up with the Value Proposition Canvas together with Yves Pigneur and Alan Smith." [2].
Strategyzer publishes it, "Free to download and share with your team" [4], at
`https://www.strategyzer.com/library/the-value-proposition-canvas`. Credit goes to Strategyzer.com and Strategyzer AG
[3]. *Value Proposition Design* is the "Sequel to Business Model Generation" [25] (PDF p.12). What it teaches that a
template cannot is its testing material, quotable in short: "Start with the Value Proposition and Business Model
Canvases to define the critical hypotheses" [25] (PDF p.213), "Realize that evidence trumps opinion" [25] (PDF
p.208), and the three stages of fit, "Fit happens in three stages." [25] (PDF p.76). *Business Model Generation*
sets out the "nine basic building blocks" [24] (PDF p.21), two of which this canvas zooms into, and its cover
credits "An amazing crowd of 470 practitioners from 45 countries" [24] (PDF p.1). For this bundle the canvas is credited to
Strategyzer and to the book's four authors [25].

**The example.** The spec rules a canvas for the **Recurring Analyst** segment against the candidate offer that the
design brief later chooses: naming, saving and reopening a dashboard's lens. The offer carries a working name,
because before the brief it has no settled one. The example is dated late May 2026, after the 2026-05 Reporting
friction study and before the design brief, which is last updated 2026-06-01. It cites neither the design brief nor
the PRD. It draws on the persona's Pains and Barriers without contradicting them. It contradicts none of the
candidates the design brief's "The Chosen Concept" section weighs. Its Fit section leaves at least one claim
unconfirmed, and What to Test Next names the test. The facts it must stay consistent with, by file and line:

- **The window.** The readout, `templates/user-research-report/user-research-report_example.md`, is dated
  2026-05-27 (line 7), and the sessions ran 2026-05-04 to 2026-05-15 (line 78). The design brief,
  `templates/design-brief/design-brief_example.md`, is dated 2026-06-01 (line 7), and the PRD 2026-06-12. A canvas
  that cites the readout as existing therefore falls between 2026-05-27 and 2026-05-31. That window is this log's
  inference from the two dates.
- **The persona's Pains and Barriers**, `templates/user-persona/user-persona_example.md` lines 61 to 63, dated
  2026-01-05 (line 8): the dashboard opens to the company-wide default view every time, costing 5 to 10 minutes,
  with 34 support tickets in six months (line 61); a question the dashboard cannot answer waits on a data analyst,
  raised by 8 of 12 (line 62); and the trend chart's two lines print in the same shade of blue, named by 2 of 12,
  one a colorblind hub lead (line 63). The persona defines the Recurring Analyst by cadence, as someone who cannot
  write a query (lines 43 to 47), and opening the dashboard 3 to 4 times a week (line 70). A save-and-reopen offer
  answers the first pain only; the other two are natural unaddressed items for the Fit section.
- **The readout's findings.** Re-filtering was the most frequent repeated action, ahead of export and share (line
  90); 9 of 12 rebuild filters by hand several times a day (line 91); 3 of 12 keep a personal text file of their
  usual filters, which no teammate can reach (line 92); and analysts used the filter controls without help, so the
  trouble was remembering which filters to set, not setting them (line 93). Two questions stayed open: whether the
  cost differs by how often an analyst opens the dashboard, and how many team leads want one agreed view (lines 119
  to 120). The canvas must not answer either as settled.
- **The design brief's candidates.** The Chosen Concept section (lines 68 to 91) sets aside silently restoring
  each analyst's last-used filters (lines 70 to 74) and encoding filter state in a shareable link, because
  dashboards carry no filter state in their URLs (lines 74 to 77). It chooses naming, saving and reopening a lens
  of filters, date range and visible columns, shareable with a teammate (lines 78 to 79), and leaves out scheduled
  delivery, a lens across dashboards, and changing what a dashboard measures (lines 85 to 91). Per-user preferences
  storage shipped in Q1 (line 37). Its open questions, who owns a shared lens and what happens when the dashboard
  changes (lines 103 to 106), and its assumption that analysts will name their own lenses (lines 107 to 109) must
  not be settled by an earlier canvas. That assumption is a natural unconfirmed fit claim for section 9.
- **The Team Lead.** The brief says the Team Lead is Priya Nair's own naming of a second audience, with no persona
  (lines 52 to 56 and 60 to 61). The canvas has one segment, the Recurring Analyst; it must not treat the Team Lead
  as a researched segment.

The example also meets six tensions in the existing examples. The drafter must not smooth them over, and must
report each one.

- `design-brief_example.md` lines 42 to 44 say the brief is the first document to frame this friction, and the
  readout's note, lines 22 to 24, says the brief of 2026-06-01 first frames a concept from these findings. A late-May
  canvas that maps a candidate offer sits awkwardly against both lines. The spec ruled the example anyway; the
  drafter should keep the canvas's offer a candidate, not a chosen concept, must not claim to be the first to frame
  the friction, and should report the tension. The landing decides whether the brief's line needs a dated note.
- The spec's premise that the offer has no settled name before the brief sits against two earlier examples that
  already use the name Saved Views: the roadmap (`product-roadmap_example.md` line 49, dated 2026-02-11) and the
  competitive analysis (`competitive-analysis_example.md` line 174, dated 2026-03-12). A working name that differs
  from Saved Views may read as a contradiction. *(Resolved by the main loop, 2026-12-01: the canvas uses the
  roadmap's own item name, Saved Views, as its working name and says so, citing the roadmap. The roadmap names a
  planned item; it does not settle the concept, which the design brief still chooses later, so the canvas keeps the
  offer a candidate. This stays inside ruled choice V5, which fixes the segment and the candidate, not the name.)*
- The persona's workaround is a personal spreadsheet, described by 6 of 12 in the November and December 2025
  interviews (`user-persona_example.md` line 71). The readout's workaround is a personal text file, kept by 3 of
  12 in May 2026 (line 92). They are different studies with different samples; the canvas must keep each count
  with its own study.
- The readout's note says "four other shipped examples" cite the study (lines 17 to 21). If the canvas cites the
  readout, that count goes stale, and the landing should update it.
- The readout calls the persona's research "The January user persona interviews" (line 48), while the persona
  dates its interviews to November and December 2025 (lines 42 and 90 to 91). The canvas should date the persona's
  evidence as the persona does, and the mismatch is for the maintainer, not this build.
- A `business-model-canvas` bundle will exist by the time this one is drafted. The example may link
  `../business-model-canvas/business-model-canvas_example.md` only if that example is dated before this canvas.
  *(Checked 2026-12-01: that example is dated 2026-03-16, so a late-May canvas may link it, and should, as the
  business model whose Value Propositions and Customer Segments blocks this canvas zooms into.)*

## Sources

### Origins: a prototype, a launch post and a book

**[1] Dr. Alex Osterwalder (Strategyzer), 'The Customer Value Map v.0.8 - now called The Value Proposition Canvas', blog post dated January 10, 2012.** primary. **fetched-and-verified.**
`https://www.strategyzer.com/library/the-customer-value-map-v-0-8-now-called-value-proposition-canvas`
Supports: The canvas began as a prototype 'Customer Value Map v.0.8' in January 2012, conceived as a visual jobs-to-be-done plug-in for the Business Model Canvas, a mash-up of several named approaches, after a conversation with Mark Johnson
Quotable: "The result is a prototype conceptual tool, now called Value Proposition Canvas."
Quotable: "The result of my endeavor is a prototype conceptual tool, the Customer Value Map v.0.8."
Quotable: "the result turned out to become a mash-up of several approaches from various different thinkers."
Quotable: "The JOBS Canvas would be like a plug-in that complements the Business Model Canvas."

**[2] Dr. Alex Osterwalder (Strategyzer), 'Achieve product-market fit with our brand-new Value Proposition Canvas', blog post dated August 29, 2012.** primary. **fetched-and-verified.**
`https://www.strategyzer.com/library/achieve-product-market-fit-with-our-brand-new-value-proposition-designer-canvas`
Supports: August 2012 public launch of the canvas by Osterwalder with Yves Pigneur and Alan Smith; relation to the Business Model Canvas (zooms into two of nine blocks); poster and methodology copyrighted, free for entrepreneurs, consultants and executives, software companies must license; The canvas's inventor says it is a plug-in to the Business Model Canvas, zooms in on two of its nine blocks (Value Proposition and Customer Segment), works in combination with it without replacing it, and is meant to be combined with testing under Customer Development and Lean Startup. Read in full from the cached raw text
Quotable: "So I came up with the Value Proposition Canvas together with Yves Pigneur and Alan Smith."
Quotable: "The Value Proposition Canvas is like a plug-in tool to the Business Model Canvas."
Quotable: "The Value Proposition Canvas zooms in on two of those building blocks, the Value Proposition and the Customer Segment"
Quotable: "Contrary to the Canvas, the Value Proposition Canvas poster and methodology is copyrighted."
Quotable: "as long as you are not a software company (the latter needs to license it from us)"
Quotable: "The Value Proposition Canvas is like a plug-in tool to the"
Quotable: "The tools work best in combination. One does not replace the other."
Quotable: "Using the Value Proposition Canvas as a thinking and design tool is only a start."

**[3] Strategyzer AG, 'Usage of our tools' (legal page).** primary. **fetched-and-verified.**
`https://www.strategyzer.com/legal/usage-of-our-tools`
Supports: Licence terms: the Business Model Canvas is Creative Commons; the Value Proposition Canvas is under copyright with usage guidelines; credit to Strategyzer.com and Strategyzer AG required; software inclusion, adaptation in software or selling the canvas requires Strategyzer AG's permission
Quotable: "the Business Model Canvas was released under Creative Commons and the Value Proposition Canvas under copyright"
Quotable: "the Value Proposition Canvas is Strategyzer.com and Strategyzer AG"
Quotable: "you must contact the copyright holders, Strategyzer AG, for permission"

**[4] Strategyzer, 'The Value Proposition Canvas' (strategyzer.com library page, cached 2026-11-30).** vendor. **fetched-and-verified.**
`https://www.strategyzer.com/library/the-value-proposition-canvas`
Supports: How Strategyzer describes the canvas today: customer profile of one segment (jobs, pains, gains), value side (offer, pains relieved, gains created), and fit treated as a claim to be tested against evidence. The page is a marketing and download page; it gives no element-level detail and no ranking scales; Current Strategyzer framing of the canvas: official template, free to download and share with a team, sold alongside a playbook subscription; footer shows 'Copyright 2026 - Strategyzer AG' and a Copyright & IP Policy link. Contains no history or dates for the canvas
Quotable: "Fit is a claim until customers confirm it."
Quotable: "Describe one customer segment: the jobs they are trying to get done, the pains they hit along the way, and the gains they are after."
Quotable: "List what you offer, then name the pains it relieves and the gains it creates."
Quotable: "Free to download and share with your team"
Quotable: "Copyright 2026 - Strategyzer AG"

### Practice: who fills the canvas, from what evidence

**[5] Zola McAdie (Code for Canada), Sprint Zero Value Proposition Analysis, Code for Canada x OMAFRA project updates, 20 March 2020.** practitioner. **fetched-and-verified.**
`https://code-for-canada.github.io/omafra-updates/documents/sprint-zero-value-prop`
Supports: A named civic-tech team (Code for Canada, working with the Ontario agricultural ministry) running the canvas as a facilitated group exercise with its own team members and stakeholders, using only the customer half (jobs, gains, pains), then synthesising themes across groups
Quotable: "we focused on the half of the value proposition canvas that identifies user Jobs, Gains, and Pains"
Quotable: "how our team members and stakeholders conceptualized the work our users need to do"
Quotable: "(Jobs) What does the user need to do?"
Quotable: "(Pains) What makes this hard?"
Quotable: "A few themes emerged when we looked at all of the Value Proposition Canvases completed by our participants"

**[6] Victorian Government (vic.gov.au), Value proposition (design-methods page), updated 5 July 2023.** practitioner. **fetched-and-verified.**
`https://www.vic.gov.au/value-proposition`
Supports: A government publisher's guidance on when to use a value proposition (after research, per market segment, or to test desirability) and its recommendation to use the canvas; also a stated limit on what a value proposition predicts
Quotable: "You have completed research and need to describe current user needs"
Quotable: "Use the value proposition canvas"
Quotable: "Perfect predictions of user behaviour"

**[7] Netguru (software development company), How the Value Proposition Canvas Can Help Achieve Product-Market Fit?.** vendor. **fetched-and-verified.**
`https://www.netguru.com/blog/value-proposition-canvas`
Supports: A software consultancy's guidance (not an account of its own project) on who uses the canvas (product managers, designers), when (new product, new segment, product-market fit tests), and that the canvas is a set of assumptions to be validated by interviews and usability tests and then revised
Quotable: "These are still assumptions."
Quotable: "user interviews, usability tests, mockups etc."
Quotable: "revisit their value proposition canvas when new value propositions and customer segments surface"

**[8] Hike One (digital product design agency), Value proposition canvas workshop (service page).** vendor. **fetched-and-verified.**
`https://hike.one/topics/value-proposition-canvas-workshop`
Supports: A UX agency's workshop outline: identify and map jobs, pains and gains, prioritise, map the offering, find gaps, make a plan, and close with a value proposition statement. A sales page, so it shows the agency's method, not a client's results
Quotable: "Prioritise needs"
Quotable: "Identify gaps between prioritised needs and your own offering"

### Debates: profiles, personas, jobs and guesswork

**[9] Kurt Bostelaar, 'The difference between Customer Profiles & Buyer Personas' (Strategyzer, 2016-03-21).** vendor. **fetched-and-verified.**
`https://strategyzer.com/library/the-difference-between-customer`
Supports: Strategyzer positions the Customer Profile as an alternative to a buyer persona, not an input to it. The page's comparison table did not survive extraction, so the table's content is unread; Strategyzer's own position that the Customer Profile is a better evidence-gathering tool than a buyer persona, especially for new value propositions. The comparison table in the post is an image and was not readable as text
Quotable: "a buyer persona might not be the right tool for truly getting into your customer"
Quotable: "a much more actionable tool for getting to know your customers"
Quotable: "a buyer persona might not be the right tool for truly getting into your customer’s shoes"
Quotable: "buyer personas aren’t always an accurate collection of customer segments, customer priorities, or customer learning"

**[10] Benson Garner (Strategyzer), 5 common mistakes to avoid when using the Value Proposition Canvas, 2015-02-19.** vendor. **fetched-and-verified.**
`https://strategyzer.com/library/5-common-mistakes-to-avoid-when-using-the-value-proposition-canvas`
Supports: Review-style criteria from the method owner: one segment per canvas, a customer profile built apart from the offer, jobs labelled functional/social/emotional, and deliberate tradeoffs on which jobs/pains/gains are addressed; One canvas covers one customer segment; the Customer Profile holds only what can be observed about a segment and the Value Map what the team controls. Bears on the boundary with user-persona; The canvas's own steward names guessing risks: filling the profile through the lens of your own proposition, mixing segments, functional-only jobs. Also states the profile holds only what can be observed about a segment
Quotable: "You must make deliberate tradeoffs"
Quotable: "label their customer"
Quotable: "Five Whys"
Quotable: "This circle contains only things that can be observed about a customer segment"
Quotable: "each distinct customer segment has different jobs, pains, and gains"
Quotable: "they immediately start listing only the jobs, pains, and gains that they see their value proposition resolving"
Quotable: "Proceed like an anthropologist"

**[11] Frederic Etiemble (Strategyzer), Starting with the customer, 3 July 2019.** vendor. **fetched-and-verified.**
`https://www.strategyzer.com/library/starting-with-the-customer`
Supports: Strategyzer's position on assumptions versus interviews: you may start from the value map (an existing asset) rather than the customer, but must end with validation against the customer. Also notes the corporate norm of very many interviews before funding
Quotable: "you don’t always have to start with the customer, but you always have to end with the customer"

**[12] Tony Ulwick (Strategyn), Bring Markets Into Perfect Focus by Defining Them Around the Customer's Job-To-Be-Done, 12 July 2016.** practitioner. **fetched-and-verified.**
`https://strategyn.com/bring-markets-perfect-focus-defining-around-customers-job-done/`
Supports: Ulwick's jobs-as-activity position: a market is a group of people plus a functional job; the job executor, not the buyer, is the unit; no market is defined around an emotional job; the job is found by interviewing job executors. Contrasts with the canvas's functional, social and emotional jobs, and with its mix of buyer and user roles
Quotable: "we do not define a market around an emotional job"
Quotable: "The most common mistake is to define a market around the purchase decision maker"
Quotable: "a group of people and the job they are trying to get done"

**[13] Page Laubheimer (Nielsen Norman Group), Personas vs. Jobs-to-Be-Done, 6 August 2017.** practitioner. **fetched-and-verified.**
`https://www.nngroup.com/articles/personas-jobs-be-done/`
Supports: Third camp in the persona versus job debate: personas and JTBD are compatible; good personas carry goals comparable to jobs; JTBD does not promote empathy; one persona can hire a product for different jobs. Cache entry was stale so the page was re-fetched and re-stored
Quotable: "calls in some corners to abandon personas"
Quotable: "personas (really, marketing segments being masqueraded as personas)"
Quotable: "Personas and Jobs-to-Be-Done Are Compatible"

**[14] Peter J. Thomson, Value Proposition Canvas Template, posted 11 November 2013 (updated later).** practitioner. **fetched-and-verified.**
`https://www.peterjthomson.com/?p=2538`
Supports: A named practitioner critique of the Osterwalder canvas (the 2012 Value Proposition Designer): the customer side is not grounded in behavioural psychology; adds a Substitutes box covering existing behaviour and inertia (the competitor and context gap); still treats the canvas as a place to identify and validate assumptions. Written about the pre-2014 version
Quotable: "The customer side isn’t grounded enough in behavioural psychology or customer behaviour research"
Quotable: "if it isn’t better than the existing solutions then you don’t have a real-world value proposition"
Quotable: "A value proposition canvas can be a great place to begin the process of identifying and validating your assumptions"

**[15] Steve Blank, The Business Model Canvas Gets Even Better - Value Proposition Design, 24 October 2014.** practitioner. **fetched-and-verified.**
`https://steveblank.com/2014/10/24/17577/`
Supports: Blank frames the canvas as a hypothesis-framing tool that Customer Development must test, which places the canvas on the interview side of the assumptions debate. A reader comment on the page calls the tools unnecessarily complex and not mindful of Ries and Trout's positioning principles (a comment, not Blank's view)

**[16] Paul Belleflamme and Nicolas Neysen, A multisided value proposition canvas (CORE discussion paper 2020/028, RePEc/IDEAS listing).** primary. **fetched-and-verified.**
`https://ideas.repec.org/p/cor/louvco/2020028.html`
Supports: Academic critique by abstract only: existing value-proposition frameworks miss the specificities of platform business models. Only the abstract was read, not the paper body
Quotable: "as they miss the specificities of platform-based business models"

**[17] ORBi (University of Liege) record: Belleflamme and Neysen, A Multisided Value Proposition Canvas for Online Platforms, Journal of Business Ecosystems 2(1), 2021.** primary. **fetched-and-verified.**
`https://orbi.uliege.be/handle/2268/254671`
Supports: Bibliographic record only: the 2020 working paper was later published as a peer-reviewed article. The full text is a 'request a copy' preprint and was not read

### Relationships: the neighbours in this library

**[18] Ash Maurya, 'Why Lean Canvas versus Business Model Canvas' (LEANSpark, originally 2015).** primary. **fetched-and-verified.**
`https://leanspark.leanstack.com/learn/why-lean-canvas-versus-business-model-canvas/`
Supports: Lean Canvas is Maurya's adaptation of the Business Model Canvas (four boxes swapped), made for entrepreneurs documenting business model hypotheses; it keeps Problem separate from the UVP. The page never mentions the Value Proposition Canvas
Quotable: "I chose to work within the existing layout constraints to attribute the work back to Alex Osterwalder"
Quotable: "The Problem box is intended to capture the top problems customers face in their environments"

**[19] Jeff Gothelf, 'Lean UX Canvas V2' (jeffgothelf.com).** primary. **fetched-and-verified.**
`https://jeffgothelf.com/blog/leanuxcanvas-v2/`
Supports: Describes the Lean UX Canvas as a facilitation tool for a team's hypotheses, with Users (personas), hypotheses, and a 'what to learn first' box. It never mentions the Value Proposition Canvas, Strategyzer or the Business Model Canvas. Cached fresh this session
Quotable: "a facilitation tool for cross-functional teams designed to create a customer-centric conversation about the work the team is doing"

**[20] Microsoft Learn, 'Summary' of the validate-idea module (Learn for Startups, 2025).** vendor. **fetched-and-verified.**
`https://learn.microsoft.com/en-us/training/modules/validate-idea/7-summary`
Supports: An outside course that names the Value Proposition Canvas, the Lean Canvas, a basic customer persona and multiple low-fidelity experiments as separate tools in one validation sequence. It supports co-use, not any boundary rule
Quotable: "Create a basic customer persona to help you understand the needs of your target customers."
Quotable: "Aim to run multiple low-fidelity experiments before you commit to building your product."

### Gaps: what a six-area fill leaves unasked

**[21] Kurt Bostelaar (Strategyzer), How to capture Customer Jobs, Pains, & Gains that aren't subjective, 2016-07-25.** vendor. **fetched-and-verified.**
`https://www.strategyzer.com/library/how-to-capture-customer-jobs-pains-gains-that-arent-subjective`
Supports: Profile items should rest on evidence of what customers say and do, not on the team's impressions; says vs does distinction; quantities and concrete instances
Quotable: "Gather quantitative answers."
Quotable: "what customers say and what customers do"

**[22] Dr. Alex Osterwalder (Strategyzer), "Problem" vs solution in customer interviews, 2018-01-17.** primary. **fetched-and-verified.**
`https://www.strategyzer.com/library/problem-vs-solution-in-customer-interviews`
Supports: Jobs, pains and gains should be tested with evidence before the solution is; otherwise a rejected solution cannot be told apart from an irrelevant problem
Quotable: "never lead with the solution during customer interviews"

**[23] Microsoft Learn, Validate your idea: Articulate your idea (training module unit 2).** vendor. **fetched-and-verified.**
`https://learn.microsoft.com/en-us/training/modules/validate-idea/2-articulate-idea`
Supports: An independent teaching source that treats a filled canvas as untested hypotheses, prioritizes pains by severity and frequency, and says to make one canvas per segment
Quotable: "set of untested hypotheses"
Quotable: "relieves a severe, frequent pain"
Quotable: "create a Value Proposition Canvas for each segment"

### Books and pages read from the maintainer's own copies

**[24] Alexander Osterwalder and Yves Pigneur - Business Model Generation: A Handbook for Visionaries, Game Changers, and Challengers (John Wiley & Sons, 2010), ISBN 9780470876411.** primary (book). **fetched-and-verified, read from the maintainer's own copy on 2026-12-01.**
No URL: a copyrighted book ("All rights reserved", PDF p.4), read from the maintainer's own copy, cited by PDF page. A bookseller link would imply a retrieval that did not happen, and the text is never committed. The guide's credit block links the book's Amazon page for readers, which is not where this entry was read.
Supports: The canvas's own source. The nine building blocks, each block's lead question and its sub-types, the blank canvas, the book's account of its co-creation, its process and assessment chapters, and its own claims about what the canvas is for. Each quotation below passed a fold-and-match check against the extracted text on the PDF page given in the Pages line. The guidance comments of this bundle must not adapt the book's wording.
Pages, in the order of the Quotable lines: p.1, p.4, p.21.
Quotable: "An amazing crowd of 470 practitioners from 45 countries"
Quotable: "All rights reserved."
Quotable: "nine basic building blocks"

**[25] Alexander Osterwalder, Yves Pigneur, Gregory Bernarda and Alan Smith - Value Proposition Design: How to Create Products and Services Customers Want (John Wiley & Sons, 2014), ISBN 9781118968055.** primary (book). **fetched-and-verified, read from the maintainer's own copy on 2026-12-01.**
No URL: a copyrighted book ("All rights reserved", PDF p.4), read from the maintainer's own copy, cited by PDF page. A bookseller link would imply a retrieval that did not happen, and the text is never committed.
Supports: The Value Proposition Canvas's own source. Each quotation below passed a fold-and-match check against the extracted text on the PDF page given in the Pages line.
Pages, in the order of the Quotable lines: p.4, p.4, p.4, p.12, p.16, p.18, p.25, p.31, p.31, p.36, p.37, p.37, p.37, p.37, p.40, p.40, p.42, p.46, p.46, p.46, p.48, p.48, p.49, p.49, p.49, p.59, p.61, p.62, p.62, p.65, p.66, p.70, p.74, p.75, p.75, p.75, p.76, p.77, p.77, p.77, p.83, p.88, p.90, p.98, p.116, p.128, p.141, p.206, p.208, p.211, p.213, p.232, p.245.
Quotable: "Published by John Wiley & Sons, Inc., Hoboken, New Jersey"
Quotable: "All rights reserved"
Quotable: "All rights reserved."
Quotable: "Sequel to Business Model Generation"
Quotable: "zooms into the details of two of the building blocks of the Business Model Canvas"
Quotable: "like a plug-in to the former that allows you to zoom into the details of how you are creating value for customers"
Quotable: "You are comfortable with the nonlinear and iterative nature of value creation"
Quotable: "The Value Proposition Canvas has two sides."
Quotable: "two sides"
Quotable: "describes the features of a specific value proposition"
Quotable: "describes a specific customer segment in your business model in a more structured and detailed way"
Quotable: "You achieve Fit when your value map meets your customer profile"
Quotable: "bad outcomes, risks, and obstacles related to customer jobs"
Quotable: "the outcomes customers want to achieve or the concrete benefits they are seeking"
Quotable: "Make sure you take the customer's perspective when investigating jobs."
Quotable: "developed independently by several business thinkers"
Quotable: "Risks (undesired potential outcomes)"
Quotable: "If you have only a few sticky notes on your profile, that probably indicates a lack of customer understanding."
Quotable: "it is not mandatory to start with preexisting customer knowledge"
Quotable: "a few sticky notes on your profile, that probably indicates a lack of customer understanding"
Quotable: "Ranking jobs, pains, and gains is essential in order to design value propositions that address things customers really care about."
Quotable: "get a sense of customer priorities"
Quotable: "Rank jobs according to their importance to customers."
Quotable: "Rank pains according to how extreme they are in the customers' eyes."
Quotable: "Rank gains according to how essential they are in the customers' eyes."
Quotable: "how exactly your products and services alleviate specific customer pains"
Quotable: "how your products and services create customer gains"
Quotable: "Each pain reliever addresses at least one or more pains or gains."
Quotable: "Don't add products or services here."
Quotable: "Rank products and services, pain relievers, and gain creators according to how essential they are to customers."
Quotable: "You have control over the former, whereas you don't have control over the latter."
Quotable: "You achieve fit when customers get excited about your value proposition"
Quotable: "check to see whether they fit a customer job, pain, or gain."
Quotable: "it may not be creating customer value"
Quotable: "Don't worry if you haven't checked all pains"
Quotable: "If a pain reliever or gain creator doesn't fit anything, it may not be creating customer value"
Quotable: "Fit happens in three stages."
Quotable: "The fit you achieve is not yet proven and exists mainly on paper."
Quotable: "You don't have business model fit until you can generate more revenues with your value proposition than you incur costs to create and deliver it"
Quotable: "The fit you achieve is not yet proven and exists mainly on paper"
Quotable: "Traditional psychodemographic profiles group consumers into categories that have the same socioeconomic characteristics"
Quotable: "Apply it as a 'scoreboard' to track if assumed customer jobs, pains, and gains exist when you talk to real customers."
Quotable: "The process is iterative rather than sequential."
Quotable: "Don't show customers your value proposition prototypes too early."
Quotable: "great new value propositions don't always have to start with the customer."
Quotable: "Great value proposition creators often focus on only few jobs, pains, and gains"
Quotable: "they don't provide enough or sufficiently reliable insights for making critical decisions"
Quotable: "Test all aspects of your Value Proposition and Business Model Canvases"
Quotable: "Realize that evidence trumps opinion"
Quotable: "Your canvases will radically change and constantly evolve during this phase while you test every critical hypothesis"
Quotable: "Start with the Value Proposition and Business Model Canvases to define the critical hypotheses"
Quotable: "Structure all of your experiments with this simple Test Card"
Quotable: "Produce evidence that the jobs, pains, and gains they mention are real"

**[26] Mihaela Negura (DNV) - Developing software applications that customers love, DNV article.** practitioner. **fetched-and-verified, read by hand by the maintainer on 2026-12-01.**
`https://www.dnv.com/article/developing-software-applications-that-customers-love-212813/`
Supports: A named technology team's own use of the Value Proposition Canvas: a UX lead's team building it for a software application from customer research. The page refuses automated fetches (HTTP 403); it was read from a PDF copy the maintainer saved from a browser on 2026-12-01.
Quotable: "We used this information to create the Value Proposition Canvas, where we listed the 'jobs-to-be-done' along with the pains and gains."
Quotable: "the artifacts we produce with this process are not set in stone."
Quotable: "is the UX Lead for DNV's Pipeline Solutions Portfolio"
Quotable: "We started talking with our customers to see how they are doing this type of analysis today"
Quotable: "These artifacts are not documents; they are more like discussion vehicles"
Quotable: "We then took each of the 'jobs-to-be-done' and created a 'user story map,' where we listed the activities the user would have to take to complete that job."
Quotable: "we prioritize the functionality in a 'release plan,'"
Quotable: "The next step would be to create a prototype for this MVP and test it with the user."

## Pages not read under the terms rule

The terms rule was lifted on 2026-11-14, so this section now lists pages the research agents wanted and could not
read because of a block: a refused automated fetch, a bot block or a login wall. The maintainer has not read any
of them by hand. No claim or quotation in this bundle rests on them. The DNV article, which also refuses automated
fetches, is not listed here, because the maintainer supplied a copy and it is a source entry above.

- `https://itk.mitre.org/?p=5541` - HTTP 403. MITRE's Innovation Toolkit page on the canvas, which a search summary
  said recommends personas to frame the target user; that claim is unchecked.
- `https://medium.com/@tomhewitson/using-value-propositions-to-improve-your-product-development-process-a9fc230e6341`
  - HTTP 403. A practitioner's post on value propositions in a product development process.
- `https://www.prodpad.com/blog/product-value-proposition-workshop/` - HTTP 403. A product software vendor's post on
  running a value proposition workshop.
- `https://umbrex.com/resources/frameworks/organization-frameworks/value-proposition-canvas/` - HTTP 403. A
  framework summary that might list quality checks for a canvas.
- `https://uxdesign.cc/would-i-hire-jtbd-c74dba460f3c` - HTTP 403. It might critique the canvas or only
  jobs-to-be-done.
- `https://uxdesign.cc/creating-a-jobs-to-be-done-statement-is-easy-getting-the-data-to-support-it-is-not-299bcabc5dcf`
  - HTTP 403. Possibly on the evidence a jobs statement needs, relevant to assumptions against interviews.
- `https://medium.com/connected/helping-customers-make-progress-an-interview-with-alan-klement-77dfd02d518a` - HTTP
  403. An interview with Alan Klement, for a primary statement of the jobs-as-progress position.
- `https://journals.aau.dk/index.php/JOBM/article/download/1105/934/3515` - a login page. A journal paper that
  might be an academic critique of the canvas.
- `https://www.linkedin.com/pulse/why-lean-canvas-vs-business-model-ash-maurya/` - a login wall. The LinkedIn
  version of Ash Maurya's post, whose text was read on the LEANSpark copy instead.

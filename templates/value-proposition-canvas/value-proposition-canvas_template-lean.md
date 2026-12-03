---
title: "{{segment_name}} Value Proposition Canvas"
segment: "{{segment_name}}"
offer: "{{offer_name}}"
designed_by: "{{designed_by}}"
date: "{{canvas_date}}"
version: "{{canvas_version}}"
canvas_credit: "Value Proposition Canvas: credit to Strategyzer.com and Strategyzer AG (https://www.strategyzer.com/library/the-value-proposition-canvas). Created by Alexander Osterwalder with Yves Pigneur and Alan Smith, and set out in Value Proposition Design (Wiley, 2014) by Osterwalder, Pigneur, Bernarda and Smith. The canvas is under copyright. This library is not affiliated with or endorsed by Strategyzer AG."
doc_type: value-proposition-canvas
size: lean
source_template: value-proposition-canvas
source_template_version: 0.1.0
---

<!--
VALUE PROPOSITION CANVAS. This bundle ships one size, deliberately: Value Proposition Design prints
one canvas (PDF p.27), and the research log records no source that splits it into a lighter and a
fuller form. The one-size choice is this library's own. See value-proposition-canvas_companion.md
section 4 (Variants and sizing).

WHAT THIS DOCUMENT IS, AND IS NOT. A Value Proposition Canvas maps one customer segment's ranked
jobs, pains and gains against what one offer does about them, and names the fit that customers
have yet to confirm. The book says the canvas has "two sides" (PDF p.31): a customer profile of the
segment, which is sections 1 to 4 below, and a value map of the offer, which is sections 5 to 7.
(Sections are counted in heading order, Customer Segment first.)
Section 8 is the fit between them. Section 9 is this library's own addition: the practice it
records, testing fit with customers, is the book's and Strategyzer's, but the section is not
(POSITION). The offer on this canvas is a candidate, not a chosen concept (POSITION).

It is NOT the Business Model Canvas. Osterwalder describes this canvas as a plug-in to that one,
and says "The tools work best in combination. One does not replace the other." The
`business-model-canvas` holds every segment and offer at one line each; this canvas goes deep on
one segment and one offer. It is NOT a `user-persona`, a researched portrait of a person. It is
NOT a `lean-ux-canvas` (one initiative's outcomes and hypotheses), a `lean-canvas` (a whole new
business model), a `problem-statement` (no solution), a `design-brief` (one chosen concept handed
on), an `experiment-design-doc` (one test), a `prd` (what to build once the team commits) or a
`competitive-analysis` (a comparison with rivals). Every boundary in this paragraph except the
Business Model Canvas is this library's own reasoning: sources debate profile against persona and
the book hands testing to a separate tool, but none draws these lines. While fit is in doubt,
`experiment-design-doc` takes the fit claim that section 9 names; once the team commits,
`design-brief` or the `prd` takes over. Both successors, and the canvas's place in the discover
phase, are this library's POSITION. See value-proposition-canvas_companion.md section 8.

A FILLED CANVAS IS A HYPOTHESIS, AND IT IS REVISED WHILE IT IS TESTED. Strategyzer says "Fit is a
claim until customers confirm it." No source this research read measures whether a filled canvas
predicts a better outcome, and the software-team evidence rests on one named team, DNV, plus a
civic-tech workshop that used half the canvas. The book says "The process is iterative rather
than sequential." DNV's UX lead says "the artifacts we produce with this process are not set in
stone." This library treats the canvas as finished when customers have confirmed its fit and building begins
(POSITION). Until then, revise it in place and update the date and version.

THE HEADER FIELDS. The book's blank canvas, read through its text layer, carries eight labels and
no title, date, version or designed-by line (PDF p.27), so the frontmatter fields are this
library's convention. No source read asks a canvas to carry a date, an owner or a version history.

CREDIT AND LICENCE. Alexander Osterwalder created the canvas: "So I came up with the Value
Proposition Canvas together with Yves Pigneur and Alan Smith." Strategyzer publishes the official
template, "Free to download and share with your team". The canvas is under copyright, and
Strategyzer's usage page names the source to credit: "the Value Proposition Canvas is
Strategyzer.com and Strategyzer AG". The book that sets it out is Value Proposition Design
(Wiley, 2014) by Osterwalder, Pigneur, Bernarda and Smith. This bundle's files are Apache-2.0,
reproduce no canvas figure and no layout, and apart from short quotations are in this library's
own words. KEEP the canvas_credit field when you strip the comments, because it is the credit.
Strategyzer's terms ask for permission for some uses, among them including the canvas in
software, adapting it and selling copies, and neither Strategyzer page says whether a Markdown
template served through a plugin counts as software. This library has deferred asking, and this
bundle is not licensed or approved by Strategyzer. See value-proposition-canvas_companion.md
section 2. The guide links both books. This library is not affiliated with or endorsed by
Strategyzer AG, and these are not affiliate links.

GOOD AND WEAK TEXTS. They describe an invented shared rota app for volunteer coordinators of urban
community gardens. Every name and figure in them is invented.

HOW TO FILL THIS IN
1. Read the comment under each heading: WHAT it wants, WHY it matters (with a pointer into
   value-proposition-canvas_companion.md), questions to ASK, a GOOD and a WEAK example, and the
   TRAP to avoid. Every table section also carries PRIORITY and ROW HINT.
2. Replace each {{placeholder}} with your content. The order is the book's default, the profile,
   then the value map, then fit, and it is not a rule: the book says "great new value
   propositions don't always have to start with the customer." Strategyzer's Etiemble adds that
   the work must always end with the customer. If you start from the offer, step 5 matters most.
3. Draw one canvas per segment. If two groups would answer differently, fill two canvases.
4. Rank every list as you write it, with row 1 the first-ranked item: jobs from important to
   insignificant, pains from extreme to moderate, gains from essential to nice to have, and the
   three offer lists by how essential each item is. Under each ranked table, say whose judgement set
   the order, customers' or the team's, and where it is the team's, what would check it against
   customers.
5. Write the profile apart from your offer. Strategyzer's Garner names the mistake of listing only
   the jobs, pains and gains that the offer resolves.
6. Say what each profile item rests on. This is this library's recommendation, at medium
   confidence, and it is optional. End the item with "(evidence: ...)" for something customers
   said or did, or "(belief: ...)" for the team's own view, with what the item rests on after the
   colon. The book allows a first fill from belief:
   "it is not mandatory to start with preexisting customer knowledge". Evidence marks a strong
   canvas and is not a condition of filling one, so the template adds no evidence column.
7. In Fit, check each pain reliever and gain creator item by item, flag any that fits nothing, and
   name the profile items that nothing answers. The book gives no numeric fit score, so write no
   percentage.
8. If a section does not apply, write "N/A" and one line of why, rather than deleting it.
9. Self-grade against value-proposition-canvas_guide.md, then DELETE every HTML comment. They are
   guidance, not content. Keep the frontmatter, including canvas_credit and source_template.
-->

# {{segment_name}} Value Proposition Canvas

## Customer Segment

<!-- WHAT  The one group of customers this canvas is drawn for, described as a segment and not as a
           named person.
     WHY   Everything else on the canvas is read against it. The book says the profile describes
           one specific customer segment (PDF p.37). Garner, writing for Strategyzer, gives the
           reason to keep to one: "each distinct customer segment has different jobs, pains, and
           gains". Microsoft's course for startups says to "create a Value Proposition Canvas for
           each segment". Garner adds, "This circle contains only things that can be observed
           about a customer segment". For a business-to-business sale the book lists stakeholder
           roles that may each need a profile of their own (PDF pp.78-79). A researched persona
           is evidence for the profile, not a replacement for it; that is this library's
           position, and no source read prescribes or forbids it. Deep dive:
           value-proposition-canvas_companion.md section 3 (Customer Segment) and section 6.
     ASK   Which one group is this canvas for? Would two groups answer the jobs, pains and gains
           differently? In a business sale, is this the end user's profile or the buyer's? Could
           you describe the group by what you can observe about it?
     GOOD  "Volunteer coordinators of urban community gardens with ten to forty members, who set
           the watering rota themselves and answer to no paid manager. Members who only take
           shifts are a different segment and wait for their own canvas."
           (one group, described by what can be observed, with its edge stated)
     WEAK  "Gardeners." (a hobby, not a group anyone could interview, and it mixes coordinators
           with members, whose jobs differ)
     TRAP  Writing one canvas for everyone who touches the product. Garner names mixing segments
           as a mistake. -->

{{customer_segment}}

## Customer Jobs

<!-- WHAT  What the segment is trying to get done, in the customer's own terms, ranked with the
           most important first.
     WHY   Jobs are what the rest of the profile hangs on, in this library's reading. The book
           says "Make sure you take the customer's perspective when investigating jobs." It names
           three main types, functional, social, and personal or emotional, plus supporting jobs
           in the roles of buyer, cocreator and transferrer of value (PDF p.40, a paraphrase).
           Its rule is "Rank jobs according to their importance to customers." Garner warns that
           teams who "label their customer" jobs often find almost all of them functional. The
           book says the idea of a job was "developed independently by several business
           thinkers", and Ulwick's method draws the line differently: "we do not define a market
           around an emotional job". Ask what the segment does today to get each job done. The
           comparison with rivals goes to `competitive-analysis`; that routing is this library's
           own call. Deep dive: value-proposition-canvas_companion.md section 3 (Customer Jobs).
     ASK   What is the segment trying to get done, in its own words? Which jobs are functional,
           social, or personal or emotional? What does it do today for each? Which matters most,
           and did that ranking come from customers or from the team's view?
     PRIORITY  List jobs from most to least important, so row 1 is the job the segment would
           least give up. The book allows a first ranking from the team's own view, so long as
           the team then tests it against what customers say (PDF p.48, a paraphrase).
     ROW HINT  A good row names one job as the customer would, gives its type, places it on the
           scale, and ends with its basis. A weak row restates the offer. Under the table, add a
           line on what the segment does today for each job.
     GOOD  | 1 | Keep every bed watered through a dry spell without handling each shift
           personally (evidence: six of the eight coordinators interviewed named it first) |
           Functional | Important |
           | 2 | Be seen by the neighborhood council as running a well-kept garden (belief: nobody
           has been asked) | Social | Important |
           Under the table: "For job 1, coordinators walk the beds every second day with a hose."
           (jobs in the customer's terms, each typed, ranked and marked, with today's practice below)
     WEAK  | 1 | Use a rota app to manage shifts | Functional | Important |
           (the offer written as a job, and no basis marked)
     TRAP  Writing only the jobs the offer will serve, or only functional jobs. Garner names both
           as mistakes. -->

| Rank | Job | Type | Importance |
|---|---|---|---|
| {{job_rank}} | {{customer_job}} | {{job_type}} | {{job_importance}} |

## Pains

<!-- WHAT  What goes wrong for the segment around its jobs, ranked with the most extreme first.
           The book defines pains as "bad outcomes, risks, and obstacles related to customer
           jobs".
     WHY   The book names three kinds: undesired outcomes, problems and characteristics;
           obstacles, which stop a customer starting a job or slow them down; and "Risks
           (undesired potential outcomes)". It ranks them from extreme to moderate (PDF p.42,
           mostly a paraphrase, at medium confidence). Its rule is "Rank pains according to how
           extreme they are in the customers' eyes." The book advises making each pain concrete
           enough to measure, and not writing a pain as the mere opposite of a gain (PDF pp.42,
           52 and 53, a paraphrase). What the segment's current way of coping costs it may be a pain
           worth ranking; the comparison with rivals goes to `competitive-analysis`. Deep dive:
           value-proposition-canvas_companion.md section 3 (Pains).
     ASK   What goes wrong while the segment does each job above? Which of those are bad
           outcomes, obstacles or risks? Could someone tell from the wording when the pain had
           been reduced? Which is worst in the segment's eyes, not the team's?
     PRIORITY  List pains from most to least extreme, so row 1 is the pain the segment would most
           like gone.
     ROW HINT  A good row names one pain concretely, gives its kind, places it on the scale, and
           ends with its basis. A weak row names the lack of the offer, or a pain no one could
           measure.
     GOOD  | 1 | Spends three evenings a week chasing replies in a group chat to fill shifts
           (evidence: six of the eight coordinators described it in their own words) | Problem |
           Extreme |
           | 2 | Fears that a volunteer who is asked too often will quit (belief: one coordinator
           raised it, and nobody has checked) | Risk | Moderate |
     WEAK  | 1 | Having no rota app | Problem | Extreme |
           (the absence of the offer, not something the segment suffers)
     TRAP  Writing the pains the offer happens to relieve and leaving out the ones it does not.
           Garner names this as filling the profile from the offer's side. -->

| Rank | Pain | Kind | Severity |
|---|---|---|---|
| {{pain_rank}} | {{customer_pain}} | {{pain_kind}} | {{pain_severity}} |

## Gains

<!-- WHAT  What the segment hopes to get out of doing the job, ranked with the most essential
           first. The book defines gains as "the outcomes
           customers want to achieve or the concrete benefits they are seeking".
     WHY   The book names four kinds: required, expected, desired and unexpected, the last being
           gains customers would not name if asked. It ranks them from essential to nice to have
           (PDF p.44, a paraphrase). Its rule is "Rank gains according to how essential they are
           in the customers' eyes." Bostelaar, writing for Strategyzer, asks that profile items
           rest on "what customers say and what customers do", and advises "Gather quantitative
           answers." Deep dive: value-proposition-canvas_companion.md section 3 (Gains).
     ASK   What outcomes does the segment want, in its own terms? Which are required, expected,
           desired, or ones it would never think to ask for? Which is essential, and which only
           nice to have?
     PRIORITY  List gains from most to least essential, so row 1 is the gain the segment would
           not do without.
     ROW HINT  A good row names one gain concretely, gives its kind, places it on the scale, and
           ends with its basis. A weak row is a general wish, or a benefit of the offer.
     GOOD  | 1 | A month's rota that is full before the month starts (evidence: coordinators
           described it when asked what a good month looks like) | Required | Essential |
           | 2 | Members who rarely meet start sharing seedlings (evidence: seen at two gardens on
           visits, and no coordinator asked for it) | Unexpected | Nice to have |
     WEAK  | 1 | Happy volunteers | Desired | Essential |
           (too general to check, and nothing would show when it had been reached)
     TRAP  Leaving out unexpected gains because nobody mentions them, or writing the offer's
           benefits as if they were the segment's wants. -->

| Rank | Gain | Kind | Relevance |
|---|---|---|---|
| {{gain_rank}} | {{customer_gain}} | {{gain_kind}} | {{gain_relevance}} |

## Products and Services

<!-- WHAT  The list of what the offer is built around, as components and not benefits, ranked
           with the most essential first. Give a candidate offer a working name and say so; the
           name goes on the line above the table.
     WHY   The book types products and services as physical or tangible, intangible, digital and
           financial, with supporting ones for the buyer, cocreator and transferrer roles, and
           ranks them from essential to nice to have (PDF p.57, a paraphrase at medium
           confidence). One rule ranks all three value-map lists by how essential each item is to
           customers (PDF p.65). Deep dive: value-proposition-canvas_companion.md section 3
           (Products and Services).
     ASK   What is the offer built from, component by component? Which components are essential?
           Is the offer settled, or a candidate that has not been chosen? Is anything here a
           benefit, which belongs in the next two sections?
     PRIORITY  List components from most to least essential, so row 1 is the one the offer could
           not exist without.
     ROW HINT  A good row names one component the team could point at, gives its kind, and places
           it on the scale. A weak row names a benefit.
     GOOD  Offer, by its working name: Garden Rota (a candidate, not a chosen concept).
           | 1 | A shared rota page that every member can open | Digital | Essential |
           | 2 | Text reminders sent the day before a shift | Digital | Nice to have |
     WEAK  | 1 | Effortless volunteering | Digital | Essential |
           (a benefit, which belongs under pain relievers or gain creators)
     TRAP  Treating a candidate as a chosen concept. The canvas exists to weigh the offer's fit,
           so write the offer as something still to be tested. -->

Offer, by its working name: {{offer_name}}

| Rank | Product or Service | Kind | Relevance |
|---|---|---|---|
| {{product_rank}} | {{product_or_service}} | {{product_kind}} | {{product_relevance}} |

## Pain Relievers

<!-- WHAT  How the offer eases the segment's specific pains, ranked with the most essential
           first. The book says pain relievers describe "how exactly your products and services
           alleviate specific customer pains".
     WHY   Two of the book's rules govern this area: "Each pain reliever addresses at least one or
           more pains or gains." and "Don't add products or services here." So write what the
           offer does, and keep components in the section above. The first rule says a reliever
           may address gains as well as pains, so this template does not insist that a reliever
           links only to pains. The book separates the two sides by control: "You have control
           over the former, whereas you don't have control over the latter." It also reports that
           good value propositions address a few pains very well (PDF pp.59 and 61, a
           paraphrase). The link from each reliever to the profile is recorded once, in Fit
           below. Deep dive: value-proposition-canvas_companion.md section 3 (Pain Relievers).
     ASK   What does the offer do about each pain it takes on? Is each reliever an effect, not a
           component? Which pains does the offer leave alone?
     PRIORITY  List relievers from most to least essential to customers, so row 1 is the one
           without which the offer would not be worth having.
     ROW HINT  A good row describes one effect of the offer on a pain. A weak row names a
           component, or a feeling the team hopes for.
     GOOD  | 1 | Members swap shifts among themselves, so the coordinator stops brokering each
           swap |
     WEAK  | 1 | A mobile app with a shift calendar |
           (a component, which belongs under Products and Services)
     TRAP  Listing the offer's components here. The book's rule for this area and for Gain
           Creators is not to add products or services. -->

| Rank | Pain Reliever |
|---|---|
| {{reliever_rank}} | {{pain_reliever}} |

## Gain Creators

<!-- WHAT  How the offer produces gains, ranked with the most essential first. The book says
           gain creators describe "how your products and services create customer gains".
     WHY   The same two rules apply: describe effects, and do not add products or services here.
           The book reports that both the reliever and creator areas may touch both profile
           lists (PDF p.66, a paraphrase), so link each creator to whatever it answers, whether
           a gain, a pain or a job, in Fit below. Write what the offer does, not what the team
           hopes customers will feel. Deep dive: value-proposition-canvas_companion.md section 3
           (Gain Creators).
     ASK   What does the offer do that produces each gain it takes on? Is each creator an effect
           the team could observe? Which gains does the offer leave alone?
     PRIORITY  List creators from most to least essential to customers, so row 1 is the one the
           segment would miss most.
     ROW HINT  A good row describes one effect of the offer that produces a gain. A weak row names
           a component, or a feeling the team hopes for.
     GOOD  | 1 | The next month's rota is drafted from members' stated availability, so most shifts
           are filled before the month starts |
     WEAK  | 1 | Delights volunteers |
           (a feeling hoped for, with no effect that would cause it)
     TRAP  Writing a hoped-for feeling in place of a mechanism, or listing components. Both leave
           the link to a gain with nothing to check. -->

| Rank | Gain Creator |
|---|---|
| {{creator_rank}} | {{gain_creator}} |

## Fit

<!-- WHAT  Which pain relievers and gain creators answer which ranked jobs, pains and gains, and
           which do not. The book says "You achieve Fit when your value map meets your customer
           profile".
     WHY   The book's step is to go through each reliever and creator and "check to see whether
           they fit a customer job, pain, or gain." One that fits nothing is a warning: "it may
           not be creating customer value". Profile items that nothing answers are expected:
           "Don't worry if you haven't checked all pains". Name them, so that nobody reads
           silence as coverage. Garner says "You must make deliberate tradeoffs". The book gives
           no numeric fit score or formula, and this research searched its fit chapter for one,
           so a fit percentage would be invented. "Fit happens in three stages." The first is
           problem-solution fit, and the book is plain that it is not proof: "The fit you achieve
           is not yet proven and exists mainly on paper." The second is product-market fit, and
           the third is business model fit (PDF p.77). Deep dive:
           value-proposition-canvas_companion.md section 3 (Fit).
     ASK   For each pain reliever and gain creator, which job, pain or gain does it answer, by
           list and rank? Does any item answer nothing? Which profile items does nothing answer,
           and is that a deliberate choice? Which of the three stages has this canvas reached?
     PRIORITY  List offer items in the order of their ranks above, so the essential ones are
           checked first.
     ROW HINT  A good row names one offer item, names the profile item or items it answers by
           list and rank, and says plainly when it answers none. A weak row says an item "fits"
           without naming what it fits.
     GOOD  | Pain reliever 1 | Pain 1 | Fits |
           | Gain creator 2 | Nothing on the profile | Fits nothing, so it is flagged |
           Profile items nothing answers: "Job 2 and Pain 2. The team chose to leave them for a
           later release."
           Stage of fit reached: "Problem-solution fit, on paper only. Eight interviews support
           Job 1 and Pain 1, and nobody has yet watched the rota in use."
           (links named by rank, an orphan flagged, the gaps named, and the stage stated)
     WEAK  | Everything | Everything | Fits |
           (no item is named, so nobody can check the fit)
     TRAP  Reading an unchecked profile item as covered, or giving the fit a score. The book
           offers no formula, so a number here has nothing behind it. -->

| Offer Item | Job, Pain or Gain It Answers | Result |
|---|---|---|
| {{fit_offer_item}} | {{fit_profile_item}} | {{fit_result}} |

**Profile items nothing answers:** {{unanswered_profile_items}}

**Stage of fit reached:** {{fit_stage}}

## What to Test Next

<!-- WHAT  The fit claims still unconfirmed, and how each could be tested. This section is this
           library's own addition, ruled by the maintainer. The practice it records, testing fit
           with customers, is the book's and Strategyzer's, but the section is not. POSITION.
           The book's Test Card is a separate tool and is not reproduced here.
     WHY   Strategyzer says "Fit is a claim until customers confirm it." The book uses the
           profile to keep score: each assumed job, pain or gain is checked off only once real
           customers turn out to have it (PDF p.88, a paraphrase), says "Realize that evidence
           trumps opinion", and starts its testing phase from the canvases, to define the
           critical hypotheses (PDF p.213). Test the profile before the offer: Osterwalder
           advises "never lead with the solution during customer interviews", and the book says
           "Don't show customers your value proposition prototypes too early." It also says
           interviews alone do not give reliable enough insight for critical decisions (PDF
           p.141, a paraphrase), and Bostelaar separates "what customers say and what customers
           do". The book hands each experiment to a separate tool, the Test Card (PDF p.232), and
           `experiment-design-doc` takes the fit claim from here; that hand-off is this library's
           POSITION. Deep dive: value-proposition-canvas_companion.md section 3 (What to Test
           Next).
     ASK   Which claims does the rest of the canvas depend on, and which of those rest only on
           the team's belief? Which profile ranking has not been checked against customers?
           Which test would show what customers do, and not only what they say?
     PRIORITY  List the claims the rest of the canvas depends on first. The book calls them
           critical hypotheses.
     ROW HINT  A good row names one claim from the canvas, in terms someone could contradict, and
           says how it could be tested. A weak row names no claim, or proposes no test.
     GOOD  | Jobs 1 and 2 and Pain 1 matter as much to coordinators at larger gardens as to the
           eight interviewed | Interview coordinators at gardens of other sizes about what they
           do today, before showing them anything |
           | Pain reliever 1 removes the chasing in practice | Give three coordinators a rough
           version for a month, and see whether they still chase replies by hand |
           (claims that could be wrong, tested on the profile first, then on the offer)
     WEAK  | The canvas is right | Launch and see |
           (no claim that could be contradicted, and nothing that would show it wrong)
     TRAP  Filing the canvas after the first fill, or testing the offer before the profile. The
           book describes a loop, and Osterwalder advises against leading with the solution. -->

| Fit Claim | How It Could Be Tested |
|---|---|
| {{fit_claim}} | {{test_method}} |

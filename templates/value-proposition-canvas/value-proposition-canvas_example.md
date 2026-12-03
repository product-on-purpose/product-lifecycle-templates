---
title: "Recurring Analyst Value Proposition Canvas"
segment: "Recurring Analyst"
offer: "Saved Views"
designed_by: "Priya Nair, PM, Reporting"
date: "2026-05-28"
version: "1.0"
canvas_credit: "Value Proposition Canvas: credit to Strategyzer.com and Strategyzer AG (https://www.strategyzer.com/library/the-value-proposition-canvas). Created by Alexander Osterwalder with Yves Pigneur and Alan Smith, and set out in Value Proposition Design (Wiley, 2014) by Osterwalder, Pigneur, Bernarda and Smith. The canvas is under copyright. This library is not affiliated with or endorsed by Strategyzer AG."
doc_type: value-proposition-canvas
size: lean
source_template: value-proposition-canvas
source_template_version: 0.1.0
---

> **Worked example.** A filled `value-proposition-canvas`, the bundle's only size, for the same Acme
> Analytics product used throughout this library's examples. Per the `discovery-docs` family contract,
> it maps the Recurring Analyst, whom the [user persona](../user-persona/user-persona_example.md) defines,
> against a candidate offer. It is dated 2026-05-28, the day after the
> [2026-05 Reporting friction study readout](../user-research-report/user-research-report_example.md)
> of 2026-05-27 whose findings it draws on, and before the
> [Saved Views design brief](../design-brief/design-brief_example.md) of 2026-06-01 and the
> [Saved Views PRD](../prd/prd_example.md) of 2026-06-12. The body below cites neither of those, nor any
> later document, because none existed yet. The offer's working name, Saved Views, is the name the
> [FY26 product roadmap](../product-roadmap/product-roadmap_example.md) of 2026-02-11 gives a planned
> item. That roadmap names the item and describes its problem as analysts rebuilding filter state, and this
> canvas still treats the concept behind the name as open, so it keeps the offer a candidate. Choosing a
> concept is left to a later document.
>
> A filled canvas is a hypothesis, and Strategyzer says "Fit is a claim until customers confirm it."
> This one stays open while its claims are tested, and the library's own position is that it is finished
> when customers have confirmed its fit and building begins. Notice three things. Every profile item ends in
> "(evidence: ...)" or "(belief: ...)". The persona's interviews and the readout's sessions are two
> studies, so each count stays with its own study. And no fit percentage appears, because the book gives
> no formula for one.
>
> All figures are illustrative. They repeat the persona's, the readout's and the strategy's figures
> exactly, are internally consistent with the other examples in this library, and are not drawn from a
> real company.

# Recurring Analyst Value Proposition Canvas

## Customer Segment

Recurring Analysts, whom the [FY26 product strategy](../product-strategy/product-strategy_example.md)
describes as someone at a 50-500 person company who owns a number, answers questions about it weekly
and has no data team behind them. The [user persona](../user-persona/user-persona_example.md) names the
group by cadence and not by job title, and this canvas draws its edge the same way: a person who opens
the dashboard every week to answer for the same figure and who cannot write a query. The persona's
interviewee, a regional operations manager at a freight customer, is one such person and is evidence
for this profile, not the segment itself. The strategy puts the segment at 61 percent of new accounts
and 22 percent of revenue (illustrative).

One neighbouring group is left to a canvas of its own. The enterprise data-platform teams that the
[Business Model Canvas](../business-model-canvas/business-model-canvas_example.md) holds as a separate
segment choose on governance, lineage and modelling depth, and their jobs and pains would differ. This
canvas is one zoom into that business model's Customer Segments and Value Propositions blocks, for one
segment and one offer.

## Customer Jobs

| Rank | Job | Type | Importance |
|---|---|---|---|
| 1 | Report the week's headline number at the Monday review, the one figure the analyst's own manager tracks every week (evidence: raised by 11 of 12 in the persona interviews, the same count that stands behind Gain 1, and the persona puts the weekly review at the heaviest hour of use; the persona's interviewee reporting four hubs' on-time delivery to her VP is one illustration of it) | Functional | Important |
| 2 | Look at the same slice of the data each time she opens the dashboard, week after week (evidence: raised by 9 of 12 in the persona interviews; in the May 2026 sessions re-filtering was the action repeated most often) | Functional | Important |
| 3 | Be the one who raises a hub drifting off trend before her VP does, so the review is about a plan and not about defending a number (evidence: raised by 7 of 12 in the persona interviews) | Social | Important |
| 4 | Get an answer to a question the dashboard does not show without waiting for a data analyst to reply (evidence: the wait was named by 8 of 12 in the persona interviews) | Functional | Somewhat important |
| 5 | Walk into the review feeling prepared, with time to decide what she will say about the number (belief: it appears once, in the persona's Monday scenario, where she loses the four minutes she meant to spend on it, and no interview counted it) | Personal or emotional | Somewhat important |

**Ranking.** The order is the team's own judgement of importance, set by Priya Nair and informed by how many
interviewees raised each item. The counts do not strictly set it: Job 3, a social job raised by 7 of 12, sits
above Job 4, raised by 8 of 12, and Job 5 was never counted. No analyst has been asked to put the jobs in
order. Row 2 of What to Test Next is the check.

**What the segment does today.** For job 2, the persona interviews found a personal spreadsheet of
last week's filter values (6 of 12, November and December 2025), and the May 2026 sessions found a
personal text file listing "the filters I always use" (3 of 12). Those are two studies with two
samples, and neither count is added to the other. For job 1, the analyst rebuilds the view by hand
before the review starts. For job 4, the analyst waits for a data analyst's reply.

## Pains

| Rank | Pain | Kind | Severity |
|---|---|---|---|
| 1 | Rebuilds the same filters by hand whenever the dashboard opens at its company-wide default. The persona records 5 to 10 minutes lost at the start of nearly every session, and 34 support tickets in six months worded like "view reset" or "filters gone" (evidence: persona interviews, n=12, and the ticket review; in the May sessions 9 of 12 analysts described rebuilding filters by hand several times a day) | Problem | Extreme |
| 2 | Sets a filter wrong while rebuilding from memory and may not notice until the numbers look off, so the wrong slice can reach the review (evidence: analysts described it in the May sessions, and the persona's Monday scenario has an October review where she presented three hubs' numbers when she needed four; the sessions did not count how often it happens, so its frequency is unknown) | Risk | Extreme |
| 3 | Waits for a data analyst to reply when the dashboard cannot answer a question, and often leaves the question unasked, so the number is explained on judgment (evidence: persona interviews, 8 of 12) | Obstacle | Moderate |
| 4 | The trend chart's two lines print in the same shade of blue on the handout the VP reads from, so a hub lead who is colorblind cannot tell them apart (evidence: named unprompted by 2 of 12 in the persona interviews, the affected hub lead among them) | Problem | Moderate |
| 5 | A setup one analyst has built stays with that analyst, so each person on a team rebuilds a private version of a slice they share (belief: the May readout found only personal files, 3 of 12, that no teammate could reach, and no analyst was asked whether this bothers them) | Problem | Moderate |

**Ranking.** The order is the team's own judgement of severity, informed by what the persona says each pain
costs and by how many interviewees raised it. Pain 2 has no count and sits above Pain 3, which 8 of 12
raised, so the counts do not strictly set it. No analyst has made this judgement. Row 2 of What to Test
Next is the check. The readout found that analysts set filters without help, so none of these pains
says that filtering is hard. The trouble is remembering which filters to set and setting them again.

## Gains

| Rank | Gain | Kind | Relevance |
|---|---|---|---|
| 1 | Has the week's number in hand before the room fills, without asking anyone to produce it for her (evidence: raised by 11 of 12 in the persona interviews) | Required | Essential |
| 2 | Keeps using the filter controls that analysts already operate unaided (evidence: none of the 12 asked the moderator how to apply a filter in the May sessions; belief: that analysts expect these controls to stay as they are, because nobody was asked) | Expected | Essential |
| 3 | A team that wants one agreed view looks at the same slice and not at each person's own reconstruction of it (evidence: raised unprompted by some of the participants who lead a team in the May sessions; nobody counted them, and none of the plan's questions asked about it) | Desired | Nice to have |

**Ranking.** The order is the team's own. Gain 3 sits last because only a few analysts raised it and
nobody counted how many. No unexpected gain appears here, because neither study reports one. This canvas
does not claim that there is none.

## Products and Services

Offer, by its working name: Saved Views, the name the
[FY26 product roadmap](../product-roadmap/product-roadmap_example.md) gives a planned item. No concept
behind the name has been chosen, and this canvas weighs the offer's fit before any choice.

| Rank | Product or Service | Kind | Relevance |
|---|---|---|---|
| 1 | A way to name the filters set on a dashboard and keep them with that dashboard | Digital | Essential |
| 2 | A way to open a kept set of filters, so the dashboard shows that slice again | Digital | Essential |
| 3 | A way for an analyst to let a teammate open a kept set | Digital | Nice to have |

Whether a kept set holds only filters, or more, is not decided here. The order is the team's own and
is checked by the same tests as the profile.

## Pain Relievers

| Rank | Pain Reliever |
|---|---|
| 1 | Opening a kept set puts the dashboard back on that slice at once, so the first minutes of a session are no longer spent rebuilding it |
| 2 | What comes back is exactly what was kept, so no filter is typed from memory |

The order is the team's own, from how essential each effect looks to the analysts the profile
describes. The tests below check it with analysts.

## Gain Creators

| Rank | Gain Creator |
|---|---|
| 1 | The analyst opens straight onto the slice they report from, so the number is in hand with minutes to spare |
| 2 | Setting a filter works exactly as it does today, and keeping a set is added beside it, so what analysts do unaided keeps working |
| 3 | A teammate can open the same kept set, so a team that wants one agreed view looks at one slice and not at several reconstructions |
| 4 | An analyst who ends up with many kept sets finds the one they want quickly |

This order is also the team's own judgement, and no analyst has ranked these effects. Creator 2 is a limit
on the offer more than an effect it produces, so it is an exception to the rule that this list holds
effects. It stays here so that a later choice does not trade it away, and a reviewer scoring rubric row 7
should read it as a flagged constraint and not as a component.

## Fit

| Offer Item | Job, Pain or Gain It Answers | Result |
|---|---|---|
| Pain reliever 1: opening a kept set restores the slice | Pain 1 and Job 2 | Fits. Pain 1 and Job 2 are both reported by the two studies, so this link rests on two samples. It is still on paper, because no analyst has seen the offer |
| Pain reliever 2: what returns is exactly what was kept | Pain 2 | Fits only if analysts trust a restored set without re-checking it. Nobody has been asked, so What to Test Next row 5 watches for it |
| Gain creator 1: opening onto the slice reported from | Gain 1 and Job 1 | Fits in part. It returns the minutes spent rebuilding and does nothing about the rest of producing the number |
| Gain creator 2: setting a filter works as it does today | Gain 2 | Fits, as a limit on the offer more than a benefit. It is kept on the canvas so that a later choice does not trade it away |
| Gain creator 3: a teammate can open the same kept set | Gain 3 and Pain 5 | Fits on thin ground. Gain 3 was never counted and Pain 5 is the team's belief, so this link has the least behind it of any row |
| Gain creator 4: finding one among many kept sets | No ranked job, pain or gain | Answers none of them, which is the warning case: customers may get nothing from it, and it carries a flag. No product or service listed above produces it either. Neither study reports an analyst who keeps many setups, and it stays only as a candidate to drop unless a test finds one |

**Profile items nothing answers:** Jobs 3 and 4 and Pains 3 and 4. Job 5, feeling prepared, is answered
only through the minutes that Pain reliever 1 frees, and that link is a belief. The team left Jobs 3
and 4 and Pains 3 and 4 alone on purpose. A kept set changes how an analyst gets back to a slice. It
does not change what the dashboard can answer, or how its trend chart prints. That is a choice about
this offer and not a finding that these items matter less. Pain 3 was raised by 8 of 12 in the
persona interviews, while Pain 5 rests on a belief and the May readout's personal files. The two counts
come from different studies and are not ranked against each other, but leaving Pain 3 out is a cost to
watch.

**Stage of fit reached:** The stage is problem-solution fit, and it holds only on paper. The profile
rests on the persona's twelve interviews (November and December 2025) and the readout's twelve
sessions (May 2026), and both report Pain 1. No analyst has been shown the offer or has used any
version of it, and the pain relievers and gain creators are the team's own design.

## What to Test Next

No test below has been run. The profile is tested before the offer: rows 1 and 2 are asked before any
offer is mentioned, and rows 3 to 5 are the ones that bring the offer in.

| Fit Claim | How It Could Be Tested |
|---|---|
| Jobs 1 and 2, together with Pain 1, weigh as much for analysts who open the dashboard about once a week as for those who open it several times a week. The May sessions screened only for the weekly minimum and could not tell the two apart | Recruit analysts screened on how often they open the dashboard. Have each walk through their last session on their own screen, as the May sessions did, before anything is said about keeping a set |
| The team's order matches the analysts' order. Pain 1 above Pain 3 is the placement the team is least sure of, since 8 of 12 raised the wait for a data analyst | Ask each analyst separately to put the jobs, pains and gains in their own order, before any offer is mentioned, and compare each list with the team's |
| Analysts will give a set a name and reopen it, and will stop rebuilding by hand or going back to a personal file | Switch on a rough version for a few accounts that agree. Repeat the May sessions' note-taker log of repeated actions for those analysts, and see whether re-filtering still heads it and whether anyone still keeps a personal file. Ask them afterward, so that what they said can be set beside what they did |
| Analysts who lead a team want one agreed view, and would hand it to their team | Ask analysts who lead a team directly whether they would hand their team one agreed view, and how many of them want one, as the readout suggests |
| Analysts trust a restored set without re-checking its filters | During the trial in row 3, watch whether analysts reopen the filter controls to check a restored set before they read the numbers |

Left open on purpose: who owns a kept set that more than one person can open, and what a kept set
should do when the dashboard it came from changes. Nothing on this canvas settles either.

Revise this canvas in place as each test reports, and update the date and version. Version 1.0,
2026-05-28: first fill, from the persona and the May readout. No earlier canvas of this segment's
profile exists.

---
title: "Acme Analytics Core Product Business Model Canvas"
designed_for: "Acme Analytics core product"
designed_by: "Dana Okoro, VP Product"
date: "2026-03-16"
version: "1.2"
canvas_credit: "Business Model Canvas is Strategyzer.com (https://www.strategyzer.com/library/the-business-model-canvas). Created by Alexander Osterwalder with Yves Pigneur, and released under Creative Commons Attribution-Share Alike 3.0 Unported."
doc_type: business-model-canvas
size: lean
source_template: business-model-canvas
source_template_version: 0.1.0
---

> **Worked example.** A filled `business-model-canvas`, the bundle's only size, for the core Acme
> Analytics business as it runs in FY26: the self-serve subscription, the enterprise contracts and the
> services work around them. Acme is the company behind the
> [product vision](../product-vision/product-vision_example.md), the
> [FY26 product strategy](../product-strategy/product-strategy_example.md), the
> [Lean Canvas](../lean-canvas/lean-canvas_example.md) and the other examples in this library. Dana
> Okoro, VP Product, owns this canvas as she owns the strategy, so the two speak in one voice. The
> strategy calls its first segment the unaccompanied analyst and asks downstream documents to say
> Recurring Analyst, and this canvas does. One canvas holds one business model, and Strategyzer's
> page says "Fill it once for one business model, not for the whole company." This one draws the core
> product. It shows no embedded-analytics line as running, because that line is the Lean Canvas
> example's new model, and the Assessment below says why it is not counted here.
>
> **The dates run against the chain.** Per
> [ADR 0094 (business-model-canvas joins strategy-docs as a ninth member)](../../docs/internal/decisions/0094-business-model-canvas-joins-strategy-docs-as-a-ninth-member.md),
> this type sits second in the `strategy-docs` chain, just before the Lean Canvas. That place is this
> library's own position, and no source states the sequence. The strategy defines FY26 as February 2026
> to January 2027, and this canvas is the business as it runs in that year, so its first version is
> dated 2026-02-09. That is 19 days after the Lean Canvas example's revision (2026-01-21). The guide
> recommends drawing this canvas first, so that a Lean Canvas for a new line is tested against what
> runs. In this thread the new line was sketched first. The dates are not evidence for the chain's
> order.
>
> All figures are illustrative. The shares the strategy states repeat its numbers exactly: 61 percent
> of new accounts and 22 percent of revenue for the Recurring Analyst, 31 percent of revenue for
> enterprise, and 31 percent of new accounts building a second view within 14 days. The strategy does
> not say how Acme prices its product, which partners it relies on or what it spends. So the
> revenue-stream shares, the pricing mechanisms, the partner roles, the cost ranking and the records
> that carry them, finance's billing export and the contract list, are invented here and are fictional.
>
> Notice three things. Every entry ends "(known)" or "(assumed)", and says what makes a known entry
> known. The nine blocks hold only what runs, so the strategy's plans appear nowhere except
> Assessment's Next Change column. And each Versions row names the evidence that changed the canvas.

# Acme Analytics Core Product Business Model Canvas

## Customer Segments

- **Recurring Analysts.** Someone at a 50-500 person company who owns a number, answers questions
  about it weekly and has no data team behind them. They are 61 percent of new accounts and 22 percent
  of revenue (known: both shares are in the FY26 product strategy).
- **Enterprise data-platform teams.** Buyers who choose on governance, lineage and modelling depth.
  They are 31 percent of revenue and under contract through FY26 (known: the contract list and the
  strategy's figures).
- **Accounts that arrive with their own data analyst.** Companies that employ at least one data
  analyst, whatever their size. The strategy says the accounts that succeed either arrive with an
  analyst or buy services time, and this canvas names the group after the first of those. Its share of
  revenue is taken as what the two shares above leave, 47 percent (known by subtraction, since 22 plus
  31 is 53; assumed: that every account left over employs an analyst, because no record confirms it).
  The [product vision](../product-vision/product-vision_example.md) says the product "is not for
  professional analysts", because building for them is how products like this quietly become
  something else. This group is still a segment by revenue: the account is the customer, the account's
  operators use the product, and the analyst on staff is not who the vision serves. That reading is
  this canvas's own, not the vision's (assumed: no record says who at these accounts uses the
  product).

## Value Propositions

- **Recurring Analysts:** answers to questions about their own number, from operational data where it
  already lives, with no copied spreadsheet and no favour owed to a colleague. Across all new
  accounts, 31 percent build a second view within 14 days, and the other 69 percent are the second
  row of Assessment (known: the 31 percent is the strategy's Q4 FY25 baseline for all new accounts,
  from product telemetry; assumed: that Recurring Analysts reach it at the same rate, because no
  per-segment rate is recorded).
- **Enterprise data-platform teams:** governance, lineage and depth of modelling for a team that runs
  its own data platform (known: the strategy names these as what the segment buys on).
- **Accounts with their own analyst:** the account's operators, and the analyst who supports them,
  answer more questions without first copying data out of the operational systems (assumed: the strategy says these accounts do well, and nothing read
  for this canvas says why they stay).
- **Any segment that buys services:** a model built for the account, so useful views exist before
  anyone has to construct one (known: the services team builds these per account today, as the
  strategy describes).

## Channels

- **Recurring Analysts:** self-serve sign-up, then the product itself. Sign-ups have grown 40
  percent (known: the strategy's Diagnosis).
- **Accounts with their own analyst:** the same self-serve route (assumed: no record splits sign-ups
  by whether a company employs an analyst).
- **Enterprise data-platform teams:** direct sales, for renewals (known: the contract list shows the
  accounts under contract) and for the two open requests for proposal (assumed: the strategy records
  them as open, and no record says whether answers to them are still being written).
- **Services work, for any segment:** the services team sells and delivers it to the accounts that
  ask (assumed: no record shows how a services engagement begins).

## Customer Relationships

- **Recurring Analysts:** self-service, provided by the product through documentation and in-product
  tutorials. Its job is to carry a new account to a second view. It does not reach the analysts who
  stop at the dataset picker, which comes before anyone reads anything (known: the strategy says the
  drop-off happens at that step, and says documentation and tutorials were the last two years'
  investment).
- **Enterprise data-platform teams:** a named account contact from sales for renewals and escalations,
  and services time under the contract. A person provides it (assumed: described from sales practice,
  and no record of the arrangement was read).
- **Accounts with their own analyst:** self-service for the account's operators and its analyst, with
  services time on request
  (assumed: the same reason as the line above).

## Revenue Streams

| Revenue Stream | Segment | Value Proposition | How It Earns | Amount |
|---|---|---|---|---|
| Self-serve subscription | Recurring Analysts, and accounts with their own analyst | Answers from the operational data where it lives, with no copied spreadsheet | A recurring fee per workspace, billed monthly or annually (illustrative) | 63 percent of revenue (known: finance's billing export, Q4 FY25, illustrative). The per-workspace price is left out, because it changes with the plan tier and the price list is the record |
| Enterprise annual contract | Enterprise data-platform teams | Governance, lineage and depth of modelling | A fixed fee for the contract year, billed annually, under contract through FY26 (illustrative) | 24 percent of revenue (known: the same export, checked against the contract list) |
| Services work | Enterprise teams, accounts with their own analyst, and Recurring Analysts who buy it | A model built for the account, so useful views exist before anyone constructs one | Billed by the day, or as a flat fee for a defined project; the two 2025 embedded-analytics builds were one-off flat project fees (illustrative) | 13 percent of revenue (known: the same export), of which 7 points are billed to enterprise accounts and 6 to the other two groups (illustrative). The two embedded-analytics builds, sold to software vendors that fit none of the three segments, sit inside the 6 points and are booked under accounts with their own analyst (assumed: no record says how finance coded them). The day rate is left out, because it is set per account and no one rate exists (assumed: set by the services lead) |

## Key Resources

- **The connectors to operational systems.** Both the Recurring Analyst and the own-analyst
  propositions read through them (known: they run in production, and the vision says Acme's
  integrations are where it began).
- **The modelling and query engine** that answers each question, which every proposition and every
  channel above runs on (known: the engine runs the core product in production).
- **The hosting capacity.** The database and application servers the product runs on, which the cloud
  hosting provider supplies. Every proposition and channel above stops without it (known: the product
  runs on it in production).
- **The services team.** The engineers who model each account by hand, and the lead who sees how each
  account is set up. Per-account modelling and the services stream stop without them (known that the
  work is theirs, as the strategy describes it; assumed that no one outside the team could do it).

## Key Activities

- **Per-account semantic modelling by the services team,** which gives an account that has no analyst
  its useful views and is what the services stream bills for (known: the strategy describes it as
  current practice).
- **Keeping each connector working as operational vendors change their API terms.** The Recurring
  Analyst proposition depends on it (known: the vision records the review of vendor rate-limit and
  licensing changes each quarter).
- **Running the self-serve path from sign-up to a second view, and measuring where users stop.** This
  serves the Recurring Analyst channel (known: the second-view rate and the session recordings
  are the strategy's evidence).
- **Selling and renewing enterprise contracts.** This serves the enterprise channel and the contract
  stream (known: the contract list shows the accounts under contract through FY26).

## Key Partners

| Key Partner | What It Supplies |
|---|---|
| The operational-system vendors whose APIs the connectors read | Key Resource: the data each connector reads. Key Activity: connector upkeep as their API terms change. The Recurring Analyst proposition stops without them (known: the vision records two vendors that tightened rate limits in 2025, both negotiable) |
| The cloud hosting provider | Key Resource: the hosting capacity that runs the product's database and application servers. The whole product stops without it, and another provider could replace it at a cost (assumed: no move has been priced) |

## Cost Structure

- **Engineering salaries,** tied to the connectors and the modelling and query engine. This is the
  largest cost, and it stays the same as customers are added (known: ranked from finance's cost
  ledger, illustrative).
- **Services team salaries,** tied to per-account modelling. This is the second largest cost, and it
  grows with each account that needs a model built by hand (known: ranked from the same ledger; the
  strategy says the work does not scale).
- **Cloud hosting,** tied to the hosting capacity in Key Resources. It grows with the data each
  account reads
  (assumed: no cost is allocated per account, and the size of this line against the next is not
  recorded).
- **Sales effort on enterprise renewals,** tied to the activity of selling and renewing enterprise
  contracts. It grows with each contract to renew (assumed: sales time is not recorded per account).

## Assessment

| Block | Finding | Evidence | Next Change |
|---|---|---|---|
| Customer Segments | Weakness: the third group is inferred from what is left over, not tagged, so its name is a guess about 47 percent of revenue | The strategy's two shares, 22 and 31 percent, leave 47 percent; its Diagnosis says only that accounts "either arrive with a data analyst or buy" services time (known: arithmetic and the strategy's wording; assumed: the group's make-up) | Ask sales to confirm, account by account, whether an analyst is on staff, then rename or split the group, and add a Versions row |
| Value Propositions | Weakness: the proposition reaches few new accounts, because only 31 percent of all new accounts build a second view within 14 days, and no per-segment rate is recorded | The [FY26 product strategy](../product-strategy/product-strategy_example.md), Diagnosis: Q4 FY25 baseline from product telemetry, with session recordings that put the drop at the dataset picker (known; assumed: that Recurring Analysts, 61 percent of new accounts, reach it at the same rate) | Restate this block as a new version when the strategy's question-first entry ships. The strategy tracks that change, so this canvas does not describe it before then |
| Key Activities | Weakness: the activity that serves accounts with no analyst, per-account modelling, grows with each account | Revenue per new account has been flat for five quarters while sign-ups grew 40 percent (known: the strategy's Diagnosis) | Rewrite this block around per-vertical defaults once the first vertical's defaults ship |
| Revenue Streams | Weakness: 13 percent of revenue is services work, and the strategy moves services capacity from per-account modelling to defaults, so the stream falls if the strategy works | Finance's billing export, Q4 FY25 (illustrative), for the 13 percent; the strategy's fourth coherent action for the move (known) | Restate the services stream's share after the first vertical's defaults ship, in a new Versions row |
| Key Partners | Weakness: every connector depends on a vendor's API terms, and no table counts the accounts each vendor's API supports | The [product vision](../product-vision/product-vision_example.md) records two vendors that tightened limits in 2025, both negotiable; no per-connector account count exists (known: the vision's record; assumed: that the exposure is uneven) | Count active accounts per connector from product telemetry, and add the counts to the partners table as a new version |
| Revenue Streams | Weakness: the services stream includes one-off flat project fees, such as the two embedded-analytics builds of 2025, so its 13 percent overstates what repeats. The builds are counted only inside the 6 points booked under accounts with their own analyst (assumed), and no block shows embedded analytics as a running line | The strategy says "Two deals last year, both delivered by the services team"; the [Lean Canvas](../lean-canvas/lean-canvas_example.md) records them as flat project fees (known: both documents) | Show project fees apart from daily billing in the services stream at the next version. Add a segment and a stream for embedded analytics only when the line runs, since the Lean Canvas tests it. That Lean Canvas would license the same engine to software vendors, a use that does not run today |
| Revenue Streams | Strength: the enterprise contract stream is steady, because the accounts are under contract through FY26 | Enterprise is 31 percent of revenue and under contract through FY26, 24 points of it the contract fee and 7 points services work (known: the strategy's Assumptions table, the billing export and the contract list) | No change to the stream this year. The strategy has sales hold the two open requests for proposal and source no more, and this canvas draws only what runs. Restate the stream if the Q3 renewal review the strategy schedules finds a contract at risk |

## Versions

| Version | Date | Block Changed | What Changed | Why |
|---|---|---|---|---|
| 1.2 | 2026-03-16 | Revenue Streams | Split services work out of the enterprise contract stream into its own stream, traced to all three segments | Finance's Q4 FY25 billing export (illustrative) shows services invoices on accounts in every segment, 13 percent of revenue in all. Folded into the enterprise line, version 1.0 showed 24 plus 13, which is 37 percent against the strategy's 31 for the whole segment, and traced the money to one segment |
| 1.1 | 2026-02-23 | Customer Segments | Added accounts that arrive with their own data analyst as a third segment, marked assumed | Version 1.0 named only the strategy's two segments, which cover 22 plus 31 percent of revenue. The strategy's Diagnosis says succeeding accounts either arrive with an analyst or buy services time, so 47 percent of revenue had no group |
| 1.0 | 2026-02-09 | Whole canvas | First drawing of the core business as it runs in FY26 | Drawn from the FY26 product strategy and finance's Q4 FY25 billing export (illustrative). No earlier canvas of this business exists |

Business Model Canvas is [Strategyzer.com](https://www.strategyzer.com/library/the-business-model-canvas).
Created by Alexander Osterwalder with Yves Pigneur, and released under Creative Commons
Attribution-Share Alike 3.0 Unported.

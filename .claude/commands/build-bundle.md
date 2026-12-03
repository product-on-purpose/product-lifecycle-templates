---
description: Build one governed template bundle end to end, from research fan-out through the four-lens review to a merged PR. Maintainer-internal; it builds this repository and is not shipped to library users.
argument-hint: "<document-type> (a catalog type not yet built, e.g. status-report)"
---

<!--
  WHY THIS IS A COMMAND AND NOT A SKILL.

  It was a skill at .claude/skills/build-bundle/SKILL.md until 2026-08-08, and being a skill made it
  ship. The vercel-labs skills CLI scans a hardcoded list of about twenty agent-config directories,
  .claude/skills among them, so `npx skills add` on this repository reported two skills and installed
  both, including this one, whose own description says it is not for library users.

  Nothing was done wrong to cause that. A root SKILL.md short-circuits the CLI's subdirectory search,
  and this repository had one until ADR 0036 correctly moved the public skill to skills/. Removing the
  root file removed a protection nobody knew was there.

  The CLI has no ignore mechanism: its skip list is hardcoded to node_modules, .git, dist, build and
  __pycache__. A command is invisible to it because it globs SKILL.md specifically, and invisible to
  the Advanced Skill Library Standard too, whose listCommandFiles reads <root>/commands/ rather than
  .claude/commands/. Both were verified rather than assumed, and the reasoning is ADR 0037.

  A command is also the more honest model. A skill is model-invoked; this runs research fan-outs and
  opens pull requests, and should only ever run because someone typed it.

  tools/check-export-surface.py is what actually keeps this closed. Relocating one file fixes one leak;
  the check fails if ANY discoverable skill stops matching what library.json declares, which is what
  catches the next one - most likely .codex/skills, which is on the same hardcoded scan list.
-->

# Build one bundle

You are building one bundle for `product-lifecycle-templates`: eight files, gate-green, merged.

**Read these two and follow them. Do not restate them, and do not re-derive what they settle.**

| File | What it settles |
|---|---|
| [`docs/internal/bundle-pipeline.md`](../../docs/internal/bundle-pipeline.md) | The six-phase runbook, the gotchas, the check E snippet, model routing |
| [`docs/internal/review-standards.md`](../../docs/internal/review-standards.md) | What CI already proves, the seven defect classes it cannot, the standards, the lens scoping |

Then read the type's spec in [`buildout-specs.md`](../../docs/internal/buildout-specs.md) (a Tier-1 type) or
[`tier2-specs.md`](../../docs/internal/tier2-specs.md) (a Tier-2 type) and its family contract in
`docs/internal/contracts/<family>.md`. That is your whole reading list.

## Before you start

- `main` clean, zero open PRs, `git pull`.
- The type is on the build backlog and its family contract exists. If the contract does not exist,
  **stop**: contracts are drafted then read by the maintainer, never self-approved.
- The catalog entry exists, or the type has an accepted admitting ADR and its spec says the row lands
  in the bundle PR, as entries 213 and 214 did. A type with neither has not passed ADR 0030's admission
  test.

## The arc

**Phase 0-2, research.** Fan out parallel sonnet agents over the type's research dimensions, synthesize
one research log. Honest retrieval is not negotiable: three tokens, and only `fetched-and-verified` may be
quoted. Since 2026-11-14 any publicly reachable page may be read, whatever its site's terms say, but nothing
gets past a login, a paywall or a bot block; the maintainer reads a blocked page by hand if the build needs it
(the runbook's "The terms rule", lifted that day). See the runbook.

**Phase 3, draft.** Run `{stage:"draft", type, family}`. Seven files in dependency order: companion ->
both templates -> guide -> example -> meta and history, because each is built from the one before. For a
single-size bundle add `sizes: ["lean"]` here and to the review stage; the templates stage then writes one
variant and there are six files.

**Each stage writes its file and returns only a summary.** That is the point, not an implementation
detail: a stage returning its 600 lines through the schema would push the whole bundle through your
context and save nothing. One agent writes BOTH templates, because the lean-subset-of-full nesting rule
is the easiest thing here to get wrong and a split would break it.

**Phase 3.5, machine pre-read.** Two report-only lints, seconds each. Their output aims phase 4.

```
python tools/lint-number-provenance.py <type>
python tools/lint-unsourced-confidence.py <type> --uncited
```

**Phase 4-5, review and apply.** Four sonnet lenses, each reading only its own files per the brief's lens
table. **Every finding is a claim: verify it against the source before applying.** The review reliably
finds real defects and occasionally proposes a fix that is wrong.

**Phase 6, gate and land.** `git add` **before** the link gate (it skips untracked files and gives a false
green). Then the gate, manifest, links, README and STATE updates, PR, CI, merge, then
`python tools/gen-bundle-build-report.py --ingest` to generate the build-cost report - this must run on
the machine that ran the build, because the transcripts it reads are machine-local. If agents sweep the
counts at landing, label them `<bundle>/sweep:N`: the report recognises that label alone, records the sweep
beside the totals, and keeps it out of them.

## Source ownership, and why it is a rule

Parallel research agents converge on the same canonical sources. Left alone, five agents each fetch and
each *read* the field's founding paper, and the library pays for that page five times over.

`tools/source-cache.py` fixes the network cost: one fetch per bundle, shared. It does **not** fix the
context cost, because a cache hit still returns a body that an agent then reads.

So each dimension **owns** sources, and ownership is declared, not assumed:

1. Every research agent checks `python tools/source-cache.py get <url>` before any fetch. Exit `0` hit,
   `1` miss, `2` stale (older than 14 days: re-fetch). On a miss, fetch, then `put`.
2. Each agent returns an explicit `owned_sources` list: the sources it read in full and extracted
   quotables from.
3. **A dimension that does not own a source does not read its body.** It cites the URL and states what it
   needs from it; the synthesis step takes the extract from the owning dimension. If two dimensions
   genuinely need the same body, the second takes it from the cache and says in its return that it did.
4. The synthesizer resolves collisions: one log entry per source, never combined, with the owning
   dimension's extract. Two agents reporting the same source is normal; two *entries* for it is a defect
   the research-log contract check will fail on.

## What always stops for the maintainer

From [`decision-procedures.md`](../../docs/internal/decision-procedures.md). These are not judgment calls.

- **Scope.** Whether a type is in scope at all. ADR 0030 governs; a new type needs a named source
  publishing it as a written document.
- **Family contracts.** Draft them, then stop for the read. Never self-approve.
- **Releases.** Any version bump.
- **Claims about the library** in the README or public prose.

A green bundle PR merges on its own authority. Everything above waits.

## Definition of done

Gate green, links resolve, counts agree, CI green, PR merged with `Closes #N` for the type's
`build-candidate` issue, `main` pulled, the progress table in `buildout-specs.md` updated, and
`python tools/gen-bundle-build-report.py --ingest` run on the machine that ran the build. A bundle is not done because the files exist; it is done when the tree says so.

## What this costs

<!-- Write every amount in this section as "USD 0.68", never with a dollar sign before a digit.
Claude Code reads a dollar sign followed by a digit in a command body as a positional argument
and replaces it, so on 2026-11-22 a trim cost of zero dollars sixty-eight reached the build agent
as "competitive-analysis.68". -->

Measured, not estimated: roughly 6M-16M weighted token-equivalents per bundle, or USD 12-41 at API list
rates, depending mostly on which model drafts (launch-coordination-checklist 7,108,920, USD 14.22, every agent
on Sonnet as this workflow pins; issue-log USD 14.29 and definition-of-ready USD 11.69, a single-size bundle, for
the same 15 build agents; announcement-internal-comms 8,495,731, USD 16.99, a second single-size bundle, and
change-request 7,203,075, USD 14.41, both for the same 15 build agents - **this time the single-size bundle
was the dearer one**, its drafting stage costing USD 8.58 against change-request's two-template USD 5.78, mostly
cache reads; change-log 8,472,610, USD 16.95, for the same 15, its two-template drafting USD 8.14;
production-readiness-review 7,876,892, USD 15.75, for the same 15, its two-template drafting USD 8.35;
project-brief 7,120,610, USD 14.24, for the same 15, its two-template drafting USD 5.72;
experiment-design-doc 6,674,388, USD 13.35, for the same 15, its two-template drafting USD 5.90;
experiment-readout 6,480,996, USD 12.96, for the same 15, its two-template drafting USD 5.06;
tracking-plan 7,440,790, USD 14.88, for the same 15, its two-template drafting USD 8.57;
problem-statement 10,533,753, USD 21.07, for 19, the usual 15 plus a three-agent gap-fill research pass and
one fact check of it, its two-template drafting USD 9.06;
business-continuity-plan 10,284,679, USD 20.57, for the same 15, its two-template drafting USD 10.10;
data-dictionary 8,859,179, USD 17.72, for 16, the usual 15 plus a seventh research dimension, its
two-template drafting USD 7.71;
use-case-specification 8,370,585, USD 16.74, for the same 15, its two-template drafting USD 7.77;
trade-study 10,479,257, USD 20.96, for 16, the usual 15 plus a seventh research dimension, its
two-template drafting USD 10.47;
test-strategy 16,344,533, USD 35.11, and positioning-statement 13,476,852, USD 30.25, for 18 each, each with
an Opus head writer and a fix agent run through the Agent tool, without which they read USD 20.20 and USD 16.25;
design-brief 11,563,997, USD 25.38, for 16, the usual 15 plus an Opus head writer (USD 8.89) run through the
Agent tool, without which it reads USD 16.49, its two-template drafting USD 6.66;
user-research-plan 14,890,444, USD 32.47, for 16, the usual 15 plus an Opus head writer (USD 8.99) run through
the Agent tool, without which it reads USD 23.48, its two-template drafting USD 15.21, USD 9.86 of it the companion;
user-research-report 19,270,748, USD 38.54, for 23, all Sonnet: a research run of two passes, with all six
dimensions in both, then the usual draft and review, plus a research agent (USD 2.99) and a fact checker (USD 1.10)
run through the Agent tool, without which it reads USD 34.45, its two-template drafting USD 18.54, USD 9.24 of it the
companion;
lean-ux-canvas 8,760,076, USD 17.52, for the same 15, all Sonnet, its single-template drafting USD 6.84;
requirements-traceability-matrix 6,798,369, USD 10.92, for the same 15, all on Sonnet 5.5, which reads cache at
half Sonnet 5's price, its two-template drafting USD 5.33;
lean-canvas 11,063,489, USD 22.96, for 16, the usual 15 on Sonnet plus an Opus head writer (USD 2.48) run through
the Agent tool, without which it reads USD 20.48, its single-template drafting USD 9.81;
platform-device-support-matrix 7,243,091, USD 11.55, for 16, the usual 15 plus one agent (USD 1.03) run through the
Agent tool, all on Sonnet 5.5, without which it reads USD 10.52, its single-template drafting USD 5.27;
design-principles 7,151,784, USD 11.60, for 17, the usual 15 plus a fix agent (USD 1.05) and a landing sweep (USD 0.80)
run through the Agent tool, all on Sonnet 5.5; the sweep's prompt lacked the words the report keys on, so it
sits inside the totals, and without both it reads USD 9.75, its single-template drafting USD 4.82;
product-principles 8,609,453, USD 13.85, for 17, the usual 15 plus a fix agent (USD 1.40) and a template trim (USD 0.68)
run through the Agent tool, all on Sonnet 5.5, without which it reads USD 11.77, its single-template drafting USD 5.79,
with its landing sweep (USD 1.21) filed outside the totals;
competitive-analysis 9,243,418, USD 15.99, for 17, the usual 15 on Sonnet 5.5 plus an Opus head writer (USD 2.69) and a
fix agent (USD 1.03) run through the Agent tool, without which it reads USD 12.27, its two-template drafting USD 6.45,
with its landing sweep (USD 1.03) filed outside the totals;
business-model-canvas 9,515,768, USD 17.24, for 17, the usual 15 on Sonnet 5.5 plus an Opus head writer (USD 4.30) and a
fix agent (USD 1.29) run through the Agent tool, without which it reads USD 11.65, its single-template drafting USD 5.69,
with its landing sweep (USD 0.80) filed outside the totals;
value-proposition-canvas 9,521,408, USD 16.70, for 17, the usual 15 on Sonnet 5.5 plus an Opus head writer (USD 3.35) and
a fix agent (USD 1.10) run through the Agent tool, without which it reads USD 12.25, its single-template drafting USD 6.43,
with its landing sweep (USD 2.34) filed outside the totals;
test-summary-report 12,123,040, USD 41.22, and spike-report 9,881,764, USD 33.21,
both drafted on Opus by per-bundle scripts that pinned no model; weighted means input x1.0, cache write
x1.25, cache read x0.1, output x5.0). Subagents only: the orchestrator's own spend is not measured.
Agent-tool subagents count only when their session also built the bundle in a workflow. Build
agents only, too (the maintainer's rule, 2026-09-29): agents that sweep counts at landing are stated on their
own line in the report and left out of every figure here, which is why issue-log and definition-of-ready read
USD 14.29 and USD 11.69 rather than their with-sweep USD 16.76 and USD 13.89. Source:
[`bundle-builds/INDEX.md`](../../bundle-builds/INDEX.md). By stage, for test-summary-report: draft
5,656,564 (USD 28.28), research 3,874,729 (USD 7.75), lens 2,591,747 (USD 5.18) - drafting is the largest stage by
both measures, and in dollars it is over two thirds of the build, because its five agents resolved to Opus
while the other ten resolved to Sonnet. *(Corrected 2026-09-22: this paragraph quoted figures about twice
these, from a generator that counted each API response two to three times, and said the review was under
half of research, which the corrected counts do not support.)* The brief and the lens scoping exist to
hold this down; if a run is far above it, the likely cause is
lenses reading the whole bundle instead of their own files, or research agents re-reading sources they do
not own.

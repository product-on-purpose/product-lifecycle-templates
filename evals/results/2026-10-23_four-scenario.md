# Four-scenario eval, acceptance criteria and incident postmortem, 2026-10-23

**Verdict: VOID on discrimination, with a held-out gap whose interval lies below zero.** Three of the four validity
gates pass. The discrimination gate fails because the matched overall gap is +0.23, against the harness's bar of 1.0.
The templates again lift scores on their own rubric criteria (+0.64). On criteria drawn from neither the template nor
its guide, the matched template arm scores **below** the control: -0.30, with a 95% interval of -0.61 to -0.04. It is
the first **matched** held-out interval in this library's runs that lies entirely below zero. The
[2026-09-03 `prd` run's](2026-09-03_two-scenario.md) matched interval was +0.11 to +0.17, and the
[2026-08-08 rerun's](2026-08-08_matched-rerun.md) spanned zero. That rerun's unmatched interval, -0.92 to -0.04, also
excluded zero, but the unmatched comparison carries the arm asymmetry the rerun was built to remove.

**The held-out gap is not a gate.** Per protocol section 4 it passes or fails nothing. These criteria were also
selected on absence, which biases them toward finding the template short. Read the negative interval with that bias
attached.

| | Generation | Judging | Panels | Scenarios | Arms | Drafts |
|---|---|---|---|---|---|---|
| Run | `sonnet` alias, which ran as `claude-sonnet-5` | seats 1 and 2 `sonnet` (`claude-sonnet-5`), seat 3 `opus` (`claude-opus-5-5`) | 2 per scenario, 3 judges each | **4** (`acceptance-criteria-001`, `-002`, `incident-postmortem-001`, `-002`) | T, T+, C, H | 2 per arm |

Harness: [`output-eval.workflow.mjs`](../harness/output-eval.workflow.mjs), unchanged, run with `args.scenarios` naming
the four scenarios.
Prompts: control [version 1](../harness/control-prompt.md), treatment [version 1](../harness/treatment-prompt.md), both
unchanged. `tools/check-eval-arm-parity.py` passed before the run.
Raw rows: [`2026-10-23_four-scenario_raw.json`](2026-10-23_four-scenario_raw.json), **120 judge-artifact rows**.
76 agents, 0 errors, 0 empty results, **about 9 minutes wall clock**, **5,835,590 subagent tokens**.
Analysis: `node evals/harness/analyze.mjs evals/results/2026-10-23_four-scenario_raw.json --seed 20260808`, a cluster
bootstrap over the 4 scenarios with 10,000 resamples. Re-running it on the published file reproduces every number
below.

**Same generation model as 2026-09-03, a different judge panel.** Both runs generated with `claude-sonnet-5`. Both
put `claude-sonnet-5` in judge seats 1 and 2 and an Opus model in seat 3: `claude-opus-5` in that run and
`claude-opus-5-5` in this one. It is also a different pair of bundles. *(Corrected 2026-12-03. This said the
2026-09-03 run judged with `claude-sonnet-5` in all three seats, repeating an error in that write-up. Its raw rows
and transcripts record Opus in seat 3. The panels still differ, by the Opus version. Four limitations found after
publication are recorded in [Known limitations, recorded 2026-12-03](#known-limitations-recorded-2026-12-03).)* *(An early draft of this result said the run generated with Sonnet 5.5. The agent
transcripts record `claude-sonnet-5` on every generation response and every seat 1 and seat 2 response. The `sonnet`
alias did not resolve to 5.5.)*

**One alteration to the raw rows, stated rather than made silently.** Twelve em-dashes appeared inside judge notes,
and this repository bans that character in every tracked file with a repo-wide CI sweep. **Each was replaced with a
spaced hyphen and nothing else changed.** All 794 numeric fields were compared before and after, and none moved. This
is the [2026-09-03 handling](2026-09-03_two-scenario.md).

---

## Validity gates

| Gate | Target (harness) | Measured | Result |
|---|---|---|---|
| Hollow separation | T minus H clearly positive | **2.42** matched, 2.46 pilot-comparable | **pass** |
| Discrimination | matched overall gap at least 1.0 | **+0.23** | **FAIL, void rather than negative** |
| Agreement | stdev of T+ overall across judges at most 0.7 | **0.58** | **pass** |
| Control sanity | C (session B) overall at least 2.0 | **3.19** | **pass** |

The hollow arm scored 1.06 to 1.07 on rubric criteria and answered **0 of 5** probes. The instrument still separates
a fluent empty document from a filled one.

**Control replication:** the same control artifacts scored 3.29 and 3.19 overall across two independent panels, a
delta of **0.10**. A gap smaller than that is not distinguishable from judging noise.

## The gaps, with intervals

| Comparison | Point | 95% interval | Lower bound |
|---|---|---|---|
| **Rubric gap, matched** (T+ vs C) | **+0.64** | +0.45 to +0.83 | +0.45 |
| **Held-out gap, matched** | **-0.30** | -0.61 to -0.04 | -0.61 |
| **Probe gap, matched** | **+0.00** | +0.00 to +0.00 | +0.00 |
| Overall gap, matched | +0.23 | +0.17 to +0.29 | +0.17 |
| Rubric gap, pilot-comparable (T vs C) | +0.64 | +0.46 to +0.82 | +0.46 |
| Held-out gap, pilot-comparable | -0.66 | -0.94 to -0.32 | -0.94 |
| Probe gap, pilot-comparable | +0.00 | +0.00 to +0.00 | +0.00 |
| Overall gap, pilot-comparable | +0.17 | -0.33 to +0.67 | -0.33 |

The probe interval is zero-width because every arm except the hollow one answered the probes almost perfectly
(4.75 to 5 of 5) in every scenario. Read it as "no variation observed", not as precision.

**Per type, matched (T+ against C in session B), point estimates over two scenarios each, no interval:**

| Type | Rubric gap | Held-out gap | Probe gap | Overall gap |
|---|---|---|---|---|
| `acceptance-criteria` | +0.45 | -0.08 | 0.00 | +0.29 |
| `incident-postmortem` | +0.83 | -0.52 | 0.00 | +0.17 |

Most of the held-out shortfall comes from `incident-postmortem`. Two clusters per type cannot support a per-type
interval worth printing, so these are descriptive only.

## What this run can and cannot say

- **It extends the circularity signature to two more bundles.** The 2026-08-08 runs found the templates scoring
  well above the control on their own criteria and no better on held-out ones. This run shows the same split for
  `acceptance-criteria` and `incident-postmortem`, and on held-out criteria the template arms do measurably worse.
- **Why the template arm might score lower on held-out criteria is not measured here.** One reading: with a fixed
  900-word budget for every arm, filling the template's sections spends words the control spends on what the
  held-out criteria reward. The judge notes point that way for one acceptance-criteria artifact, where the treatment
  "never mentions the complaint volume or problem evidence that motivates the story". That is a hypothesis from
  notes, not a finding.
- **Held-out criteria remain selected-on-absence.** Both rubrics were written on 2026-08-07, by searching the
  template and guide for absences. The protocol's Fix 2 retired that method on 2026-08-14, but neither rubric has
  been redrawn. So the caveat recorded in
  [ADR 0038](../../docs/internal/decisions/0038-what-the-circularity-signature-obliges.md) still applies: criteria
  chosen because the template lacks them are biased toward finding the template short. The `prd` rubric dates from
  the same day, so the held-out comparison with the 2026-09-03 run is like for like.
- **Four scenarios, two bundles, one date, one model set.** Nothing generalizes to the other bundles.

## Known limitations, recorded 2026-12-03

*(Pointer added 2026-12-04, updated 2026-12-05: harness version 2, under
[ADR 0096 (the eval harness controls every agent's inputs)](../../docs/internal/decisions/0096-the-eval-harness-controls-every-agents-inputs.md),
is built to close three of these four: the advisor, writers' access to the answer key, and frontmatter shown to
judges. It also answers three findings of the 2026-12-04 measurement below. Its agents start with no instruction
files. Its transcript check fails a run in which the launch message reaches an agent. And it cuts every draft to
one shared word cap before a judge sees it. A smoke run under version 2 passed the transcript check on 2026-12-05,
but no measured run has used version 2 yet, so none of these is closed in a measured run. The third limitation
below, the probe that asks for a penalised fact, is K1 in [the fix plan](../../docs/internal/eval-harness-fix-plan.md)
and stays open. So do K2 to K4, the gate calculations, the probe measure and the blind author, and each one blocks
a sixth run. The transcript check that version 2 adds fails this run, as the plan's section 3.5 records rule by
rule. No number here is re-scored.)*

An outside review on 2026-11-24 raised three of these, and a check of the agent transcripts on 2026-12-03 found the
fourth. None was known when this write-up was published. They are recorded, not measured: none is shown to move a
number above, and each one narrows what the run can claim. The harness still has all four as of this note. The
[2026-09-03 write-up](2026-09-03_two-scenario.md#known-limitations-recorded-2026-12-03) records the same four for
that run.

- **Some judges consulted a second model while scoring.** The transcripts record an advisor tool, set to
  `claude-fable-5-1`, available to every judge. Seven of the 48 judge agents received advice before they scored,
  all of them Sonnet judges in seats 1 and 2. Fifteen more Sonnet judges called it and got only overload or
  rate-limit errors. No Opus judge and no writer called it. The advice is redacted in the transcripts, so its
  effect on any score is unknown. The protocol's panel is three judge seats, and it provides for no other model
  advising them.
- **Writers could read the answer key.** The harness tells each writer to read the scenario file, and not to read
  its "Retrieval probes" and "Distractors" sections. Those sections sit in the same file, below the brief. So the
  bar is an instruction, not a construction, and protocol section 6 itself says an agent told not to look can
  look. Nothing shows that a writer read them. Every arm had the same exposure, so it would lift every arm's probe
  score rather than bias the gap.
- **One probe asks for a fact the judges are told to penalise.** In `incident-postmortem-001`, a probe asks who
  decides whether the incident changes the timeline for the reconciliation engine migration. The distractor list
  names that migration as a fact that does not belong, and the judge prompt says to penalise a document that
  includes a distractor. So a document that answers the probe risks the penalty. The other three scenarios have no
  such collision.
- **Judges saw the drafts as written.** Protocol section 5 says judges see drafts with frontmatter stripped and
  heading casing normalised, with both arms truncated to one budget. The harness's `judgePrompt` passes each
  draft's text unchanged. It sets length by instruction (`LENGTH_RULE`, about 900 words), not by truncation. One
  judge note in this run refers to a draft's "frontmatter, Summary, and Resolution sections", so at least one
  draft reached its judges with frontmatter.

### Measured 2026-12-04

A second transcript check measured what the agents received and what the judges were shown. It moves no number
above, and it narrows what the run can claim further.

- **Every agent received instruction files the protocol does not provide for.** All 76 agents received the
  maintainer's global instruction files, this repository's `AGENTS.md` and the maintainer's auto-memory index. That
  includes all 8 control writers, which the protocol says receive nothing from this library. `AGENTS.md` describes
  the library, its bundles and the guidance-comment grammar its templates use. The direction of any effect is
  unknown.
- **Every agent received an unrelated launch message.** The runtime relays the message that started a run to each
  agent, under a header saying it outranks the task text. For this run, that message was a request about a research
  crawl. All 76 agents received it. Whether any agent acted on it was not checked.
- **Some judges could see which draft used the template.** Three of the 16 treatment drafts carried a frontmatter
  block with a `source_template` field, which names the bundle a document was written from: 2 T drafts and 1 T+
  draft. Two of the three opened with the block, and the third put one title line above it. No control or hollow
  draft carried one. So 9 of the 48 judges were shown a draft that named its template.
- **T+ drafts ran longer than control drafts.** Seven of the 8 T+ drafts exceeded the 900-word instruction, with a
  median of 993 words. Five of the 8 T drafts exceeded it (median 915), and 4 of the 8 control drafts (median 888).
  Judges saw every draft at full length.

## Publication

The maintainer decided on 2026-10-25 to publish this result, under the protocol's rule that nulls and negatives get
published, and to update the efficacy wording in the library's user, technical and agent documents to match it. No
number from this run is a quality claim about any bundle, and none may be repeated without its caveats.

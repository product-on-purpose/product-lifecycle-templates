# Two-scenario eval, 2026-09-03

**Verdict: the first run that is not void.** All four validity gates pass and the bootstrap is
non-degenerate for the first time, so this run produces a countable gap with a real interval rather than a
finding about the instrument.

**What it does not produce is a verdict on the library.** Two scenarios, both `prd`. Nothing here
generalises past that one bundle, and the protocol's standing rule against cross-bundle ranking applies
with full force.

| | Generation | Judging | Panels | Scenarios | Arms | Drafts |
|---|---|---|---|---|---|---|
| Run | `claude-sonnet-5` | seats 1 and 2 `sonnet` (`claude-sonnet-5`), seat 3 `opus` (`claude-opus-5`) | 2 per scenario, 3 judges each | **2** (`prd-001`, `prd-002`) | T, T+, C, H | 2 per arm |

*(Corrected 2026-12-03. The Judging cell read `claude-sonnet-5`, as if Sonnet sat in all three seats. The raw rows
record seat 3 as `opus` on all 20 of its rows, and the agent transcripts record `claude-opus-5` on every seat 3
response. The run followed the protocol, which has put a different model in seat 3 since 2026-08-10. Only this
write-up misreported it. Four limitations found after publication are recorded in
[Known limitations, recorded 2026-12-03](#known-limitations-recorded-2026-12-03).)*

Harness: [`output-eval.workflow.mjs`](../harness/output-eval.workflow.mjs), unchanged.
Prompts: control [version 1](../harness/control-prompt.md), treatment [version 1](../harness/treatment-prompt.md), both unchanged.
Raw rows: [`2026-09-03_two-scenario_raw.json`](2026-09-03_two-scenario_raw.json), **60 judge-artifact rows**.
38 agents, 0 errors, 0 empty results, **11 minutes wall clock**, **2,364,791 subagent tokens**.

**One alteration to the raw rows, stated rather than made silently.** Five em-dashes appeared inside judge
notes, and this repository bans that character in every tracked file with a repo-wide CI sweep. **Each was
replaced with a spaced hyphen and nothing else changed.** The scores were not touched. The two earlier raw
files carry judge notes and zero em-dashes, so this is the established handling rather than a new one.

---

## Why this run exists

[The 2026-08-21 run](2026-08-21_first-runnable.md) was mechanically clean and still returned no verdict,
because it ran **one** scenario. The bootstrap in [`analyze.mjs`](../harness/analyze.mjs) resamples
**scenarios, not judge-artifact rows**, on the stated ground that three judges scoring one document are not
three independent observations. With one cluster every resample returns the same value and there is no
interval at all.

Two clusters is the minimum that produces one. **This run exists to cross that line and does nothing
else.** The design is the 2026-08-21 design with the scenario count doubled.

---

## Validity gates, all four passing for the first time

| Gate | Target | Measured | Result |
|---|---|---|---|
| Hollow separation | T minus H clearly positive | **3.00** | **pass** |
| Discrimination | gap at least about 1.0 | rubric gap **1.18**, lower bound **1.10** | **pass** |
| Agreement | stdev of T overall across judges at most about 0.7 | **0.00** matched, **0.29** pilot-comparable | **pass** |
| Control sanity | C not floored | **3.08** and **3.00** across two independent panels | **pass** |

The hollow arm scored **1.00 to 1.03** on rubric criteria and answered **0 of 5** probes, against the
treatment's 4.11 to 4.26 and 5 of 5. The instrument distinguishes a fluent empty document from a filled
one, which is the whole point of that arm.

**Control replication is the quiet result worth noticing.** The same control artifacts were scored by two
independent panels at **3.083** and **3.000**, a delta of **0.083**. Any gap smaller than that is not
distinguishable from judging noise, and the harness says so in its own output rather than leaving a reader
to work it out.

---

## The gaps, with intervals

Cluster bootstrap over 2 scenarios, 10,000 resamples, seed `20260808`. Reproducible by anyone from the raw
rows.

| Comparison | Point | 95% interval | Lower bound |
|---|---|---|---|
| **Rubric gap, matched** (T+ vs C) | **+1.18** | +1.10 to +1.26 | **+1.10** |
| **Held-out gap, matched** | **+0.14** | +0.11 to +0.17 | +0.11 |
| **Probe gap, matched** | **+0.00** | +0.00 to +0.00 | +0.00 |
| Overall gap, matched | +1.00 | +1.00 to +1.00 | +1.00 |
| Rubric gap, pilot-comparable (T vs C) | +1.00 | +0.86 to +1.14 | +0.86 |
| Held-out gap, pilot-comparable | +0.03 | +0.00 to +0.07 | +0.00 |
| Probe gap, pilot-comparable | +0.08 | +0.00 to +0.17 | +0.00 |
| Overall gap, pilot-comparable | +0.83 | +0.83 to +0.83 | +0.83 |

**Two of these intervals are zero-width and that is an artifact, not a precision claim.** The matched
overall gap reads +1.00 to +1.00 and the matched probe gap +0.00 to +0.00 because **both scenarios returned
identical values on those measures**, so every resample of two clusters returns the same number. With two
clusters a bootstrap can only ever draw from two values. Read those two rows as "no variation observed
across two scenarios", never as "measured to within zero".

---

## What the held-out gap does and does not mean

The rubric gap is **+1.18** and the held-out gap is **+0.14**. It is tempting to call that the circularity
signature and treat it as damning. **The protocol forbids that reading, and it is right to.**

**Section 4 states plainly that the held-out gap is not a gate**, and [ADR 0038](../../docs/internal/decisions/0038-what-the-circularity-signature-obliges.md)
is the record of why. Three things follow, all binding:

1. **A held-out value is neither a pass nor a fail.** There is no target, and inventing one at the moment
   of deciding is the opposite of a gate. No scope or content decision may be driven from `+0.14`.
2. **A template that does exactly what it says and no more may be working correctly.** Nothing in this
   protocol, this library, or the literature establishes that these templates *ought* to improve properties
   they never mention.
3. **The held-out criteria are selected by searching the templates for absences**, which
   **biases the measurement toward a null result by construction**. A small held-out gap is what this
   design predicts even for a template that works perfectly.

**What is genuinely new is the direction.** The two 114-agent runs of 2026-08-08 recorded the held-out gap
at **-0.03, spanning zero**. This run puts the matched held-out gap at **+0.14 with an interval of +0.11 to
+0.17, which excludes zero**, and the pilot-comparable equivalent at **+0.03, whose interval touches zero at
its lower bound**. That is a movement from "indistinguishable from nothing" to "small and positive" on the
matched comparison. **It is not a pass, because there is nothing to pass.** It is the first time the number
has had a sign the interval supports.

---

## The probe gap is the uncomfortable number, and it is also not a gate

**Treatment and control both answered essentially every reader probe.** Matched probe gap is **exactly
0.00**; the control arms answered 4.92 and 5.00 of 5 against the treatment's 5.00.

Probes ask whether a reader can get real questions answered from the document. On these two scenarios, a
competent writer with no template answered them as well as a writer with one. **That is worth saying out
loud**, and it is worth saying with the same discipline applied to the held-out gap above: **the probe gap
is not on the validity-gate list either**, so it cannot be used to fail the bundle any more than the
held-out gap can be used to pass it.

The judges' own notes are where the texture is, and they cut both ways. The control artifacts were repeatedly
described as the strongest on evidence and reasoning, with one judge calling the control's "what we're told
versus what we're concluding" section *"the clearest decision-vs-input separation in the set"*. The same
judges recorded that the control had **no functional requirements list, no priority markers, and no
UX or error-state coverage at all**, against a brief that explicitly asked for enough detail to size the
work. The template appears to buy structural completeness rather than analytical quality, on two scenarios.

---

## Limits, stated rather than discovered later

- **Two scenarios, one bundle.** Every number here is a property of `prd` times `claude-sonnet-5` times
  2026-09-03. Nothing generalises to the other 26 bundles, and the protocol's rule against ranking bundles
  against each other is not softened by a wider interval.
- **Two clusters is the floor, not a comfortable sample.** The intervals are wide where the data varies and
  zero-width where it does not, and both are honest reports of a two-cluster bootstrap.
- **The hollow arm ran on `prd-001` only, by design**, since it never reads the scenario and one calibration
  artifact per type is the harness's stated intent. Its n is 6 where the other arms are 12.
- **Held-out criteria remain selected-on-absence**, the bias ADR 0038 records and does not claim to have
  fixed.
- **This run measured output quality by LLM judges.** It says nothing about whether a human writing a real
  document is helped, which is what WP-31 and WP-33 exist to find out and what zero real fills means the
  library still cannot answer.

---

## Known limitations, recorded 2026-12-03

*(Pointer added 2026-12-04, updated 2026-12-05: harness version 2, under
[ADR 0096 (the eval harness controls every agent's inputs)](../../docs/internal/decisions/0096-the-eval-harness-controls-every-agents-inputs.md),
is built to close three of these four: the advisor, writers' access to the answer key, and frontmatter shown to
judges. It also cuts every draft to one shared word cap before a judge sees it. The 2026-12-04 measurement below
found treatment drafts longer than control drafts, each shown to judges at full length. A smoke run under version 2
passed the transcript check on 2026-12-05, but no measured run has used version 2 yet, so none of these is closed
in a measured run. The third limitation below, the probe that asks for a penalised fact, is K1 in
[the fix plan](../../docs/internal/eval-harness-fix-plan.md) and stays open. So do K2 to K4, the gate
calculations, the probe measure and the blind author, and each one blocks a sixth run. The transcript check that
version 2 adds fails this run, as the plan's section 3.5 records rule by rule. No number here is re-scored.)*

An outside review on 2026-11-24 raised three of these, and a check of the agent transcripts on 2026-12-03 found the
fourth. None was known when this write-up was published. They are recorded, not measured: none is shown to move a
number above, and each one narrows what the run can claim. The harness still has all four as of this note.

- **Half the judges consulted a second model while scoring.** The transcripts record an advisor tool, set to
  `claude-fable-5`, available to every judge. Twelve of the 24 judge agents received advice before they scored: 6
  of the 16 Sonnet judges and 6 of the 8 Opus judges. Three more judges called it and got only rate-limit errors.
  No writer called it. The advice is redacted in the transcripts, so its effect on any score is unknown. The
  protocol's panel is three judge seats, and it provides for no other model advising them.
- **Writers could read the answer key.** The harness tells each writer to read the scenario file, and not to read
  its "Retrieval probes" and "Distractors" sections. Those sections sit in the same file, below the brief. So the
  bar is an instruction, not a construction, and protocol section 6 itself says an agent told not to look can
  look. Nothing shows that a writer read them. Every arm had the same exposure, so it would lift every arm's probe
  score rather than bias the gap.
- **One probe asks for a fact the judges are told to penalise.** In `prd-001`, a probe asks whether the long-haul
  trucking division's dispatch system is in scope. The distractor list names that division as a fact that does
  not belong, and the judge prompt says to penalise a document that includes a distractor. So a document that
  answers the probe risks the penalty. `prd-002` has no such collision.
- **Judges saw the drafts as written.** Protocol section 5 says judges see drafts with frontmatter stripped and
  heading casing normalised, with both arms truncated to one budget. The harness's `judgePrompt` passes each
  draft's text unchanged. It sets length by instruction (`LENGTH_RULE`, about 900 words), not by truncation.

### Measured 2026-12-04

A second transcript check measured what the judges were shown. It moves no number above, and it narrows what the
run can claim further.

- **Most judges could see which draft used the template.** Six of the 8 treatment drafts opened with frontmatter
  carrying `source_template: prd`, the field that names the bundle a document was written from. That was 2 of the 4
  T drafts and all 4 T+ drafts. No control or hollow draft carried one. So 18 of the 24 judges were shown a draft
  that named its template, including all 12 judges in session B. Session B holds the matched comparison that every
  gate is keyed on, so every score behind the discrimination gate came from a judge who could see the label.
- **Treatment drafts ran longer than control drafts.** All 8 treatment drafts exceeded the 900-word instruction. The
  T drafts' median was 986 words and the T+ drafts' was 1,065. One of the 4 control drafts exceeded it, and their
  median was 863. Judges saw every draft at full length.
- **The transcripts record no instruction files and no relayed launch message for this run's agents.** This run's
  runtime recorded only two kinds of injected context, the tool and skill listings, where the 2026-10-23 runtime
  recorded sixteen. So for the instruction files, this is the record's silence rather than proof that none arrived.
  A relayed message arrives as an ordinary message, and none is recorded. The 2026-10-23 transcripts record both
  for every agent.

---

## What may be done with these numbers

**Publication is a maintainer decision and this file does not make it.** What the protocol already settles:

- The gap **must** be reported with its scenario count and interval, never as a bare point estimate, and a
  regression threshold reads the **lower bound**.
- **Nulls and negatives get published.** The probe gap of 0.00 is part of this result, not a footnote to it.
- Any published surface names the generation model, the judge models, and the run date, because the gap is a
  property of all three.

**No number here may be quoted into a bundle's metadata, a README, or a marketing surface without the
maintainer deciding that two scenarios of one type is enough to carry it.** The honest summary of this run
is one sentence: **the instrument now works, and on two `prd` scenarios the template buys about a point of
structural completeness on its own criteria, a fraction of that on criteria chosen to be independent, and
nothing measurable on whether a reader can answer their questions.**

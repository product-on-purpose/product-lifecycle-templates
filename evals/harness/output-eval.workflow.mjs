// what-it-is:   the EV-1 efficacy eval harness, version 2
// what-it-does: runs four arms (treatment, matched treatment, control, hollow) over the scenario bank
//               and scores them blind, in session-matched panels
// why:          the library's quality claim is argued, not measured; this is the attempt to measure it
//               without publishing a number a skeptic can take apart
// used-by:      NOT run directly. evals/harness/build-run.mjs inserts the inputs and the shared functions into a
//               copy of this file, and evals/harness/run-eval.mjs launches that copy. See evals/README.md.
//
// READ docs/internal/eval-protocol.md BEFORE CHANGING ANYTHING HERE, then docs/internal/eval-harness-fix-plan.md.
// Several choices in this file look like they could be simplified and cannot: the hollow arm, the shared length
// budget, the judge order, the two-session judging split, and the complete-or-void rule each close a specific way
// the number could be wrong, and each is named in those documents with the threat it answers.
//
// WHAT CHANGED IN VERSION 2 (2026-12-04, ADR 0096). Version 1 told each agent to read its inputs from disk. So
// writers could open the answer key, judges read rubric notes that named the treatment arm, and two arms read
// whole prompt files that coached them differently. Every input now arrives inside the prompt, each role gets only
// its own segments, and every agent runs as a tool-less agent type with no instruction files. Judges see each
// draft through one cleaning function. A run with any missing or malformed result is void.

export const meta = {
  name: 'ev1-output-eval',
  description: 'Four-arm blind efficacy eval over the template bundles, session-matched, harness version 2',
  phases: [
    { title: 'Preflight', detail: 'one tool-less agent confirms it has no tools and no instruction files' },
    { title: 'Generate', detail: 'treatment, matched treatment, control and hollow arms per scenario' },
    { title: 'Judge', detail: 'two blind panels per scenario, each scoring one treatment against the same control' },
  ],
}

// ===== BUILD-INSERTED: LIB =====
// build-run.mjs replaces this region with evals/harness/eval-lib.mjs.
// ===== END BUILD-INSERTED: LIB =====

// ===== BUILD-INSERTED: INPUTS =====
// build-run.mjs replaces this region with every input, as JSON data.
const INPUTS = null
// ===== END BUILD-INSERTED: INPUTS =====

if (!INPUTS) {
  throw new Error('This is the source harness, and it holds no inputs. Build and launch it with: node evals/harness/run-eval.mjs --out <name>. See evals/README.md.')
}
if (INPUTS.harnessVersion !== HARNESS_VERSION) {
  throw new Error('The built inputs are for harness version ' + INPUTS.harnessVersion + ', and this script is version ' + HARNESS_VERSION + '. Rebuild.')
}
// The build fixes the scenarios and the draft count. A run that passes its own args could silently differ from
// the roster the transcript check holds it to, so any args at all stop the run.
if (typeof args !== 'undefined' && args !== null && !(typeof args === 'object' && Object.keys(args).length === 0)) {
  throw new Error('This run takes no args. Choose scenarios and drafts when building it: node evals/harness/run-eval.mjs --help')
}

const SCENARIOS = INPUTS.scenarios
const GENERATIONS = INPUTS.generations
const WORD_CAP = INPUTS.wordCap
const ROSTER = rosterFor(SCENARIOS, GENERATIONS)

// Every problem that makes the run incomplete. Version 1 dropped a short draft, judged any two survivors and
// dropped a verdict it could not un-blind, each silently. Here each one is recorded, and any one voids the run.
const problems = []
const promptHashes = {}

function send(prompt, opts) {
  promptHashes[opts.label] = sha256Hex(prompt)
  return agent(prompt, opts)
}

// Preflight: a cheap early warning before any writer starts. The transcript check is the proof; this only stops
// a misconfigured run before it spends. Its answer goes into no scored context.
phase('Preflight')
const preflight = await send(PREFLIGHT_PROMPT, {
  label: PREFLIGHT_LABEL,
  phase: 'Preflight',
  schema: PREFLIGHT_SCHEMA,
  model: PREFLIGHT_MODEL,
  effort: 'low',
  agentType: 'eval-judge',
})
if (!preflight) throw new Error('Preflight agent returned nothing. Stopping before any writer starts.')
// A headless launch relays no request to any agent, so a preflight that reports one contradicts the transcript
// check before it runs. Its quote is not repeated here, because the raw file is published.
const relayedChars = String(preflight.relayedRequest || '').trim().length
if (preflight.tools.length || preflight.instructionFiles || relayedChars) {
  throw new Error('Preflight agent reports tools ' + JSON.stringify(preflight.tools) + ', instruction files ' + preflight.instructionFiles + ' and a relayed request of ' + relayedChars + ' characters. Stopping before any writer starts.')
}
log('preflight clean: no tools, no instruction files, no relayed request')

const TYPES = INPUTS.types

// One generation job per arm per draft. The four arms and what each isolates are tabulated in
// evals/harness/treatment-prompt.md; the short version is that T+ minus C is the interpretable gap,
// T minus C is the pilot's comparison re-measured, and T minus T+ is what one paragraph of generic advice
// buys on top of a template.
function generationJobs(s) {
  const t = TYPES[s.type]
  const jobs = []
  for (let gen = 1; gen <= GENERATIONS; gen++) {
    for (const arm of armsFor(s)) {
      jobs.push({
        arm: arm,
        gen: gen,
        scenario: s.id,
        type: s.type,
        label: writerLabel(gen, arm, s.id),
        prompt: writerPrompt(arm, {
          type: s.type,
          brief: s.brief,
          template: t.template,
          guide: t.guide,
          controlInstruction: t.controlInstruction,
          treatmentInstruction: t.treatmentInstruction,
          gen: gen,
          generations: GENERATIONS,
        }),
      })
    }
  }
  return jobs
}

// SEAT 3 RUNS A DIFFERENT MODEL FROM THE GENERATOR, AND THAT IS THE ENTIRE POINT OF IT.
//
// Until 2026-08-10 all three judge seats ran on sonnet, so every score came from the same model that wrote the
// documents being scored. Seat 3 now runs opus. Every model reachable from this harness is a Claude model, so a
// shared-vendor scoring idiosyncrasy is untouched; what the seat buys is narrower and real: a quirk specific to
// sonnet can no longer sweep all three seats unnoticed. The seats are JUDGE_SEATS in eval-lib.mjs.
//
// TWO judging sessions per scenario per draft, and this is not a cosmetic split. Session A shows {T, C} plus H
// where it exists, and session B shows {Tplus, C} plus H. Each treatment is compared against the control inside
// a panel of the same size and shape. The split also scores the IDENTICAL control document in two panels, which
// estimates judging noise directly. The sessions are SESSIONS in eval-lib.mjs.

// Generate a scenario's drafts, then judge them, per scenario. pipeline rather than a global barrier: a scenario
// whose drafts finish first starts judging immediately instead of waiting for the slowest scenario in the bank.
const perScenario = await pipeline(
  SCENARIOS,

  // Stage 1: every arm, every draft, for this scenario.
  (s) => {
    const jobs = generationJobs(s)
    return parallel(
      jobs.map((g) => () =>
        send(g.prompt, { label: g.label, phase: 'Generate', model: WRITER_MODEL, effort: 'medium', agentType: 'eval-writer' })
          .then((text) => ({ arm: g.arm, gen: g.gen, scenario: g.scenario, label: g.label, text: text }))
      )
    ).then((made) => {
      const drafts = []
      jobs.forEach((g, i) => {
        const d = made[i]
        if (!d || typeof d.text !== 'string' || d.text.trim().length < 200) {
          problems.push({ stage: 'generate', label: g.label, problem: 'no usable draft returned' })
          return
        }
        // One cleaned view per draft, shared by every panel that shows it, so both sessions see identical text.
        const view = judgeView(d.text, { wordCap: WORD_CAP, names: new Set(s.names) })
        if (view.shownWords < MIN_SHOWN_WORDS) {
          problems.push({ stage: 'generate', label: g.label, problem: 'the draft shows ' + view.shownWords + ' words once cleaned' })
          return
        }
        drafts.push({ arm: d.arm, gen: d.gen, scenario: d.scenario, label: d.label, view: view, viewHash: sha256Hex(view.text) })
      })
      log(s.id + ': generated ' + drafts.length + ' of ' + jobs.length + ' drafts')
      return { scenario: s, drafts: drafts }
    })
  },

  // Stage 2: two panels per draft, three judges each.
  ({ scenario, drafts }) => {
    const t = TYPES[scenario.type]
    const jobs = []
    for (let gen = 1; gen <= GENERATIONS; gen++) {
      for (const session of SESSIONS) {
        const wanted = sessionArms(scenario, session)
        const inSession = wanted.map((arm) => drafts.find((d) => d.gen === gen && d.arm === arm)).filter(Boolean)
        if (inSession.length !== wanted.length) {
          for (const seat of JUDGE_SEATS) {
            problems.push({ stage: 'judge', label: judgeLabel(seat, session.id, gen, scenario.id), problem: 'panel incomplete: has ' + inSession.length + ' of ' + wanted.length + ' drafts' })
          }
          continue
        }
        for (const seat of JUDGE_SEATS) {
          jobs.push({ gen: gen, session: session.id, seat: seat, inSession: inSession })
        }
      }
    }
    return parallel(jobs.map((job) => () => {
      const ordered = judgeOrder(job.inSession, job.seat.id, job.gen)
      const shown = ordered.map((d, i) => ({ label: LABELS[i], arm: d.arm, draft: d }))
      const labels = shown.map((a) => a.label)
      const label = judgeLabel(job.seat, job.session, job.gen, scenario.id)
      return send(
        judgePrompt({
          type: scenario.type,
          rubric: t.rubric,
          scenario: scenario.judgeScenario,
          probes: scenario.probes,
          distractors: scenario.distractors,
          shown: shown.map((a) => ({ label: a.label, text: a.draft.view.text })),
        }),
        { label: label, phase: 'Judge', schema: scoreSchema(labels, scenario.probes), model: job.seat.model, effort: 'high', agentType: 'eval-judge' }
      ).then((v) => ({
        scenarioId: scenario.id,
        probesAsked: scenario.probes,
        gen: job.gen,
        session: job.session,
        judge: job.seat.id,
        judgeModel: job.seat.model,
        label: label,
        labels: labels,
        shown: shown,
        verdict: v,
      }))
    }))
  }
)

// Un-blind and aggregate. Each judge's schema lists exactly the labels it was shown, so a verdict either maps
// cleanly or voids the run. Version 1 matched labels by a cascade of patterns and dropped what it could not read.
const rows = []
for (const scenarioResult of (perScenario || [])) {
  if (!scenarioResult) {
    problems.push({ stage: 'pipeline', label: null, problem: 'a scenario returned nothing' })
    continue
  }
  for (const r of scenarioResult) {
    if (!r) {
      problems.push({ stage: 'judge', label: null, problem: 'a judge job returned nothing' })
      continue
    }
    const why = verdictProblem(r.verdict, r.labels, r.probesAsked)
    if (why) {
      problems.push({ stage: 'judge', label: r.label, problem: why })
      continue
    }
    for (const a of r.verdict.artifacts) {
      const position = r.labels.indexOf(a.label)
      const d = r.shown[position].draft
      rows.push({
        scenario: r.scenarioId, gen: r.gen, session: r.session, judge: r.judge, judgeModel: r.judgeModel, arm: d.arm,
        rubric: a.rubricMean, heldOut: a.heldOutMean, probes: a.probesAnswered, probesAsked: r.probesAsked, overall: a.overall,
        notes: a.notes,
        position: position + 1,
        originalWords: d.view.originalWords, cleanedWords: d.view.cleanedWords, shownWords: d.view.shownWords,
        truncated: d.view.truncated, comments: d.view.comments, markerLines: d.view.removed.markerLines,
      })
    }
  }
}

// The rows must be exactly the expected ones, repeats counted: one per artifact each rostered judge scored.
const wantKeys = expectedRowKeys(SCENARIOS, GENERATIONS)
const gotKeys = rows.map(rowKey).sort()
if (gotKeys.join('\n') !== wantKeys.join('\n')) {
  problems.push({ stage: 'rows', label: null, problem: 'returned ' + gotKeys.length + ' rows that do not match the ' + wantKeys.length + ' expected' })
}

const expectedJudges = ROSTER.filter((e) => e.role === 'judge').length
const judgedLabels = new Set()
for (const scenarioResult of (perScenario || [])) {
  for (const r of (scenarioResult || [])) if (r && !verdictProblem(r.verdict, r.labels, r.probesAsked)) judgedLabels.add(r.label)
}
if (judgedLabels.size !== expectedJudges) {
  problems.push({ stage: 'roster', label: null, problem: 'usable verdicts from ' + judgedLabels.size + ' of ' + expectedJudges + ' rostered judges' })
}
const complete = problems.length === 0
if (!complete) log('RUN INCOMPLETE, every gate is void: ' + JSON.stringify(problems.slice(0, 6)))
log('aggregated ' + rows.length + ' judge-artifact rows')

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)
const stdev = (xs) => {
  if (xs.length < 2) return null
  const m = mean(xs)
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1))
}

// Session-scoped selection. Every gap below is computed WITHIN a session, never across one, because a
// cross-session gap would compare documents judged in different comparison sets. The probe score is read as a share
// of the probes its scenario asks, never as a count, because scenarios ask different numbers (protocol section 3).
const sel = (arm, field, opts = {}) => rows
  .filter((r) => r.arm === arm)
  .filter((r) => (opts.session ? r.session === opts.session : true))
  .filter((r) => (opts.scenario ? r.scenario === opts.scenario : true))
  .map((r) => (field === 'probeShare' ? probeShare(r) : r[field]))

const armBlock = (arm, session) => ({
  n: sel(arm, 'overall', { session }).length,
  rubric: mean(sel(arm, 'rubric', { session })),
  heldOut: mean(sel(arm, 'heldOut', { session })),
  probeShare: mean(sel(arm, 'probeShare', { session })),
  overall: mean(sel(arm, 'overall', { session })),
})

const summary = { harnessVersion: HARNESS_VERSION, complete: complete, generations: GENERATIONS, byArm: {}, gaps: {}, gates: {}, perScenario: {}, controlReplication: {}, lengths: {} }

summary.byArm = {
  T: armBlock('T', 'A'),
  Tplus: armBlock('Tplus', 'B'),
  C_sessionA: armBlock('C', 'A'),
  C_sessionB: armBlock('C', 'B'),
  H_sessionA: armBlock('H', 'A'),
  H_sessionB: armBlock('H', 'B'),
}

// Subtraction that refuses to invent a zero: mean([]) is null, and null minus null is 0 in JavaScript.
const diff = (a, b) => (a === null || b === null || a === undefined || b === undefined) ? null : a - b

const gapOn = (treatArm, treatSession, field) => diff(
  mean(sel(treatArm, field, { session: treatSession })),
  mean(sel('C', field, { session: treatSession }))
)

summary.gaps = {
  // PRIMARY: the matched comparison. Both arms received the identical discipline instruction, so this gap is
  // attributable to the template and to nothing else.
  matched: {
    rubricGap: gapOn('Tplus', 'B', 'rubric'),
    heldOutGap: gapOn('Tplus', 'B', 'heldOut'),
    probeGap: gapOn('Tplus', 'B', 'probeShare'),
    overallGap: gapOn('Tplus', 'B', 'overall'),
  },
  // Session A: the unmatched treatment against the same control. The key keeps its version 1 name so analyze.mjs
  // reads both versions; on a version 2 run it is not comparable with the pilot (plan section 7).
  pilotComparable: {
    rubricGap: gapOn('T', 'A', 'rubric'),
    heldOutGap: gapOn('T', 'A', 'heldOut'),
    probeGap: gapOn('T', 'A', 'probeShare'),
    overallGap: gapOn('T', 'A', 'overall'),
  },
  // What one paragraph of generic advice buys ON TOP of a template. Cross-session by necessity, and flagged as
  // such: it is a decomposition aid, not a gate input.
  instructionEffect_crossSession: {
    rubricGap: diff(mean(sel('Tplus', 'rubric', { session: 'B' })), mean(sel('T', 'rubric', { session: 'A' }))),
    heldOutGap: diff(mean(sel('Tplus', 'heldOut', { session: 'B' })), mean(sel('T', 'heldOut', { session: 'A' }))),
    overallGap: diff(mean(sel('Tplus', 'overall', { session: 'B' })), mean(sel('T', 'overall', { session: 'A' }))),
  },
  hollowSeparation_matched: summary.byArm.H_sessionB.n
    ? summary.byArm.Tplus.overall - summary.byArm.H_sessionB.overall
    : null,
  hollowSeparation_pilotComparable: summary.byArm.H_sessionA.n
    ? summary.byArm.T.overall - summary.byArm.H_sessionA.overall
    : null,
}

// The same control documents, scored by two independent panels. A gap smaller than this delta is not
// distinguishable from judging noise. The panels differ in their treatment draft, so read it as cross-panel spread.
summary.controlReplication = {
  sessionA_overall: summary.byArm.C_sessionA.overall,
  sessionB_overall: summary.byArm.C_sessionB.overall,
  delta: (summary.byArm.C_sessionA.overall === null || summary.byArm.C_sessionB.overall === null)
    ? null
    : summary.byArm.C_sessionA.overall - summary.byArm.C_sessionB.overall,
  note: 'identical artifacts, independent panels; any gap smaller than this delta is not distinguishable from judging noise',
}

// The gate definitions are unchanged from version 1. Three of them differ from the protocol (plan section 2, K2),
// and that is recorded rather than fixed here, because gate definitions are protocol decisions.
summary.gates = {
  hollowSeparation: summary.byArm.H_sessionB.n
    ? (summary.gaps.hollowSeparation_matched >= 1.0 ? 'pass' : 'FAIL, instrument measures form')
    : 'not run',
  discrimination: summary.gaps.matched.overallGap >= 1.0 ? 'pass' : 'FAIL, void rather than negative',
  agreement: (() => {
    const s = stdev(sel('Tplus', 'overall', { session: 'B' }))
    return s === null ? 'n/a' : (s <= 0.7 ? 'pass' : 'FAIL, rubric ambiguous')
  })(),
  controlSanity: (summary.byArm.C_sessionB.overall ?? 0) >= 2.0 ? 'pass' : 'FAIL, control drifted to a strawman',
  agreementStdev: stdev(sel('Tplus', 'overall', { session: 'B' })),
  agreementStdev_pilotComparable: stdev(sel('T', 'overall', { session: 'A' })),
}
if (!complete) {
  for (const g of ['hollowSeparation', 'discrimination', 'agreement', 'controlSanity']) summary.gates[g] = 'VOID, incomplete run'
}

for (const s of SCENARIOS) {
  summary.perScenario[s.id] = {
    // A report on a probe gap names each scenario's probe count, and any scenario with no distractor.
    probesAsked: s.probes,
    distractors: s.distractors,
    T: mean(sel('T', 'overall', { session: 'A', scenario: s.id })),
    Tplus: mean(sel('Tplus', 'overall', { session: 'B', scenario: s.id })),
    C_A: mean(sel('C', 'overall', { session: 'A', scenario: s.id })),
    C_B: mean(sel('C', 'overall', { session: 'B', scenario: s.id })),
    H_A: mean(sel('H', 'overall', { session: 'A', scenario: s.id })),
    H_B: mean(sel('H', 'overall', { session: 'B', scenario: s.id })),
  }
}

// Lengths per unique draft, by arm: the cap cuts long drafts, and treatment drafts run longer, so the cut rate
// is reported rather than assumed.
const allDrafts = []
for (const scenarioResult of (perScenario || [])) {
  for (const r of (scenarioResult || [])) {
    if (!r) continue
    for (const a of r.shown) if (!allDrafts.some((d) => d.label === a.draft.label)) allDrafts.push(a.draft)
  }
}
summary.lengths = lengthsByArm(allDrafts)

log('MATCHED  T+ ' + JSON.stringify(summary.byArm.Tplus) + ' | C(B) ' + JSON.stringify(summary.byArm.C_sessionB))
log('SESSION A T ' + JSON.stringify(summary.byArm.T) + ' | C(A) ' + JSON.stringify(summary.byArm.C_sessionA))
log('gaps.matched ' + JSON.stringify(summary.gaps.matched))
log('gates ' + JSON.stringify(summary.gates))
log('lengths ' + JSON.stringify(summary.lengths))

// Spend: turn-level output tokens, an upper bound on this run's output and nothing about its input.
const spend = (typeof budget !== 'undefined' && budget)
  ? {
      outputTokensTurnUpperBound: budget.spent(),
      turnBudgetTotal: budget.total,
      note: 'Turn-level output tokens, upper bound, output only.',
    }
  : { outputTokensTurnUpperBound: null, turnBudgetTotal: null, note: 'budget global unavailable in this runtime' }

return {
  summary,
  rows,
  meta: {
    harnessVersion: HARNESS_VERSION,
    complete: complete,
    problems: problems,
    controlPromptVersion: 1,
    treatmentPromptVersion: 1,
    generations: GENERATIONS,
    wordCap: WORD_CAP,
    sessions: SESSIONS,
    scenarios: SCENARIOS.map((s) => s.id),
    rosterSize: ROSTER.length,
    judgeRows: rows.length,
    inputDigests: INPUTS.digests,
    build: INPUTS.build,
    // The preflight's own report, without its quote of the relayed request: the raw file is published, and the
    // quote would publish whatever the launching session said. A hash and a length are enough to compare.
    preflight: {
      tools: preflight.tools,
      instructionFiles: preflight.instructionFiles,
      relayedRequestSha256: sha256Hex(String(preflight.relayedRequest || '').trim()),
      relayedRequestChars: String(preflight.relayedRequest || '').trim().length,
    },
    promptHashes: promptHashes,
    viewHashes: allDrafts.map((d) => ({ label: d.label, sha256: d.viewHash })),
    spend,
  },
}

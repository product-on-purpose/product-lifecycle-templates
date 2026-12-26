#!/usr/bin/env node
// what-it-is:   the post-run analysis for an EV-1 eval result
// what-it-does: turns a run's raw judge-artifact rows into gaps carrying bootstrap confidence intervals
// why:          eval-protocol.md section 7 requires every gap be reported with an interval and never as a
//               bare point estimate, and the 2026-08-08 pilot shipped without one
// used-by:      node evals/harness/analyze.mjs <raw-rows.json> [--seed N] [--iterations N]
//
// WHY THIS IS A SEPARATE SCRIPT AND NOT PART OF THE HARNESS
//
// Workflow scripts cannot call Math.random: the runtime forbids it because a resumed run must replay
// identically, and a random draw would make the replay diverge from the original. A bootstrap is nothing
// but random draws. So the harness produces rows and this script, running under plain node, produces the
// intervals. It uses a SEEDED generator anyway, so two runs over the same rows give the same interval and
// a published number can be recomputed by anyone.
//
// THE ONE STATISTICAL CHOICE THAT MATTERS
//
// It resamples SCENARIOS, not rows. Three judges scoring the same document are not three independent
// observations of anything, and two drafts of one scenario share that scenario's difficulty. Resampling
// rows would treat all of that as independent evidence and return a tight, confident, wrong interval.
// Resampling whole scenarios and taking every row beneath them is the cluster bootstrap, and with six
// clusters it returns a wide interval. That width is the honest precision of a six-scenario pilot, and it
// is the reason the protocol says regression thresholds read the lower bound rather than the point.

import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { probeShare } from './eval-lib.mjs'

const argv = process.argv.slice(2)
const path = argv.find((a) => !a.startsWith('--'))
const flag = (name, fallback) => {
  const i = argv.indexOf('--' + name)
  return i === -1 ? fallback : Number(argv[i + 1])
}

const SEED = flag('seed', 20260808)
const ITERATIONS = flag('iterations', 10000)

if (!path) {
  console.error('usage: node evals/harness/analyze.mjs <raw-rows.json> [--seed N] [--iterations N]')
  console.error('  the json is one of the six reviewed pre-version-2 files, or a version-2 NAME_raw.json with its')
  console.error('  NAME_check.json and NAME_provenance.json beside it')
  process.exit(2)
}

// The file is read once, and the same bytes are hashed and parsed, so nothing can change between the two.
const text = readFileSync(path).toString('utf8')
const lfSha = createHash('sha256').update(text.split('\r\n').join('\n'), 'utf8').digest('hex')
const raw = JSON.parse(text)
const rows = Array.isArray(raw) ? raw : (raw.rows ?? [])

if (!rows.length) {
  // Fail loudly on an empty input. The pilot's un-blinding bug produced a completed run with zero
  // aggregated rows whose summary read as a clean null, and the only reason it was caught is that the
  // gates failed closed. Nothing here may report a confident number over no data.
  console.error('FAIL: no rows found in ' + path)
  console.error('      A run that produced no aggregated rows is not a null result. It is a broken run.')
  process.exit(1)
}

// A run counts only if its transcript check passed. The check is what proves each agent got its inputs and nothing
// else, and the 2026-09-03 and 2026-10-23 runs show that a clean-looking result proves nothing about that.
//
// The six files written before harness version 2 are recognised by the SHA-256 of their bytes, with LF line
// endings, and by nothing else. Each was reviewed when this guard was added, and is analysed exactly as before.
// Recognising them by shape instead (a bare array, or no version field) would let any file opt out of the guard by
// dropping a field. Every other file must be a version-2 result, with the check report and the provenance record
// the launcher wrote beside it: both passed, under a final launch policy, not a smoke run, for these exact bytes.
// See docs/internal/decisions/0096-the-eval-harness-controls-every-agents-inputs.md.
const REVIEWED_PRE_V2 = new Set([
  'bc278a5875f4f2e48adc7e729f6e4c8c21f1ac1953592cebd3bcd3739b558466', // 2026-08-08_matched-rerun_run1_raw.json
  '51a671919c0bcb252f37ed10e05e2e19e10d87970dbd1c8e7ae4b154914a20c7', // 2026-08-08_matched-rerun_run2_raw.json
  '2bdb20b5190a4ef000835473dc9735233f61558c3ddf78980a2819d9203f2c2e', // 2026-08-08_pilot_raw.json
  '67de93ec62bf78610ce76638b2242f11bf644ee6281ee70ddfe181b619e40d5e', // 2026-08-21_first-runnable_raw.json
  'b9913cb292185540c4ccab2bdd2bd5822a92bcca15420503393ca46f321bc8ae', // 2026-09-03_two-scenario_raw.json
  '416cfa004ef348d4e0123a19aae382710b6be9e9445ec3305712712e8018f400', // 2026-10-23_four-scenario_raw.json
])
const preV2 = REVIEWED_PRE_V2.has(lfSha)

function readBeside(suffix) {
  const p = path.replace(/_raw\.json$/, suffix)
  if (!existsSync(p)) return { missing: p }
  try {
    return { value: JSON.parse(readFileSync(p, 'utf8')) }
  } catch {
    return { missing: p }
  }
}

function v2Problem() {
  if (Array.isArray(raw) || !raw || typeof raw !== 'object' || !raw.meta || raw.meta.harnessVersion !== 2) {
    return 'it is neither one of the six reviewed pre-version-2 files nor a harness-version-2 result'
  }
  // An eval run's result carries no kind. Anything that names one, such as a review run, measures nothing, and its
  // rows are not scores. See docs/internal/eval-blind-review-plan.md.
  if (raw.meta.kind !== undefined) return 'it is a ' + JSON.stringify(raw.meta.kind) + ' run, which measures nothing; a review run is read by evals/harness/review-report.mjs'
  if (!/_raw\.json$/.test(path)) return 'a version-2 raw file must be named NAME_raw.json, with NAME_check.json and NAME_provenance.json beside it'
  const report = readBeside('_check.json')
  if (report.missing) return 'no transcript check report sits beside it (' + report.missing + ')'
  const r = report.value
  if (r.kind !== undefined) return 'its check report is for a ' + JSON.stringify(r.kind) + ' run, which measures nothing'
  if (r.verdict !== 'pass') return 'its transcript check failed, so the run is void'
  if (r.policyProvisional !== false) return 'its transcript check ran under a provisional launch policy'
  if (r.smoke !== false) return 'it is a smoke run, which tests the launcher and measures nothing'
  if (r.rawSha256 !== lfSha) return 'its check report was made for a different raw file'
  const prov = readBeside('_provenance.json')
  if (prov.missing) return 'no provenance record sits beside it (' + prov.missing + ')'
  const v = prov.value
  if (v.kind !== undefined) return 'its provenance is for a ' + JSON.stringify(v.kind) + ' run, which measures nothing'
  if (v.verdict !== 'pass') return 'its launch was void: ' + JSON.stringify(v.problems || [])
  if (v.policyProvisional !== false) return 'it was launched under a provisional launch policy'
  if (!v.build || v.build.smoke !== false) return 'its provenance does not record a measured run'
  if (v.rawSha256 !== lfSha) return 'its provenance record was made for a different raw file'
  return null
}

if (!preV2) {
  const problem = v2Problem()
  if (problem) {
    console.error('FAIL: ' + problem)
    console.error('      A run is analysed only when its transcript check and its launch both passed. See ADR 0096.')
    process.exit(1)
  }
}
// Session A compared T with C on the pilot's terms until version 2. Version 2 changes what judges see and what
// writers receive, so its session A is not comparable with the pilot and is not labelled as if it were.
const SESSION_A = preV2 ? 'pilot-comparable' : 'session A, unmatched treatment'

// The probe score. A version-2 row names how many probes its scenario asked, and its score is the share answered, so
// every scenario counts equally whatever number it holds (protocol section 3). The six earlier files hold counts out of
// five and no total. They keep their counts, so every published number still recomputes.
const PROBE_FIELD = preV2 ? 'probes' : 'probeShare'
const PROBE_LABEL = preV2 ? 'Probe gap, ' : 'Probe gap as a share, '
const asked = new Map()
if (!preV2) {
  const stop = (why) => {
    console.error('FAIL: ' + why)
    console.error('      A probe gap needs the number of probes each scenario asked. See eval-protocol.md section 3.')
    process.exit(1)
  }
  for (const r of rows) {
    try {
      r.probeShare = probeShare(r)
    } catch (e) {
      stop(e.message)
    }
    if (asked.has(r.scenario) && asked.get(r.scenario) !== r.probesAsked) stop('scenario ' + r.scenario + ' has rows with more than one probe count')
    asked.set(r.scenario, r.probesAsked)
  }
}

// mulberry32. Small, seeded, and adequate for a percentile bootstrap; nothing here is cryptographic.
function rng(seed) {
  let a = seed >>> 0
  return function () {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)

const scenarios = [...new Set(rows.map((r) => r.scenario))].sort()
const byScenario = Object.fromEntries(scenarios.map((s) => [s, rows.filter((r) => r.scenario === s)]))

// A gap is always computed WITHIN one judging session, because sessions differ in what else the panel
// was shown and a cross-session subtraction compares documents judged in different comparison sets.
function gapFrom(sample, { arm, session, field }) {
  const t = mean(sample.filter((r) => r.arm === arm && r.session === session).map((r) => r[field]))
  const c = mean(sample.filter((r) => r.arm === 'C' && r.session === session).map((r) => r[field]))
  return (t === null || c === null) ? null : t - c
}

function bootstrap(spec) {
  const point = gapFrom(rows, spec)
  if (point === null) return { point: null, lower: null, upper: null, note: 'no data for this comparison' }

  const rand = rng(SEED)
  const draws = []
  for (let i = 0; i < ITERATIONS; i++) {
    const sample = []
    for (let k = 0; k < scenarios.length; k++) {
      const picked = scenarios[Math.floor(rand() * scenarios.length)]
      sample.push(...byScenario[picked])
    }
    const g = gapFrom(sample, spec)
    if (g !== null) draws.push(g)
  }
  draws.sort((a, b) => a - b)
  const at = (q) => draws[Math.min(draws.length - 1, Math.max(0, Math.floor(q * draws.length)))]
  return {
    point,
    lower: at(0.025),
    upper: at(0.975),
    resamples: draws.length,
    clusters: scenarios.length,
  }
}

const COMPARISONS = [
  { key: 'matched.rubricGap', label: 'Rubric gap, matched (T+ vs C)', arm: 'Tplus', session: 'B', field: 'rubric' },
  { key: 'matched.heldOutGap', label: 'Held-out gap, matched (T+ vs C)', arm: 'Tplus', session: 'B', field: 'heldOut' },
  { key: 'matched.probeGap', label: PROBE_LABEL + 'matched (T+ vs C)', arm: 'Tplus', session: 'B', field: PROBE_FIELD },
  { key: 'matched.overallGap', label: 'Overall gap, matched (T+ vs C)', arm: 'Tplus', session: 'B', field: 'overall' },
  { key: 'pilot.rubricGap', label: 'Rubric gap, ' + SESSION_A + ' (T vs C)', arm: 'T', session: 'A', field: 'rubric' },
  { key: 'pilot.heldOutGap', label: 'Held-out gap, ' + SESSION_A + ' (T vs C)', arm: 'T', session: 'A', field: 'heldOut' },
  { key: 'pilot.probeGap', label: PROBE_LABEL + SESSION_A + ' (T vs C)', arm: 'T', session: 'A', field: PROBE_FIELD },
  { key: 'pilot.overallGap', label: 'Overall gap, ' + SESSION_A + ' (T vs C)', arm: 'T', session: 'A', field: 'overall' },
]

const fmt = (x) => (x === null || x === undefined || Number.isNaN(x) ? 'n/a' : (x >= 0 ? '+' : '') + x.toFixed(2))

const results = {}
console.log('')
console.log('EV-1 gap analysis, cluster bootstrap over scenarios')
console.log('  input       ' + path)
console.log('  rows        ' + rows.length)
console.log('  clusters    ' + scenarios.length + ' scenario(s): ' + scenarios.join(', '))
console.log('  iterations  ' + ITERATIONS + ', seed ' + SEED)
if (!preV2) console.log('  probes asked  ' + scenarios.map((s) => s + ': ' + asked.get(s)).join(', '))
console.log('')
console.log('| Comparison | Point | 95% interval | Lower bound |')
console.log('|---|---|---|---|')

for (const c of COMPARISONS) {
  const r = bootstrap(c)
  results[c.key] = r
  console.log(
    '| ' + c.label + ' | ' + fmt(r.point) + ' | ' +
    (r.lower === null ? 'n/a' : fmt(r.lower) + ' to ' + fmt(r.upper)) + ' | ' +
    fmt(r.lower) + ' |'
  )
}

console.log('')
console.log('The interval is resampled over SCENARIOS, not over judge-artifact rows. Rows within a')
console.log('scenario share a document and a panel, so treating them as independent would return a')
console.log('confident interval the data does not support.')
console.log('')
console.log('Protocol section 7: a regression threshold reads the LOWER BOUND, never the point.')

// A cluster bootstrap over ONE cluster is degenerate: every resample draws the same scenario, so
// lower === upper === point and the "interval" is zero-width. Said plainly because the previous
// wording asserted the opposite ("the interval is wide") directly under a table of +1.14 to +1.14,
// which reads as certainty rather than as the absence of an estimate. Found 2026-08-21 on the first
// single-scenario run, which is the only shape that triggers it.
if (scenarios.length < 2) {
  console.log('')
  console.log('WARNING: ' + scenarios.length + ' cluster. The bootstrap is DEGENERATE, not wide. Every')
  console.log('resample draws the same scenario, so lower === upper === point and the interval above')
  console.log('carries NO information about precision. Do not read it as a confidence interval, and do')
  console.log('not publish a gap from this run: protocol section 7 forbids a bare point estimate and')
  console.log('this run cannot produce anything else. Two or more scenarios are required.')
} else {
  console.log('With ' + scenarios.length + ' clusters the interval is wide, and that width is the run')
  console.log('precision rather than a defect.')
}

// A gap whose interval spans zero has not established a direction, whatever its point estimate says.
const spanning = Object.entries(results).filter(([, r]) => r.lower !== null && r.lower < 0 && r.upper > 0)
if (spanning.length) {
  console.log('')
  console.log('SPANS ZERO, so no direction is established for:')
  for (const [k] of spanning) console.log('  ' + k)
}

console.log('')
console.log('JSON:')
console.log(JSON.stringify({ seed: SEED, iterations: ITERATIONS, clusters: scenarios, results }, null, 2))

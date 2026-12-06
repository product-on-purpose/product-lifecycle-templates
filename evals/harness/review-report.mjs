#!/usr/bin/env node
// what-it-is:   the report of a blind review run, harness version 2
// what-it-does: admits a review run only when its launch record, its transcript check and its raw rows agree that it
//               passed, holds every scenario file to the digest its ballot was built from, then applies the rules of
//               docs/internal/eval-blind-review-plan.md section 5 to each scenario's three reviews and three checks
//               and prints what they call for
// why:          the rules turn reviews into key changes mechanically, so nobody who has read the templates decides a
//               key. A run the check failed is void, and rule R6 forbids reading its rows, so admission comes first.
// used-by:      node evals/harness/review-report.mjs NAME [--json]. It reads evals/reviews/NAME_raw.json,
//               NAME_check.json and NAME_provenance.json and writes no file. The tests in review.test.mjs.

import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as lib from './eval-lib.mjs'
import * as rlib from './review-lib.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const REPO = resolve(HERE, '..', '..')
export const REVIEWS_DIR = join(REPO, 'evals', 'reviews')

function sha256(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex')
}

// The rules tools/check-eval-run.py reports, in its order. A test reads them from the check itself.
export const CHECK_RULES = ['records', 'parent', 'result', 'roster', 'args-and-script', 'launch-message', 'prompt',
  'extra-messages', 'attachments', 'agent-type', 'system-prompt', 'advisor', 'tools', 'models']

// The raw file's digest as the check computes it: its bytes with each CRLF made LF, and nothing else. A byte-order
// mark is part of the file, so one added after the run changes the digest.
function rawDigest(bytes) {
  const lf = Buffer.from(bytes.toString('latin1').replace(/\r\n/g, '\n'), 'latin1')
  return createHash('sha256').update(lf).digest('hex')
}

function sameJson(a, b) {
  const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((key) => [key, x[key]])) : x))
  return canon(a) === canon(b)
}

function readJson(path, what) {
  if (!existsSync(path)) throw new Error('the ' + what + ' is missing')
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    throw new Error('the ' + what + ' is not JSON')
  }
}

function isObject(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v)
}

// The three published files must agree that this was a review run and that it passed: the launcher's record, the
// transcript check judged as final, and the raw rows whose digest both of them recorded. A refusal names the reason
// and never quotes a row, because the rows of a run that is not admitted must not be read.
export function admit(name, opts) {
  const o = opts || {}
  const dir = o.dir || REVIEWS_DIR
  const repo = o.repo || REPO
  const readText = o.readText || ((abs) => readFileSync(abs, 'utf8'))
  const provenance = readJson(join(dir, name + '_provenance.json'), 'launch record')
  const check = readJson(join(dir, name + '_check.json'), 'check report')
  if (provenance.kind !== rlib.REVIEW_KIND) throw new Error('the launch record is not a review run\'s')
  if (provenance.verdict !== 'pass') throw new Error('the launch record says the run did not pass')
  if (check.kind !== rlib.REVIEW_KIND) throw new Error('the check report is not a review run\'s')
  if (check.verdict !== 'pass') throw new Error('the check report says the run did not pass')
  if (!isObject(check.facts) || check.facts.judgedFinal !== true) throw new Error('the check report does not say it judged the run as final')
  // The verdict is a summary of the rules, so every rule must say so too, and the report must hold the check's rules,
  // in any order. A rule that passed charged no agent and recorded nothing, as every rule of smoke-3's report shows.
  if (!isObject(check.rules) || Object.keys(check.rules).sort().join(',') !== CHECK_RULES.slice().sort().join(',')) throw new Error('the check report does not hold the check\'s rules')
  for (const k of CHECK_RULES) {
    const r = check.rules[k]
    if (!isObject(r) || r.status !== 'PASS' || r.agents !== 0 || !Array.isArray(r.details) || r.details.length !== 0) {
      throw new Error('the check report\'s rule ' + k + ' did not pass cleanly')
    }
  }

  const rawPath = join(dir, name + '_raw.json')
  if (!existsSync(rawPath)) throw new Error('the raw rows are missing')
  const rawBytes = readFileSync(rawPath)
  const digest = rawDigest(rawBytes)
  if (digest !== provenance.rawSha256) throw new Error('the raw rows differ from the ones the launch record names')
  // The check publishes its digest twice, at the top and among its facts, and both must name these rows.
  if (digest !== check.rawSha256 || check.facts.rawSha256 !== digest) throw new Error('the raw rows differ from the ones the check read')
  let raw
  try {
    raw = JSON.parse(rawBytes.toString('utf8'))
  } catch {
    throw new Error('the raw rows are not JSON')
  }
  if (!isObject(raw) || !isObject(raw.meta) || raw.meta.kind !== rlib.REVIEW_KIND) throw new Error('the raw rows are not a review run\'s')
  if (raw.meta.complete !== true || raw.meta.harnessVersion !== lib.HARNESS_VERSION) throw new Error('the raw rows are not a complete version-' + lib.HARNESS_VERSION + ' run')
  if (!Array.isArray(raw.rows)) throw new Error('the raw rows hold no row list')
  if (!Array.isArray(raw.checks)) throw new Error('the raw rows hold no list of checks')
  // The launch record counts the two lists the run returned. One that counts otherwise does not describe these rows,
  // whatever its digest says (Codex R4).
  const counted = (n) => (typeof n === 'number' ? String(n) : 'no')
  if (provenance.rows !== raw.rows.length) throw new Error('the launch record counts ' + counted(provenance.rows) + ' rows, and the raw rows hold ' + raw.rows.length)
  if (provenance.checks !== raw.checks.length) throw new Error('the launch record counts ' + counted(provenance.checks) + ' checks, and the raw rows hold ' + raw.checks.length)

  // The ballot numbered the facts and questions as the scenario files stood when it was built. A file changed since
  // could renumber them, and a vote would then land on another fact. The raw rows are the one file both the launch
  // record and the check hold to a digest, so the input digests and the build record are taken from them, and the
  // launch record must agree with them.
  const inputs = isObject(raw.meta.inputDigests) ? raw.meta.inputDigests : null
  const paths = rlib.reviewInputPaths(lib.SCENARIO_BANK)
  if (!inputs || Object.keys(inputs).sort().join(',') !== paths.join(',')) throw new Error('the raw rows do not hold a digest for every input the ballot reads')
  if (!isObject(provenance.hashes) || !sameJson(provenance.hashes.inputs, inputs)) throw new Error('the launch record\'s input digests differ from the raw rows\'')
  const build = isObject(raw.meta.build) ? raw.meta.build : null
  if (!build || !sameJson(provenance.build, build)) throw new Error('the launch record\'s build record differs from the raw rows\'')
  const scenarioIds = Array.isArray(build.scenarios) ? build.scenarios : null
  if (!scenarioIds || scenarioIds.slice().sort().join(',') !== lib.SCENARIO_BANK.map((s) => s.id).sort().join(',')) {
    throw new Error('the raw rows do not name the scenario bank')
  }
  // The rules and the parser that apply now must be the ones the ballot was built with, or a later threshold could
  // decide a ballot cast under an earlier one. These are the files this report imports.
  for (const [file, key] of [['eval-lib.mjs', 'libSha256'], ['review-lib.mjs', 'reviewLibSha256']]) {
    if (sha256(lib.normalizeEol(readFileSync(join(HERE, file), 'utf8'))) !== build[key]) {
      throw new Error(file + ' has changed since the ballot was built; run this report at the commit the launch record names')
    }
  }
  // Each input is read once. Its digest is checked and the same text is what the rules parse.
  const texts = {}
  for (const p of paths) {
    const abs = join(repo, p)
    const text = existsSync(abs) ? lib.normalizeEol(readText(abs)) : null
    if (text === null || sha256(text) !== inputs[p]) {
      throw new Error(p + ' has changed since the ballot was built; run this report at the commit the launch record names')
    }
    texts[p] = text
  }
  return { raw: raw, check: check, provenance: provenance, scenarioIds: scenarioIds, inputCount: paths.length, texts: texts }
}

// The rules, applied to each scenario's three reviews. Nothing here is a judgment: each outcome is a count.
export function reviewReport(name, opts) {
  const o = opts || {}
  const a = admit(name, o)
  const scenarios = {}
  for (const id of a.scenarioIds) {
    const parsed = lib.parseScenario(a.texts['evals/scenarios/' + id + '.md'], id)
    const rows = a.raw.rows.filter((r) => isObject(r) && r.scenario === id)
    const checks = a.raw.checks.filter((c) => isObject(c) && c.scenario === id)
    scenarios[id] = rlib.applyRules(parsed, rows, lib.probeRows(parsed).map((r) => r.question), checks)
  }
  return { name: name, admitted: true, inputCount: a.inputCount, scenarios: scenarios }
}

export function renderReport(rep) {
  const out = ['review ' + rep.name + ': admitted. The launch record and the check both pass, the check judged the run as final,',
    'the raw rows match both digests, and all ' + rep.inputCount + ' input files are unchanged since the ballot was built.']
  for (const [id, s] of Object.entries(rep.scenarios)) {
    out.push('', id)
    for (const p of s.probes) {
      const of3 = (n) => n + ' of ' + rlib.REVIEW_VOTES
      const r8 = of3(p.notFullyVotes) + ' checkers found its key not fully supported'
      const what = p.removed === 'R1'
        ? 'removed by R1: ' + of3(p.notSettledVotes) + ' reviewers found it not settled, and ' + r8
        : p.removed === 'R3'
          ? 'removed by R3: ' + of3(p.needsDistractorVotes) + ' settled reviewers needed a surviving distractor to answer it, and ' + r8
          : p.removed === 'R8'
            ? 'removed by R8: ' + r8 + ' by the brief, ' + of3(p.notSettledVotes) + ' reviewers found it not settled, and ' +
              of3(p.needsDistractorVotes) + ' settled reviewers needed a surviving distractor'
            : 'stands, its key not compared with the reviewers\' answers (R4): ' + of3(p.notSettledVotes) + ' reviewers found it not settled, ' +
              of3(p.needsDistractorVotes) + ' settled reviewers needed a surviving distractor, and ' + r8
      out.push('  probe ' + p.n + ' ' + what + '. ' + p.question)
    }
    for (const d of s.distractors) {
      const what = d.noVote
        ? 'no vote (R7): it is ' + (d.place === 'part' ? 'part of fact ' + d.fact : 'not a numbered fact') + ', so it stays listed'
        : d.removed === 'R2'
          ? 'removed by R2: ' + d.includeVotes + ' of ' + rlib.REVIEW_VOTES + ' reviewers would include fact ' + d.fact
          : 'stays: ' + d.includeVotes + ' of ' + rlib.REVIEW_VOTES + ' reviewers would include fact ' + d.fact
      out.push('  distractor ' + what + '. ' + d.text)
    }
    for (const u of s.unlistedExcludes) {
      out.push('  reported (R5), not added: ' + u.excludeVotes + ' of ' + rlib.REVIEW_VOTES + ' reviewers would exclude fact ' + u.fact + '. ' + u.text)
    }
  }
  return out.join('\n')
}

function main(argv) {
  const name = argv.find((x) => !x.startsWith('--'))
  if (!name || argv.includes('--help')) {
    console.log('usage: node evals/harness/review-report.mjs NAME [--json]')
    return 2
  }
  let rep
  try {
    rep = reviewReport(name)
  } catch (e) {
    console.error('NOT ADMITTED  ' + name + ': ' + e.message)
    return 1
  }
  console.log(argv.includes('--json') ? JSON.stringify(rep, null, 2) : renderReport(rep))
  return 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)))

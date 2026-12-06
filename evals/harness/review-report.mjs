#!/usr/bin/env node
// what-it-is:   the report of a blind review run, harness version 2
// what-it-does: admits a review run only when its launch record, its transcript check and its raw rows agree that it
//               passed, holds every scenario file to the digest its ballot was built from, then applies the rules of
//               docs/internal/eval-blind-review-plan.md section 5 to each scenario's three reviews and prints what
//               they call for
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
  const provenance = readJson(join(dir, name + '_provenance.json'), 'launch record')
  const check = readJson(join(dir, name + '_check.json'), 'check report')
  if (provenance.kind !== rlib.REVIEW_KIND) throw new Error('the launch record is not a review run\'s')
  if (provenance.verdict !== 'pass') throw new Error('the launch record says the run did not pass')
  if (check.kind !== rlib.REVIEW_KIND) throw new Error('the check report is not a review run\'s')
  if (check.verdict !== 'pass') throw new Error('the check report says the run did not pass')
  if (!isObject(check.facts) || check.facts.judgedFinal !== true) throw new Error('the check report does not say it judged the run as final')

  const rawPath = join(dir, name + '_raw.json')
  if (!existsSync(rawPath)) throw new Error('the raw rows are missing')
  const rawText = lib.normalizeEol(readFileSync(rawPath, 'utf8'))
  const digest = sha256(rawText)
  if (digest !== provenance.rawSha256) throw new Error('the raw rows differ from the ones the launch record names')
  if (digest !== check.rawSha256) throw new Error('the raw rows differ from the ones the check read')
  let raw
  try {
    raw = JSON.parse(rawText)
  } catch {
    throw new Error('the raw rows are not JSON')
  }
  if (!isObject(raw) || !isObject(raw.meta) || raw.meta.kind !== rlib.REVIEW_KIND) throw new Error('the raw rows are not a review run\'s')
  if (raw.meta.complete !== true || raw.meta.harnessVersion !== lib.HARNESS_VERSION) throw new Error('the raw rows are not a complete version-' + lib.HARNESS_VERSION + ' run')
  if (!Array.isArray(raw.rows)) throw new Error('the raw rows hold no row list')

  // The ballot numbered the facts and questions as the scenario files stood when it was built. A file changed since
  // could renumber them, and a vote would then land on another fact. So every input must still hash as it did.
  const inputs = isObject(provenance.hashes) && isObject(provenance.hashes.inputs) ? provenance.hashes.inputs : null
  if (!inputs) throw new Error('the launch record names no input digests')
  const scenarioIds = isObject(provenance.build) && Array.isArray(provenance.build.scenarios) ? provenance.build.scenarios : null
  if (!scenarioIds || scenarioIds.slice().sort().join(',') !== lib.SCENARIO_BANK.map((s) => s.id).sort().join(',')) {
    throw new Error('the launch record does not name the scenario bank')
  }
  for (const id of scenarioIds) {
    if (!inputs['evals/scenarios/' + id + '.md']) throw new Error('the launch record names no digest for scenario ' + id)
  }
  for (const p of Object.keys(inputs).sort()) {
    const abs = join(repo, p)
    if (!existsSync(abs) || sha256(lib.normalizeEol(readFileSync(abs, 'utf8'))) !== inputs[p]) {
      throw new Error(p + ' has changed since the ballot was built; run this report at the commit the launch record names')
    }
  }
  return { raw: raw, check: check, provenance: provenance, scenarioIds: scenarioIds, inputCount: Object.keys(inputs).length }
}

// The rules, applied to each scenario's three reviews. Nothing here is a judgment: each outcome is a count.
export function reviewReport(name, opts) {
  const o = opts || {}
  const repo = o.repo || REPO
  const a = admit(name, o)
  const scenarios = {}
  for (const id of a.scenarioIds) {
    const parsed = lib.parseScenario(lib.normalizeEol(readFileSync(join(repo, 'evals', 'scenarios', id + '.md'), 'utf8')), id)
    const rows = a.raw.rows.filter((r) => isObject(r) && r.scenario === id)
    scenarios[id] = rlib.applyRules(parsed, rows, lib.probeRows(parsed).map((r) => r.question))
  }
  return { name: name, admitted: true, inputCount: a.inputCount, scenarios: scenarios }
}

export function renderReport(rep) {
  const out = ['review ' + rep.name + ': admitted. The launch record and the check both pass, the check judged the run as final,',
    'the raw rows match both digests, and all ' + rep.inputCount + ' input files are unchanged since the ballot was built.']
  for (const [id, s] of Object.entries(rep.scenarios)) {
    out.push('', id)
    for (const p of s.probes) {
      const what = p.removed === 'R1'
        ? 'removed by R1: ' + p.notSettledVotes + ' of ' + rlib.REVIEW_VOTES + ' reviewers found it not settled'
        : p.removed === 'R3'
          ? 'removed by R3: two or more settled reviewers needed a surviving distractor to answer it'
          : 'stands, not adjudicated (R4)'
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

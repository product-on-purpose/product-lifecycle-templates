// what-it-is:   unit tests for the blind review run, harness version 2
// what-it-does: proves what each reviewer is sent and that no answer key reaches it, that the review build is
//               deterministic and leaves an eval build's bytes alone, that the built review script runs end to end
//               against stubbed agents, and that the rules turn reviews into key changes exactly as written
// why:          the acceptance criteria in docs/internal/eval-blind-review-plan.md section 7, R-5 to R-11 and R-14 to R-17
// used-by:      CI step "Eval harness self-tests"

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import * as lib from './eval-lib.mjs'
import * as rlib from './review-lib.mjs'
import { assertCheckerPrompt, buildReview, buildReviewInputs, buildRun, checkProbeColumns, REPO } from './build-run.mjs'
import { admit, renderReport, reviewReport, CHECK_RULES } from './review-report.mjs'

const read = (p) => lib.normalizeEol(readFileSync(join(REPO, p), 'utf8'))
const nodeSha = (s) => createHash('sha256').update(s, 'utf8').digest('hex')
const AsyncFunction = (async () => {}).constructor
const RUNTIME_GLOBALS = ['agent', 'parallel', 'pipeline', 'phase', 'log', 'args', 'budget']
const CATALOG = read('docs/internal/catalog.md')

function scenario(id) {
  return lib.parseScenario(read('evals/scenarios/' + id + '.md'), id)
}

// The six scenario files as the 2026-12-07 review run's ballot was built from them, before its rules removed 10 probes
// and 4 distractors. The rules are tested on the files they were written for, so a later key change moves no expected
// value here. They end in .txt because their relative links hold only in evals/scenarios. The K1 test at the end of this
// file holds each one to the digest the published run recorded.
const BALLOT_DIR = join(REPO, 'evals', 'harness', 'fixtures', 'k1-ballot')
const ballotFile = (id) => lib.normalizeEol(readFileSync(join(BALLOT_DIR, id + '.txt'), 'utf8'))
const ballotScenario = (id) => lib.parseScenario(ballotFile(id), id)
// A file reader that answers for each scenario path with the ballot's file, and for any other path with the file itself.
function ballotRead(abs) {
  const m = String(abs).split('\\').join('/').match(/\/evals\/scenarios\/([a-z0-9-]+)\.md$/)
  return m ? ballotFile(m[1]) : readFileSync(abs, 'utf8')
}

// ---------------------------------------------------------------------------------------------------------------
// R-5: what each reviewer is sent

test('R-5: the catalog lookup returns the schema line and exactly one entry per document type', () => {
  for (const type of Object.keys(rlib.CATALOG_NAMES)) {
    const c = rlib.catalogEntry(CATALOG, type)
    assert.ok(c.schema.startsWith('Schema per item: '), type)
    assert.match(c.entry, new RegExp('^\\d+\\. \\*\\*' + rlib.CATALOG_NAMES[type] + '\\*\\* \\| '), type)
    assert.ok(CATALOG.split('\n').indexOf(c.entry) >= 0, 'the entry is a whole catalog line, verbatim: ' + type)
  }
  assert.throws(() => rlib.catalogEntry(CATALOG, 'no-such-type'), /no catalog name/)
  assert.throws(() => rlib.catalogEntry('nothing here', 'prd'), /schema line/)
  const twice = CATALOG + '\n' + rlib.catalogEntry(CATALOG, 'prd').entry + '\n'
  assert.throws(() => rlib.catalogEntry(twice, 'prd'), /2 catalog lines/)
})

test('R-5: the brief facts are the "What you know" bullets, verbatim and in order', () => {
  const p = scenario('prd-001')
  const facts = rlib.briefFacts(p)
  const bullets = p['What you know'].split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2))
  assert.deepEqual(facts, bullets)
  assert.equal(facts.length, 12)
  assert.throws(() => rlib.briefFacts({ 'What you know': '- one\nloose text\n- two' }), /not a bullet/)
  assert.throws(() => rlib.briefFacts({ 'What you know': '' }), /no facts/)
})

test('R-5: a reviewer prompt is the fixed frame with its slots filled, and nothing else', () => {
  const ctx = { schema: 'SCHEMA', entry: 'ENTRY', brief: 'BRIEF', questions: ['Q one?', 'Q two?'], facts: ['F one', 'F two', 'F three'] }
  const prompt = rlib.reviewPrompt(ctx)
  const filled = rlib.REVIEW_FRAME
    .replace('{TYPE_SCHEMA}', 'SCHEMA')
    .replace('{TYPE_ENTRY}', 'ENTRY')
    .replace('{BRIEF}', 'BRIEF')
    .replace('{QUESTIONS}', '1. Q one?\n2. Q two?')
    .replace('{FACTS}', '1. F one\n2. F two\n3. F three')
  assert.equal(prompt, filled)
  for (const slot of ['{TYPE_SCHEMA}', '{TYPE_ENTRY}', '{BRIEF}', '{QUESTIONS}', '{FACTS}']) {
    assert.equal(rlib.REVIEW_FRAME.split(slot).length, 2, 'the frame holds ' + slot + ' exactly once')
  }
  assert.throws(() => rlib.reviewPrompt(Object.assign({}, ctx, { questions: [] })), /no questions/)
  assert.throws(() => rlib.reviewPrompt(Object.assign({}, ctx, { brief: 'has {FACTS} inside' })), /slot/)
})

test('R-5: the frame matches the plan word for word', () => {
  const plan = read('docs/internal/eval-blind-review-plan.md')
  const m = plan.match(/```text\n([\s\S]*?)\n```/)
  assert.ok(m, 'the plan holds the frame in a text block')
  assert.equal(rlib.REVIEW_FRAME, m[1])
})

test('R-5: no reviewer prompt holds an expected answer, the distractor note or the word "distractor"', () => {
  const inputs = buildReviewInputs({})
  assert.equal(inputs.scenarios.length, lib.SCENARIO_BANK.length)
  for (const s of inputs.scenarios) {
    const p = scenario(s.id)
    for (const row of lib.probeRows(p)) {
      assert.ok(s.prompt.indexOf(row.expected) < 0, s.id + ' leaks an expected answer')
      assert.ok(s.prompt.indexOf(row.question) >= 0, s.id + ' omits a question')
    }
    assert.ok(!/distractor/i.test(s.prompt), s.id + ' names distractors')
    assert.ok(s.prompt.indexOf('Not shown to any writing arm') < 0, s.id + ' holds the distractor note')
    assert.ok(s.prompt.indexOf(lib.writerBrief(p)) >= 0, s.id + ' does not hold the writer brief verbatim')
    assert.equal(s.questions, lib.probeRows(p).length)
    assert.equal(s.facts, rlib.briefFacts(p).length)
  }
  // The checker prompts hold the keys by design (plan section 3.7). Everything else the inputs carry holds none.
  const embedded = JSON.stringify(inputs.scenarios.map((s) => Object.fromEntries(Object.entries(s).filter(([k]) => k !== 'checkPrompt'))))
  assert.ok(!/distractor/i.test(JSON.stringify(inputs)))
  assert.ok(!/Expected/.test(embedded.replace(/Schema per item[^"]*/g, '')), 'no Expected column reaches the reviewer inputs')
  for (const s of inputs.scenarios) {
    for (const row of lib.probeRows(scenario(s.id))) assert.ok(embedded.indexOf(JSON.stringify(row.expected).slice(1, -1)) < 0, s.id + ' carries a key outside its checker prompt')
  }
})

// ---------------------------------------------------------------------------------------------------------------
// R-6: the review build, and that an eval build does not move

test('R-6: the review build records its kind, roster, prompt hashes, row keys and policy', () => {
  const built = buildReview({})
  const r = built.record
  assert.equal(r.kind, rlib.REVIEW_KIND)
  assert.equal(r.harnessVersion, lib.HARNESS_VERSION)
  assert.equal(r.script, rlib.REVIEW_SCRIPT)
  assert.equal(r.scriptSha256, nodeSha(built.script))
  assert.equal(r.policySha256, nodeSha(read('evals/harness/launch.json')))
  assert.equal(r.preflightPromptSha256, nodeSha(lib.PREFLIGHT_PROMPT))
  // The preflight, one reviewer and one checker per seat per scenario (plan sections 3.3 and 3.7).
  assert.equal(built.roster.length, 1 + 2 * lib.SCENARIO_BANK.length * lib.JUDGE_SEATS.length)
  assert.equal(r.rosterSize, built.roster.length)
  const reviewers = built.roster.filter((e) => e.role === 'reviewer')
  assert.equal(Object.keys(r.reviewerPromptHashes).length, reviewers.length)
  for (const e of reviewers) {
    assert.match(e.label, /^review\d\/(sonnet|opus):[a-z0-9-]+$/)
    const s = built.inputs.scenarios.find((x) => x.id === e.scenario)
    assert.equal(r.reviewerPromptHashes[e.label], nodeSha(s.prompt))
  }
  assert.deepEqual(r.expectedRowKeys, reviewers.map((e) => e.scenario + '|' + e.seat).sort())
  assert.equal(buildReview({}).script, built.script, 'the review build is deterministic')
  assert.deepEqual(Object.keys(r.reviewSchemas).sort(), lib.SCENARIO_BANK.map((s) => s.id).sort())
  for (const s of built.inputs.scenarios) assert.deepEqual(r.reviewSchemas[s.id], rlib.reviewSchema(s.questions, s.facts))
  const lengths = new Set(Object.values(r.reviewSchemas).map((x) => x.properties.facts.maxItems))
  assert.ok(lengths.size > 1, 'the bank holds scenarios with different fact counts, so their schemas differ')
})

test('R-5: the build refuses a probe table whose columns are not exactly Question then Expected', () => {
  const good = { 'Retrieval probes': '| Question | Expected |\n|---|---|\n| Q1? | x |' }
  assert.doesNotThrow(() => checkProbeColumns(good, 't', 1))
  const swapped = { 'Retrieval probes': '| Expected | Question |\n|---|---|\n| x | Q1? |' }
  assert.throws(() => checkProbeColumns(swapped, 't', 1), /header/)
  const three = { 'Retrieval probes': '| Question | Expected |\n|---|---|\n| Q1? | x | extra |' }
  assert.throws(() => checkProbeColumns(three, 't', 1), /exactly a question/)
  const empty = { 'Retrieval probes': '| Question | Expected |\n|---|---|\n| Q1? |  |' }
  assert.throws(() => checkProbeColumns(empty, 't', 1), /exactly a question/)
  for (const s of lib.SCENARIO_BANK) {
    const p = scenario(s.id)
    assert.doesNotThrow(() => checkProbeColumns(p, s.id, lib.probeRows(p).length), s.id)
  }
})

test('R-6: the review build leaves an eval build byte for byte unchanged', () => {
  const a = buildRun({ smoke: true })
  for (const name of ['REVIEW_FRAME', 'reviewPrompt', 'applyRules', 'BUILD-INSERTED: REVIEW LIB']) {
    assert.ok(a.script.indexOf(name) < 0, 'no review code reaches an eval script: ' + name)
  }
  assert.equal(a.record.kind, undefined, 'an eval record carries no kind, so existing reports keep their bytes')
  assert.equal(a.record.reviewerPromptHashes, undefined)
  assert.equal(a.record.build.kind, undefined)
})

test('R-6: the two inlined libraries declare no top-level name twice', () => {
  const names = (src) => (src.match(/^(?:export )?(?:const|function|let|class) ([A-Za-z_0-9]+)/gm) || []).map((l) => l.split(' ').pop())
  const evalNames = new Set(names(read('evals/harness/eval-lib.mjs')))
  const clash = names(read('evals/harness/review-lib.mjs')).filter((n) => evalNames.has(n))
  assert.deepEqual(clash, [], 'a name declared in both libraries would stop the built script')
})

test('R-6: a review build refuses every eval-only option', () => {
  for (const o of [{ smoke: true }, { scenarios: ['prd-001'] }, { generations: 2 }, { wordCap: 900 }]) {
    assert.throws(() => buildReview(o), /takes no/)
  }
})

// ---------------------------------------------------------------------------------------------------------------
// The built review script runs end to end against stubbed agents

function answerFor(nQ, nF, opts) {
  const o = opts || {}
  return {
    questions: Array.from({ length: nQ }, (_, i) => ({ n: i + 1, settled: o.settled !== false, answer: 'from the brief', cites: [1] })),
    facts: Array.from({ length: nF }, (_, i) => ({ n: i + 1, verdict: 'include', reason: 'it helps the reader' })),
    missing: '',
  }
}

async function runBuilt(script, agentImpl) {
  const body = script.replace(/^export const meta/m, 'const meta')
  const fn = new AsyncFunction(...RUNTIME_GLOBALS, body)
  const sent = []
  const agent = async (prompt, opts) => {
    sent.push({ prompt: prompt, opts: opts })
    return agentImpl(prompt, opts)
  }
  const parallel = async (thunks) => Promise.all(thunks.map((t) => t().catch(() => null)))
  const result = await fn(agent, parallel, null, () => {}, () => {}, {}, null)
  return { result: result, sent: sent }
}

// A checker's answer: one entry per probe, each fully supported unless its number is listed.
function checkAnswerFor(nQ, notFully) {
  const no = new Set(notFully || [])
  return { answers: Array.from({ length: nQ }, (_, i) => ({ n: i + 1, fully: !no.has(i + 1), reason: no.has(i + 1) ? 'it names more than the brief gives' : 'the brief states it' })) }
}

// Every agent answers well-formed for its role, unless the override returns something other than undefined.
function stub(built, override) {
  return (prompt, opts) => {
    if (opts.label === lib.PREFLIGHT_LABEL) return { tools: [], instructionFiles: false, relayedRequest: '' }
    const e = built.roster.find((x) => x.label === opts.label)
    const s = built.inputs.scenarios.find((x) => x.id === e.scenario)
    const well = e.role === rlib.CHECK_ROLE ? checkAnswerFor(s.questions) : answerFor(s.questions, s.facts)
    const o = override ? override(e, s) : undefined
    return o === undefined ? well : o
  }
}

test('the built review script runs every reviewer once, as eval-judge, and returns complete rows', async () => {
  const built = buildReview({})
  const { result, sent } = await runBuilt(built.script, stub(built))
  assert.equal(result.meta.kind, rlib.REVIEW_KIND)
  assert.equal(result.meta.complete, true, JSON.stringify(result.meta.problems))
  assert.deepEqual(result.rows.map(rlib.reviewRowKey).sort(), built.record.expectedRowKeys)
  assert.equal(sent.length, built.roster.length)
  for (const s of sent) {
    assert.equal(s.opts.agentType, 'eval-judge')
    if (s.opts.label === lib.PREFLIGHT_LABEL) continue
    const e = built.roster.find((x) => x.label === s.opts.label)
    const hashes = e.role === rlib.CHECK_ROLE ? built.record.checkerPromptHashes : built.record.reviewerPromptHashes
    assert.equal(nodeSha(s.prompt), hashes[s.opts.label])
    assert.equal(result.meta.promptHashes[s.opts.label], hashes[s.opts.label])
    assert.equal(s.opts.model, e.model)
    assert.ok(s.opts.schema, 'each reviewer and checker gets its answer schema')
  }
})

test('a malformed or missing answer voids the review run', async () => {
  const built = buildReview({})
  const first = built.roster.find((e) => e.role === 'reviewer')
  const cases = [
    () => null,
    (e, s) => Object.assign(answerFor(s.questions, s.facts), { questions: [] }),
    (e, s) => { const a = answerFor(s.questions, s.facts); a.facts[0].verdict = 'maybe'; return a },
    (e, s) => { const a = answerFor(s.questions, s.facts); a.questions[0].cites = [s.facts + 1]; return a },
    (e, s) => { const a = answerFor(s.questions, s.facts); a.questions[1].n = 1; return a },
  ]
  for (const bad of cases) {
    const { result } = await runBuilt(built.script, stub(built, (e, s) => (e.label === first.label ? bad(e, s) : undefined)))
    assert.equal(result.meta.complete, false)
    assert.ok(result.meta.problems.length >= 1)
  }
})

test('the review script refuses args, a missing build and an eval build', async () => {
  const built = buildReview({})
  const body = built.script.replace(/^export const meta/m, 'const meta')
  const fn = new AsyncFunction(...RUNTIME_GLOBALS, body)
  await assert.rejects(fn(async () => null, async () => [], null, () => {}, () => {}, { x: 1 }, null), /no args/)
  const source = read('evals/harness/review.workflow.mjs').replace(/^export const meta/m, 'const meta')
  await assert.rejects(new AsyncFunction(...RUNTIME_GLOBALS, source)(async () => null, async () => [], null, () => {}, () => {}, {}, null), /holds no inputs/)
  const marker = 'const INPUTS = {"kind":"review"'
  assert.equal(body.split(marker).length, 2, 'the inputs open with their kind')
  const evalBody = body.replace(marker, 'const INPUTS = {"kind":"eval"')
  await assert.rejects(new AsyncFunction(...RUNTIME_GLOBALS, evalBody)(async () => null, async () => [], null, () => {}, () => {}, {}, null), /not a review build/)
})

// ---------------------------------------------------------------------------------------------------------------
// R-11: the rules in plan section 5

const qs = (p) => lib.probeRows(p).map((r) => r.question)

function rows3(id, make) {
  return [1, 2, 3].map((seat) => ({ scenario: id, seat: seat, model: seat === 3 ? 'opus' : 'sonnet', answer: make(seat) }))
}

// Three checks, one per seat. notFullyBySeat maps a seat to the probe numbers it finds not fully supported.
function checks3(id, nQ, notFullyBySeat) {
  const no = notFullyBySeat || {}
  return [1, 2, 3].map((seat) => ({ scenario: id, seat: seat, model: seat === 3 ? 'opus' : 'sonnet', answer: checkAnswerFor(nQ, no[seat]) }))
}

// Three checkers who find every key fully supported, so rules R1 to R7 decide alone.
function fully3(p) {
  return checks3('t', qs(p).length)
}

test('R-11: the distractor map places each distractor as a whole fact, part of a fact, or unmatched', () => {
  const p = { 'What you know': '- A fact.\n- B fact; and a stray claim.\n- C fact.', Distractors: '> note\n\n- A fact.\n- and a stray claim.\n- Not in the brief.' }
  const m = rlib.distractorMap(p)
  assert.deepEqual(m.map((d) => [d.place, d.fact]), [['whole', 1], ['part', 2], ['unmatched', null]])
})

test('R-11: the ballot\'s scenarios place 12 of their 17 distractors as whole facts', () => {
  const places = lib.SCENARIO_BANK.flatMap((s) => rlib.distractorMap(ballotScenario(s.id)).map((d) => d.place))
  assert.equal(places.length, 17)
  assert.equal(places.filter((x) => x === 'whole').length, 12)
})

test('R-11: R1 removes a probe two reviewers call not settled, and keeps one only one does', () => {
  const p = scenario('prd-001')
  const nQ = lib.probeRows(p).length
  const nF = rlib.briefFacts(p).length
  const rows = rows3('prd-001', (seat) => {
    const a = answerFor(nQ, nF)
    if (seat <= 2) a.questions[0].settled = false
    if (seat === 3) a.questions[1].settled = false
    return a
  })
  const out = rlib.applyRules(p, rows, qs(p), fully3(p))
  assert.equal(out.probes[0].removed, 'R1')
  assert.equal(out.probes[1].removed, null)
})

test('R-11: R2 removes a whole-fact distractor two reviewers mark include; R5 reports unlisted excludes', () => {
  const p = ballotScenario('prd-001')
  const nQ = lib.probeRows(p).length
  const nF = rlib.briefFacts(p).length
  const map = rlib.distractorMap(p)
  const whole = map.filter((d) => d.place === 'whole')
  assert.ok(whole.length >= 1)
  const rows = rows3('prd-001', (seat) => {
    const a = answerFor(nQ, nF)
    for (const f of a.facts) f.verdict = 'exclude'
    a.facts[whole[0].fact - 1].verdict = seat <= 2 ? 'include' : 'exclude'
    return a
  })
  const out = rlib.applyRules(p, rows, qs(p), fully3(p))
  const d0 = out.distractors.find((d) => d.fact === whole[0].fact)
  assert.equal(d0.removed, 'R2')
  const listed = new Set(map.filter((d) => d.fact !== null).map((d) => d.fact))
  assert.deepEqual(out.unlistedExcludes.map((u) => u.fact), Array.from({ length: nF }, (_, i) => i + 1).filter((n) => !listed.has(n)))
})

test('R-11: R3 removes a probe two settled reviewers answer with a surviving distractor; R7 gives an unmatched one no vote', () => {
  const p = { 'What you know': '- A fact.\n- B fact.\n- C fact.', Distractors: '- C fact.\n- Never told.', 'Retrieval probes': '| Question | Expected |\n|---|---|\n| Q1? | x |\n| Q2? | y |\n| Q3? | z |' }
  const rows = rows3('t', (seat) => ({
    questions: [
      { n: 1, settled: true, answer: 'C', cites: [3] },
      { n: 2, settled: true, answer: 'A and C', cites: [1, 3] },
      { n: 3, settled: true, answer: 'A', cites: [1] },
    ],
    facts: [{ n: 1, verdict: 'include', reason: 'r' }, { n: 2, verdict: 'include', reason: 'r' }, { n: 3, verdict: 'exclude', reason: 'r' }],
    missing: '',
  }))
  const out = rlib.applyRules(p, rows, qs(p), fully3(p))
  assert.deepEqual(out.probes.map((x) => [x.removed, x.stands]), [['R3', false], ['R3', false], [null, true]])
  assert.deepEqual(out.distractors.map((d) => [d.place, d.removed, d.noVote]), [['whole', null, null], ['unmatched', null, 'R7']])
})

test('R-11: R3 needs two settled reviewers, and a distractor R2 removed no longer counts', () => {
  const p = { 'What you know': '- A fact.\n- B fact.\n- C fact.', Distractors: '- B fact.\n- C fact.', 'Retrieval probes': '| Question | Expected |\n|---|---|\n| Q1? | x |\n| Q2? | y |' }
  const rows = rows3('t', (seat) => ({
    questions: [
      // Q1: one settled reviewer cites C, one cites C but is not settled, one cites A. Not removed.
      { n: 1, settled: seat !== 2, answer: 'a', cites: seat === 3 ? [1] : [3] },
      // Q2: every reviewer cites B, which two reviewers include, so R2 removes B as a distractor first.
      { n: 2, settled: true, answer: 'b', cites: [2] },
    ],
    facts: [{ n: 1, verdict: 'include', reason: 'r' }, { n: 2, verdict: seat <= 2 ? 'include' : 'exclude', reason: 'r' }, { n: 3, verdict: 'exclude', reason: 'r' }],
    missing: '',
  }))
  const out = rlib.applyRules(p, rows, qs(p), fully3(p))
  assert.deepEqual(out.probes.map((x) => x.removed), [null, null])
  assert.deepEqual(out.distractors.map((d) => d.removed), ['R2', null])
})

test('R-11: a part-of-fact distractor gets no vote, and cites of its fact do not count for R3', () => {
  const p = { 'What you know': '- A fact; a stray claim.\n- B fact.', Distractors: '- a stray claim.', 'Retrieval probes': '| Question | Expected |\n|---|---|\n| Q1? | x |' }
  const rows = rows3('t', () => ({
    questions: [{ n: 1, settled: true, answer: 'A', cites: [1] }],
    facts: [{ n: 1, verdict: 'include', reason: 'r' }, { n: 2, verdict: 'exclude', reason: 'r' }],
    missing: '',
  }))
  const out = rlib.applyRules(p, rows, qs(p), fully3(p))
  assert.deepEqual(out.distractors.map((d) => [d.place, d.removed, d.includeVotes, d.noVote]), [['part', null, null, 'R7']])
  assert.equal(out.probes[0].removed, null)
  assert.deepEqual(out.unlistedExcludes.map((u) => u.fact), [2], 'the fact holding a part distractor counts as listed for R5')
})

test('R-6 rule: a malformed answer is described by entry and field, never by the value it carries', () => {
  const SECRET = 'SENTINEL-VALUE-7731'
  const a = () => answerFor(2, 3)
  const cases = [
    (x) => { x.facts[0].verdict = SECRET },
    (x) => { x[SECRET] = 1 },
    (x) => { x.questions[0][SECRET] = 1 },
    (x) => { x.facts[1][SECRET] = 1 },
    (x) => { x.questions[1].n = SECRET },
    (x) => { x.facts[2].n = SECRET },
    (x) => { x.questions[0].cites = [SECRET] },
    (x) => { x.missing = [SECRET] },
  ]
  for (const bad of cases) {
    const x = a()
    bad(x)
    const problem = rlib.answerProblem(x, 2, 3)
    assert.ok(problem, 'the case is caught')
    assert.ok(problem.indexOf(SECRET) < 0, 'the problem echoes a value: ' + problem)
  }
})

test('R-11: the rules refuse rows that are not exactly one per seat with a well-formed answer', () => {
  const p = scenario('prd-001')
  const nQ = lib.probeRows(p).length
  const nF = rlib.briefFacts(p).length
  const good = rows3('prd-001', () => answerFor(nQ, nF))
  assert.throws(() => rlib.applyRules(p, good.slice(0, 2), qs(p), fully3(p)), /3 reviews/)
  const bad = good.map((r) => Object.assign({}, r))
  bad[0] = Object.assign({}, bad[0], { answer: { questions: [], facts: [], missing: '' } })
  assert.throws(() => rlib.applyRules(p, bad, qs(p), fully3(p)), /malformed/)
})

// ---------------------------------------------------------------------------------------------------------------
// R-11: the review report admits only a run that passed, and only against the files its ballot was built from

// The rule names the check reports, read from the check itself, so a renamed or added rule shows here.
const CHECK_SRC = readFileSync(join(REPO, 'tools', 'check-eval-run.py'), 'utf8')
const RULE_NAMES = [...CHECK_SRC.match(/^RULES = \[\n([\s\S]*?)\n\]/m)[1].matchAll(/^\s+\("([a-z-]+)", "/gm)].map((m) => m[1])

const isObj = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v)

function publishedReview(edit, readText) {
  const dir = mkdtempSync(join(tmpdir(), 'review-report-test-'))
  const inputs = buildReviewInputs({ readText: readText })
  const rows = []
  const checks = []
  for (const s of inputs.scenarios) {
    for (const seat of lib.JUDGE_SEATS) rows.push({ scenario: s.id, seat: seat.id, model: seat.model, answer: answerFor(s.questions, s.facts) })
    for (const seat of lib.JUDGE_SEATS) checks.push({ scenario: s.id, seat: seat.id, model: seat.model, answer: checkAnswerFor(s.questions) })
  }
  // The build record as the review script embeds it, so it reaches the raw rows and the launch record alike.
  const build = {
    commit: 'f'.repeat(40),
    clean: true,
    kind: 'review',
    scenarios: inputs.scenarios.map((s) => s.id),
    libSha256: nodeSha(read('evals/harness/eval-lib.mjs')),
    reviewLibSha256: nodeSha(read('evals/harness/review-lib.mjs')),
  }
  const files = {
    raw: { rows: rows, checks: checks, meta: { kind: 'review', harnessVersion: lib.HARNESS_VERSION, complete: true, inputDigests: Object.assign({}, inputs.digests), build: build } },
    check: { verdict: 'pass', kind: 'review', facts: { judgedFinal: true }, rules: Object.fromEntries(RULE_NAMES.map((k) => [k, { status: 'PASS', agents: 0, details: [] }])) },
    provenance: { verdict: 'pass', kind: 'review', build: JSON.parse(JSON.stringify(build)), hashes: { inputs: Object.assign({}, inputs.digests) } },
  }
  if (edit) edit(files)
  const rawText = JSON.stringify(files.raw, null, 2) + '\n'
  const digest = nodeSha(rawText)
  if (files.check.rawSha256 === undefined) files.check.rawSha256 = digest
  // The check publishes the raw digest twice, at the top and among its facts, as smoke-3's report does.
  if (isObj(files.check.facts) && files.check.facts.rawSha256 === undefined) files.check.facts.rawSha256 = digest
  if (files.provenance.rawSha256 === undefined) files.provenance.rawSha256 = digest
  // The launcher counts the lists the run returned, as run-eval.mjs's launch record does.
  if (files.provenance.rows === undefined) files.provenance.rows = Array.isArray(files.raw.rows) ? files.raw.rows.length : null
  if (files.provenance.checks === undefined) files.provenance.checks = Array.isArray(files.raw.checks) ? files.raw.checks.length : null
  writeFileSync(join(dir, 'r_raw.json'), (files.rawPrefix || '') + rawText)
  writeFileSync(join(dir, 'r_check.json'), JSON.stringify(files.check))
  writeFileSync(join(dir, 'r_provenance.json'), JSON.stringify(files.provenance))
  return dir
}

test('R-11: the review report admits a passed review run and applies the rules to every scenario', () => {
  const dir = publishedReview()
  try {
    const rep = reviewReport('r', { dir: dir })
    assert.deepEqual(Object.keys(rep.scenarios).sort(), lib.SCENARIO_BANK.map((s) => s.id).sort())
    for (const s of Object.values(rep.scenarios)) assert.ok(s.probes.every((p) => p.stands), 'every probe answered and settled stands')
    const text = renderReport(rep)
    assert.match(text, /admitted/)
    assert.match(text, /no vote \(R7\)/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('R-11: the review report refuses a run any of its three records does not pass, and a ballot whose files changed', () => {
  const refusals = [
    [(f) => { f.provenance.verdict = 'void' }, /launch record says/],
    [(f) => { delete f.provenance.kind }, /launch record is not/],
    [(f) => { f.check.verdict = 'fail' }, /check report says/],
    [(f) => { delete f.check.kind }, /check report is not/],
    [(f) => { f.check.facts.judgedFinal = false }, /judged the run as final/],
    [(f) => { f.check.rawSha256 = 'x' }, /the check read/],
    [(f) => { f.provenance.rawSha256 = 'x' }, /the launch record names/],
    [(f) => { delete f.raw.meta.kind }, /raw rows are not a review/],
    [(f) => { f.raw.meta.complete = false }, /complete version/],
    [(f) => { f.provenance.hashes.inputs['evals/scenarios/prd-001.md'] = 'x' }, /input digests differ/],
    [(f) => { delete f.provenance.hashes.inputs['evals/scenarios/prd-002.md'] }, /input digests differ/],
    [(f) => { f.provenance.build.scenarios = ['prd-001'] }, /build record differs/],
    // The raw rows and the launch record edited alike: the file on disk no longer matches, or the bank is not named.
    [(f) => { f.raw.meta.inputDigests['evals/scenarios/prd-001.md'] = 'x'; f.provenance.hashes.inputs['evals/scenarios/prd-001.md'] = 'x' }, /prd-001\.md has changed/],
    [(f) => { f.raw.meta.build.scenarios = ['prd-001']; f.provenance.build.scenarios = ['prd-001'] }, /scenario bank/],
  ]
  for (const [edit, why] of refusals) {
    const dir = publishedReview(edit)
    try {
      assert.throws(() => admit('r', { dir: dir }), why)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }
})

// ---------------------------------------------------------------------------------------------------------------
// Codex's second review, on the code at a117cefd. Each test below failed there.

// A copy of the seven inputs a ballot reads, so a test can change one without touching the repository.
function scratchRepo() {
  const root = mkdtempSync(join(tmpdir(), 'review-repo-test-'))
  for (const p of Object.keys(buildReviewInputs({}).digests)) {
    mkdirSync(dirname(join(root, p)), { recursive: true })
    writeFileSync(join(root, p), readFileSync(join(REPO, p)))
  }
  return root
}

function refuses(edit, why, opts) {
  const dir = publishedReview(edit)
  try {
    assert.throws(() => admit('r', Object.assign({ dir: dir }, opts || {})), why)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('Codex R2: admission takes the input digests from the raw rows, so an edited launch record cannot move a vote', () => {
  const repo = scratchRepo()
  try {
    const p = join(repo, 'evals', 'scenarios', 'prd-001.md')
    const changed = readFileSync(p, 'utf8') + '\nA line added after the ballot was built.\n'
    writeFileSync(p, changed)
    // The launch record alone is brought up to date with the changed file. The raw rows still hold the old digest.
    refuses((f) => { f.provenance.hashes.inputs['evals/scenarios/prd-001.md'] = nodeSha(lib.normalizeEol(changed)) }, /input digests/, { repo: repo })
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
})

test('Codex R2: admission needs a digest for all seven inputs the ballot read, the catalog included', () => {
  const cat = 'docs/internal/catalog.md'
  refuses((f) => { delete f.provenance.hashes.inputs[cat] }, /input digests/)
  refuses((f) => { delete f.provenance.hashes.inputs[cat]; delete f.raw.meta.inputDigests[cat] }, /every input/)
})

test('Codex R2: the report holds the check\'s own rule names, in the check\'s order', () => {
  assert.equal(RULE_NAMES.length, 14)
  assert.deepEqual(CHECK_RULES, RULE_NAMES)
})

test('Codex R2: admission refuses a check report with any rule that did not pass, whatever its verdict says', () => {
  refuses((f) => { f.check.rules.result.status = 'FAIL' }, /rule result/)
  refuses((f) => { delete f.check.rules.tools }, /rules/)
})

test('Codex R2: admission hashes the raw file as the check does, so a byte-order mark added since is refused', () => {
  refuses((f) => { f.rawPrefix = '﻿' }, /raw rows differ/)
})

test('Codex R2: admission refuses a ballot whose rules library or parser has changed since it was built', () => {
  refuses((f) => { f.raw.meta.build.reviewLibSha256 = 'e'.repeat(64); f.provenance.build.reviewLibSha256 = 'e'.repeat(64) }, /review-lib\.mjs/)
  refuses((f) => { f.raw.meta.build.libSha256 = 'e'.repeat(64); f.provenance.build.libSha256 = 'e'.repeat(64) }, /eval-lib\.mjs/)
  refuses((f) => { f.provenance.build.commit = '0'.repeat(40) }, /build record/)
})

test('Codex R2: the report reads each input once and parses the text it verified', () => {
  const dir = publishedReview()
  try {
    const reads = {}
    const readText = (abs) => {
      reads[abs] = (reads[abs] || 0) + 1
      return readFileSync(abs, 'utf8')
    }
    reviewReport('r', { dir: dir, readText: readText })
    const scenarioReads = Object.entries(reads).filter(([k]) => /scenarios/.test(k))
    assert.equal(scenarioReads.length, lib.SCENARIO_BANK.length)
    assert.ok(scenarioReads.every(([, n]) => n === 1), JSON.stringify(scenarioReads.map(([, n]) => n)))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('Codex R2: the text report prints how many settled reviewers needed a surviving distractor', () => {
  const rep = { name: 'r', inputCount: 7, scenarios: { x: { probes: [
    { n: 1, question: 'Q1?', removed: 'R3', notSettledVotes: 0, needsDistractorVotes: 2, notFullyVotes: 0 },
    { n: 2, question: 'Q2?', removed: 'R3', notSettledVotes: 0, needsDistractorVotes: 3, notFullyVotes: 0 },
  ], distractors: [], unlistedExcludes: [] } } }
  const text = renderReport(rep)
  assert.match(text, /probe 1 removed by R3: 2 of 3 settled reviewers/)
  assert.match(text, /probe 2 removed by R3: 3 of 3 settled reviewers/)
})

test('Codex R2: an answer or a reason that is blank or only spaces is malformed', () => {
  const blanks = [
    (x) => { x.questions[0].answer = ' ' },
    (x) => { x.questions[1].answer = '' },
    (x) => { x.facts[0].reason = '' },
    (x) => { x.facts[2].reason = '\n\t' },
  ]
  for (const bad of blanks) {
    const x = answerFor(2, 3)
    bad(x)
    assert.match(String(rlib.answerProblem(x, 2, 3)), /blank/)
  }
})

test('Codex R2: a distractor held by two facts is placed as shared, and the review build refuses its scenario', () => {
  const twice = { 'What you know': '- The vendor uses fax.\n- The vendor uses fax. Staff keep copies.', Distractors: '- The vendor uses fax.' }
  const parts = { 'What you know': '- Red labels mark bins.\n- Red labels mark shelves.', Distractors: '- Red labels' }
  assert.deepEqual(rlib.distractorMap(twice).map((d) => [d.place, d.holders]), [['shared', [1, 2]]])
  assert.deepEqual(rlib.distractorMap(parts).map((d) => [d.place, d.holders]), [['shared', [1, 2]]])
  const repo = scratchRepo()
  try {
    const p = join(repo, 'evals', 'scenarios', 'prd-001.md')
    const text = ballotFile('prd-001')
    const parsed = lib.parseScenario(text, 'prd-001')
    const whole = rlib.distractorMap(parsed).find((d) => d.place === 'whole')
    const line = '- ' + whole.text
    const at = text.indexOf(line)
    assert.ok(at >= 0)
    // A second fact that holds the whole-fact distractor, inserted right after the first.
    writeFileSync(p, text.slice(0, at + line.length) + '\n- ' + whole.text + ' Staff keep copies.' + text.slice(at + line.length))
    assert.throws(() => buildReviewInputs({ repo: repo }), /more than one fact/)
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
  // No distractor in the bank is held by more than one fact, so the bank still builds.
  for (const s of lib.SCENARIO_BANK) assert.ok(rlib.distractorMap(scenario(s.id)).every((d) => d.holders.length <= 1), s.id)
})

test('Codex R2: the build refuses a probe row the shared parser drops because its question starts with a minus sign', () => {
  const minus = { 'Retrieval probes': '| Question | Expected |\n|---|---|\n| What day? | Monday |\n| -5 C or lower triggers which action? | Stop |' }
  assert.equal(lib.probeRows(minus).length, 1, 'the shared parser drops the row')
  assert.throws(() => checkProbeColumns(minus, 't', lib.probeRows(minus).length), /holds 2 rows/)
})

test('Codex R2: a run of the built review script, published as the launcher would, is admitted and reported', async () => {
  // The build, the script's raw rows and the launch record each carry the input digests and the library digests, so
  // this holds the build's way of computing them to the report's.
  const built = buildReview({})
  const { result } = await runBuilt(built.script, stub(built))
  const dir = mkdtempSync(join(tmpdir(), 'review-e2e-test-'))
  try {
    const rawText = JSON.stringify(result, null, 2) + '\n'
    const digest = nodeSha(rawText)
    writeFileSync(join(dir, 'e_raw.json'), rawText)
    writeFileSync(join(dir, 'e_check.json'), JSON.stringify({ verdict: 'pass', kind: 'review', facts: { judgedFinal: true, rawSha256: digest }, rawSha256: digest,
      rules: Object.fromEntries(RULE_NAMES.map((k) => [k, { status: 'PASS', agents: 0, details: [] }])) }))
    writeFileSync(join(dir, 'e_provenance.json'), JSON.stringify({ verdict: 'pass', kind: 'review', build: built.record.build, rawSha256: digest,
      hashes: { inputs: built.record.inputDigests, lib: built.record.libSha256, reviewLib: built.record.reviewLibSha256 },
      rows: result.rows.length, checks: result.checks.length }))
    const rep = reviewReport('e', { dir: dir })
    assert.equal(rep.inputCount, 7)
    assert.deepEqual(Object.keys(rep.scenarios).sort(), lib.SCENARIO_BANK.map((s) => s.id).sort())
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

// ---------------------------------------------------------------------------------------------------------------
// Codex's third review, on the code at abba3159. Each test below failed there.

test('Codex R3: an answer or a reason that holds only characters a reader cannot see is malformed', () => {
  for (const blank of ['​', ' ', '﻿', '​ ‍\t']) {
    const a = answerFor(2, 3)
    a.questions[0].answer = blank
    assert.match(String(rlib.answerProblem(a, 2, 3)), /question 1 has blank answer text/)
    const b = answerFor(2, 3)
    b.facts[1].reason = blank
    assert.match(String(rlib.answerProblem(b, 2, 3)), /fact 2 has a blank reason/)
  }
  // Visible text with an invisible character inside it is an answer.
  const ok = answerFor(2, 3)
  ok.questions[0].answer = 'Octo​ber'
  assert.equal(rlib.answerProblem(ok, 2, 3), null)
})

test('Codex R3: admission refuses a passing rule that reports an affected agent or a detail', () => {
  refuses((f) => { f.check.rules.roster.agents = 1 }, /rule roster/)
  refuses((f) => { f.check.rules.roster.details = ['a record names another agent'] }, /rule roster/)
  refuses((f) => { delete f.check.rules.roster.details }, /rule roster/)
})

test('Codex R3: admission reads the check\'s rules in any key order, and refuses a rule the check does not have', () => {
  const dir = publishedReview((f) => {
    f.check.rules = Object.fromEntries(Object.entries(f.check.rules).sort(([a], [b]) => (a < b ? -1 : 1)))
  })
  try {
    assert.equal(admit('r', { dir: dir }).inputCount, 7)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
  refuses((f) => { f.check.rules.extra = { status: 'PASS', agents: 0, details: [] } }, /rules/)
})

test('Codex R3: admission refuses a check report whose two copies of the raw digest disagree', () => {
  refuses((f) => { f.check.facts.rawSha256 = '0'.repeat(64) }, /the check read/)
})

// The standing label changed with the key check (plan section 3.7): a standing probe's key has now been read against
// its brief by three checkers, so the label says what R4 still leaves undone and prints R8's count beside the rest.
test('Codex R3: the text report prints the counts behind a standing probe', () => {
  const rep = { name: 'r', inputCount: 7, scenarios: { x: { probes: [
    { n: 1, question: 'Q1?', removed: null, stands: true, notSettledVotes: 0, needsDistractorVotes: 0, notFullyVotes: 0 },
    { n: 2, question: 'Q2?', removed: null, stands: true, notSettledVotes: 1, needsDistractorVotes: 1, notFullyVotes: 1 },
  ], distractors: [], unlistedExcludes: [] } } }
  const text = renderReport(rep)
  assert.match(text, /probe 1 stands, its key not compared with the reviewers' answers \(R4\): 0 of 3 reviewers found it not settled, 0 of 3 settled reviewers needed a surviving distractor, and 0 of 3 checkers found its key not fully supported/)
  assert.match(text, /probe 2 stands, its key not compared with the reviewers' answers \(R4\): 1 of 3 reviewers found it not settled, 1 of 3 settled reviewers needed a surviving distractor, and 1 of 3 checkers/)
})

test('Codex R3: the build refuses any probe-section line the shared parser would skip', () => {
  const indented = { 'Retrieval probes': '| Question | Expected |\n|---|---|\n| What day? | Monday |\n | -5 C or lower triggers which action? | Stop |' }
  assert.equal(lib.probeRows(indented).length, 1, 'the shared parser skips the indented row')
  assert.throws(() => checkProbeColumns(indented, 't', 1), /flush-left/)
  const unpiped = { 'Retrieval probes': '| Question | Expected |\n|---|---|\n| What day? | Monday |\nWhat time? | Noon |' }
  assert.throws(() => checkProbeColumns(unpiped, 't', 1), /flush-left/)
  // The note above the table and blank lines are the section's own, as every scenario in the bank holds them.
  const noted = { 'Retrieval probes': '> Not shown to any writing arm.\n\n| Question | Expected |\n|---|---|\n| What day? | Monday |\n' }
  assert.doesNotThrow(() => checkProbeColumns(noted, 't', 1))
})

test('Codex R3: a review build records whether every input it read is the committed one', () => {
  // A scenario edited only while the build read it, and restored before the build read git status.
  const transient = (abs) => {
    const text = readFileSync(abs, 'utf8')
    return /prd-001\.md$/.test(abs) ? text + '\nA line present only while the build read this file.\n' : text
  }
  assert.equal(buildReview({ readText: transient }).record.build.inputsCommitted, false)
  assert.equal(typeof buildReview({}).record.build.inputsCommitted, 'boolean')
})

// ---------------------------------------------------------------------------------------------------------------
// The key check, plan section 3.7 and rule R8 (decision D4, 2026-12-06): R-14 to R-17

// The reviewer half of a review build as it stood at aa56e748, before the key check: one digest over every reviewer
// prompt hash, every reviewer answer schema, the reviewer row keys and the preflight prompt's hash, with keys sorted.
// Codex read that instrument in rounds 2 and 3, and the key check must not move it. A later change to a scenario file
// or the catalog moves this digest on purpose, and that change updates it here with a note of why.
const REVIEWER_HALF_SHA256 = '20619176128ec33ff6261953a4d7c75351980298a781d165c457029753868329'

function canon(v) {
  return JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((key) => [key, x[key]])) : x))
}

test('R-14: the checker frame matches plan section 3.7 word for word', () => {
  const plan = read('docs/internal/eval-blind-review-plan.md')
  const m = plan.match(/The checker's frame, fixed here before any run:\n\n```text\n([\s\S]*?)\n```/)
  assert.ok(m, 'the plan holds the checker frame in a text block after its lead line')
  assert.equal(rlib.CHECK_FRAME, m[1])
  for (const slot of ['{BRIEF}', '{KEYED}']) assert.equal(rlib.CHECK_FRAME.split(slot).length, 2, 'the frame holds ' + slot + ' exactly once')
  assert.ok(!/distractor/i.test(rlib.CHECK_FRAME))
})

test('R-14: a checker prompt is the checker frame with its two slots filled, each key under its question', () => {
  const keyed = [{ question: 'Q one?', expected: 'E one' }, { question: 'Q two?', expected: 'E two' }]
  const filled = rlib.CHECK_FRAME
    .replace('{BRIEF}', 'BRIEF')
    .replace('{KEYED}', '1. Q one?\n   Scored as correct: E one\n2. Q two?\n   Scored as correct: E two')
  assert.equal(rlib.checkPrompt({ brief: 'BRIEF', keyed: keyed }), filled)
  // The layout is the one the plan shows in its plain block.
  const plan = read('docs/internal/eval-blind-review-plan.md')
  assert.ok(plan.indexOf('```\n1. <question cell>\n   Scored as correct: <Expected cell>\n```') >= 0)
  assert.throws(() => rlib.checkPrompt({ brief: 'BRIEF', keyed: [] }), /no questions/)
  assert.throws(() => rlib.checkPrompt({ brief: 'has {KEYED} inside', keyed: keyed }), /slot/)
  assert.throws(() => rlib.checkPrompt({ brief: 'BRIEF', keyed: [{ question: 'Q?', expected: 'see {BRIEF}' }] }), /slot/)
  assert.throws(() => rlib.checkPrompt({ brief: 'BRIEF', keyed: [{ question: 'Q?', expected: '' }] }), /empty/)
})

test('R-14: every checker prompt holds its brief and each of its keys, and no catalog entry, fact list or distractor', () => {
  const inputs = buildReviewInputs({})
  assert.equal(inputs.scenarios.length, lib.SCENARIO_BANK.length)
  for (const s of inputs.scenarios) {
    const p = scenario(s.id)
    const rows = lib.probeRows(p)
    assert.equal(s.checkPrompt, rlib.checkPrompt({ brief: lib.writerBrief(p), keyed: rows }), s.id)
    for (const r of rows) {
      assert.ok(s.checkPrompt.indexOf('   Scored as correct: ' + r.expected) >= 0, s.id + ' omits a key')
      assert.ok(s.checkPrompt.indexOf(r.question) >= 0, s.id + ' omits a question')
      assert.ok(s.prompt.indexOf(r.expected) < 0, s.id + ': the reviewer prompt still holds no key')
    }
    assert.ok(s.checkPrompt.indexOf(lib.writerBrief(p)) >= 0, s.id + ' does not hold the writer brief verbatim')
    assert.ok(!/distractor/i.test(s.checkPrompt), s.id + ' names distractors')
    assert.ok(s.checkPrompt.indexOf('Not shown to any writing arm') < 0, s.id + ' holds the distractor note')
    assert.ok(s.checkPrompt.indexOf(rlib.catalogEntry(CATALOG, s.type).entry) < 0, s.id + ' holds the catalog entry')
    assert.ok(s.checkPrompt.indexOf('1. ' + rlib.briefFacts(p)[0]) < 0, s.id + ' holds the numbered fact list')
  }
})

test('R-14: the build refuses a checker prompt that misses a key or holds the distractor note or word', () => {
  const p = ballotScenario('prd-001')
  const rows = lib.probeRows(p)
  const good = rlib.checkPrompt({ brief: lib.writerBrief(p), keyed: rows })
  assert.doesNotThrow(() => assertCheckerPrompt(good, rows, 'prd-001'))
  assert.throws(() => assertCheckerPrompt(good.replace(rows[2].expected, 'something else'), rows, 'prd-001'), /does not hold an Expected cell/)
  assert.throws(() => assertCheckerPrompt(good + '\nA distractor.', rows, 'prd-001'), /the word "distractor"/)
  assert.throws(() => assertCheckerPrompt(good + '\n> Not shown to any writing arm.', rows, 'prd-001'), /distractor note/)
  // In a scenario file: a key that names a distractor stops the build, though no reviewer would be sent it.
  const repo = scratchRepo()
  try {
    const f = join(repo, 'evals', 'scenarios', 'prd-001.md')
    const text = readFileSync(f, 'utf8')
    assert.ok(text.indexOf(rows[0].expected) >= 0)
    writeFileSync(f, text.replace(rows[0].expected, rows[0].expected + ' The distractor does not count'))
    assert.throws(() => buildReviewInputs({ repo: repo }), /checker prompt holds the word "distractor"/)
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
})

test('R-14: the checker answer schema asks for one yes or no per probe, with a reason, and nothing else', () => {
  const s = rlib.checkSchema(4)
  assert.equal(s.type, 'object')
  assert.equal(s.additionalProperties, false)
  assert.deepEqual(s.required, ['answers'])
  assert.deepEqual(Object.keys(s.properties), ['answers'])
  const a = s.properties.answers
  assert.equal(a.minItems, 4)
  assert.equal(a.maxItems, 4)
  assert.equal(a.items.additionalProperties, false)
  assert.deepEqual(a.items.required, ['n', 'fully', 'reason'])
  assert.deepEqual(a.items.properties.n, { type: 'integer', minimum: 1, maximum: 4 })
  assert.equal(a.items.properties.fully.type, 'boolean')
  assert.equal(a.items.properties.reason.type, 'string')
  assert.equal(a.items.properties.reason.minLength, 1)
  assert.ok(!/distractor/i.test(JSON.stringify(s)))
})

test('R-14: a checker answer that breaks its schema is malformed, and the problem names no value', () => {
  const SECRET = 'SENTINEL-VALUE-7731'
  assert.equal(rlib.checkProblem(checkAnswerFor(3), 3), null)
  assert.equal(rlib.checkProblem(checkAnswerFor(3, [1, 3]), 3), null, 'a no is an answer')
  const cases = [
    [(x) => { x.answers.pop() }, /2 entries, not 3/],
    [(x) => { x.answers.push({ n: 4, fully: true, reason: 'r' }) }, /4 entries, not 3/],
    [(x) => { x.answers = SECRET }, /no entries/],
    [(x) => { x.answers[1].n = 3 }, /entry 2 is numbered out of order/],
    [(x) => { x.answers[1] = SECRET }, /entry 2 is not an object/],
    [(x) => { x.answers[0][SECRET] = 1 }, /entry 1 carries other keys/],
    [(x) => { delete x.answers[0].reason }, /entry 1 carries other keys/],
    [(x) => { x[SECRET] = 1 }, /other top-level fields/],
    [(x) => { x.answers[2].fully = SECRET }, /question 3 is not answered true or false/],
    [(x) => { x.answers[2].fully = 1 }, /question 3 is not answered true or false/],
    [(x) => { x.answers[2].fully = 'partly' }, /question 3 is not answered true or false/],
    [(x) => { x.answers[0].reason = [SECRET] }, /question 1 has no reason/],
    [(x) => { x.answers[0].reason = ' ' }, /question 1 has a blank reason/],
    [(x) => { x.answers[0].reason = '​' }, /question 1 has a blank reason/],
  ]
  for (const [bad, why] of cases) {
    const x = checkAnswerFor(3)
    bad(x)
    const problem = rlib.checkProblem(x, 3)
    assert.match(String(problem), why)
    assert.ok(String(problem).indexOf(SECRET) < 0, 'the problem echoes a value: ' + problem)
  }
  assert.match(String(rlib.checkProblem(null, 3)), /not an object/)
  assert.match(String(rlib.checkProblem([], 3)), /not an object/)
  assert.match(String(rlib.checkProblem(answerFor(3, 2), 3)), /other top-level fields/, 'a reviewer\'s answer is not a checker\'s')
})

test('R-15: the review build records each checker prompt hash, each scenario\'s checker schema and the expected check keys', () => {
  const built = buildReview({})
  const r = built.record
  assert.equal(r.rosterSize, 37)
  const checkers = built.roster.filter((e) => e.role === rlib.CHECK_ROLE)
  assert.equal(checkers.length, lib.SCENARIO_BANK.length * lib.JUDGE_SEATS.length)
  assert.deepEqual(Object.keys(r.checkerPromptHashes).sort(), checkers.map((e) => e.label).sort())
  for (const e of checkers) {
    assert.match(e.label, /^check\d\/(sonnet|opus):[a-z0-9-]+$/)
    assert.equal(e.label, rlib.checkLabel(lib.JUDGE_SEATS.find((x) => x.id === e.seat), e.scenario))
    const s = built.inputs.scenarios.find((x) => x.id === e.scenario)
    assert.equal(r.checkerPromptHashes[e.label], nodeSha(s.checkPrompt))
  }
  assert.deepEqual(r.expectedCheckKeys, checkers.map(rlib.reviewRowKey).sort())
  assert.deepEqual(r.expectedCheckKeys, r.expectedRowKeys, 'one checker for each reviewer\'s seat and scenario')
  assert.deepEqual(Object.keys(r.checkSchemas).sort(), lib.SCENARIO_BANK.map((s) => s.id).sort())
  for (const s of built.inputs.scenarios) assert.deepEqual(r.checkSchemas[s.id], rlib.checkSchema(s.questions))
  // Each seat is one model across every scenario and both roles.
  for (const seat of lib.JUDGE_SEATS) {
    assert.deepEqual([...new Set(built.roster.filter((e) => e.seat === seat.id).map((e) => e.model))], [seat.model], 'seat ' + seat.id)
  }
  // The roster holds the preflight, then the reviewers in their old order, then the checkers.
  assert.deepEqual(built.roster.map((e) => e.role), ['preflight'].concat(Array(18).fill('reviewer'), Array(18).fill(rlib.CHECK_ROLE)))
})

test('R-15: the reviewer half of the review build is unchanged from the build before the key check', () => {
  const r = buildReview({ readText: ballotRead }).record
  const half = { reviewerPromptHashes: r.reviewerPromptHashes, reviewSchemas: r.reviewSchemas, expectedRowKeys: r.expectedRowKeys, preflightPromptSha256: r.preflightPromptSha256 }
  assert.equal(nodeSha(canon(half)), REVIEWER_HALF_SHA256)
})

test('R-14: the built review script runs 37 agents, each checker once, as eval-judge, on its own prompt and schema', async () => {
  const built = buildReview({})
  const { result, sent } = await runBuilt(built.script, stub(built))
  assert.equal(sent.length, 37)
  assert.equal(result.meta.complete, true, JSON.stringify(result.meta.problems))
  assert.equal(result.meta.rosterSize, 37)
  assert.equal(result.meta.reviewRows, 18)
  assert.equal(result.meta.checkRows, 18)
  assert.deepEqual(result.rows.map(rlib.reviewRowKey).sort(), built.record.expectedRowKeys)
  assert.deepEqual(result.checks.map(rlib.reviewRowKey).sort(), built.record.expectedCheckKeys)
  const checkerSends = sent.filter((x) => built.roster.some((e) => e.label === x.opts.label && e.role === rlib.CHECK_ROLE))
  assert.equal(checkerSends.length, 18)
  assert.equal(new Set(checkerSends.map((x) => x.opts.label)).size, 18, 'each checker runs once')
  for (const x of checkerSends) {
    const e = built.roster.find((y) => y.label === x.opts.label)
    assert.equal(x.opts.agentType, 'eval-judge')
    assert.equal(x.opts.model, e.model)
    assert.equal(nodeSha(x.prompt), built.record.checkerPromptHashes[x.opts.label])
    assert.equal(result.meta.promptHashes[x.opts.label], built.record.checkerPromptHashes[x.opts.label])
    assert.deepEqual(x.opts.schema, built.record.checkSchemas[e.scenario])
  }
  for (const row of result.checks) assert.deepEqual(Object.keys(row).sort(), ['answer', 'model', 'scenario', 'seat'])
  const reviewerHashes = new Set(Object.values(built.record.reviewerPromptHashes))
  for (const h of Object.values(built.record.checkerPromptHashes)) assert.ok(!reviewerHashes.has(h), 'no checker is sent a reviewer\'s prompt')
})

test('R-14: a malformed or missing checker answer voids the review run', async () => {
  const built = buildReview({})
  const first = built.roster.find((e) => e.role === rlib.CHECK_ROLE)
  const cases = [
    () => null,
    () => ({ answers: [] }),
    (e, s) => { const a = checkAnswerFor(s.questions); a.answers[0].fully = 'partly'; return a },
    (e, s) => { const a = checkAnswerFor(s.questions); a.answers[1].n = 1; return a },
    (e, s) => { const a = checkAnswerFor(s.questions); a.answers[0].reason = ' '; return a },
    (e, s) => answerFor(s.questions, s.facts),
  ]
  for (const bad of cases) {
    const { result } = await runBuilt(built.script, stub(built, (e, s) => (e.label === first.label ? bad(e, s) : undefined)))
    assert.equal(result.meta.complete, false)
    assert.ok(result.meta.problems.some((x) => x.indexOf(first.label + ': ') === 0 || /17 of 18 checkers/.test(x)), JSON.stringify(result.meta.problems))
    assert.equal(result.meta.checkRows, 17)
  }
})

test('R-17: R8 removes a probe two checkers find not fully supported, and keeps one only one checker does', () => {
  const p = ballotScenario('prd-001')
  const nQ = lib.probeRows(p).length
  const nF = rlib.briefFacts(p).length
  const rows = rows3('prd-001', () => answerFor(nQ, nF))
  // Probe 2: seats 1 and 2. Probe 3: seats 1 and 3. Probe 4: seat 3 alone.
  const checks = checks3('prd-001', nQ, { 1: [2, 3], 2: [2], 3: [3, 4] })
  const out = rlib.applyRules(p, rows, qs(p), checks)
  assert.deepEqual(out.probes.map((x) => [x.removed, x.notFullyVotes, x.stands]), [[null, 0, true], ['R8', 2, false], ['R8', 2, false], [null, 1, true], [null, 0, true]])
  assert.deepEqual(out.probes[1].checks.map((c) => c.fully), [false, false, true])
  assert.deepEqual(out.probes[1].checks.map((c) => typeof c.reason), ['string', 'string', 'string'])
})

test('R-17: a probe R1 or R3 removes is reported under that rule, with R8\'s count beside it', () => {
  const p = { 'What you know': '- A fact.\n- B fact.\n- C fact.', Distractors: '- C fact.', 'Retrieval probes': '| Question | Expected |\n|---|---|\n| Q1? | x |\n| Q2? | y |\n| Q3? | z |' }
  const rows = rows3('t', (seat) => ({
    questions: [
      { n: 1, settled: seat === 3, answer: 'a', cites: [1] },
      { n: 2, settled: true, answer: 'C', cites: [3] },
      { n: 3, settled: true, answer: 'A', cites: [1] },
    ],
    facts: [{ n: 1, verdict: 'include', reason: 'r' }, { n: 2, verdict: 'include', reason: 'r' }, { n: 3, verdict: 'exclude', reason: 'r' }],
    missing: '',
  }))
  const checks = checks3('t', 3, { 1: [1, 2, 3], 2: [1, 2, 3], 3: [1] })
  const out = rlib.applyRules(p, rows, qs(p), checks)
  assert.deepEqual(out.probes.map((x) => [x.removed, x.notFullyVotes]), [['R1', 3], ['R3', 2], ['R8', 2]])
})

test('R-17: the rules refuse checks that are not exactly one per seat with a well-formed answer', () => {
  const p = scenario('prd-001')
  const nQ = lib.probeRows(p).length
  const nF = rlib.briefFacts(p).length
  const rows = rows3('prd-001', () => answerFor(nQ, nF))
  const good = checks3('prd-001', nQ)
  assert.throws(() => rlib.applyRules(p, rows, qs(p)), /3 checks/)
  assert.throws(() => rlib.applyRules(p, rows, qs(p), good.slice(0, 2)), /3 checks/)
  assert.throws(() => rlib.applyRules(p, rows, qs(p), [good[0], good[0], good[2]]), /distinct seats/)
  const bad = good.map((c) => Object.assign({}, c))
  bad[1] = Object.assign({}, bad[1], { answer: { answers: [] } })
  assert.throws(() => rlib.applyRules(p, rows, qs(p), bad), /a check is malformed/)
})

test('R-17: the review report applies R8 to the published checks and prints R8\'s count for every probe', () => {
  const dir = publishedReview((f) => {
    for (const c of f.raw.checks) {
      if (c.scenario === 'prd-002' && c.seat !== 3) c.answer.answers[2].fully = false
      if (c.scenario === 'prd-002' && c.seat === 3) c.answer.answers[4].fully = false
    }
  }, ballotRead)
  try {
    const rep = reviewReport('r', { dir: dir, readText: ballotRead })
    assert.deepEqual(rep.scenarios['prd-002'].probes.map((x) => [x.removed, x.notFullyVotes]), [[null, 0], [null, 0], ['R8', 2], [null, 0], [null, 1]])
    const text = renderReport(rep)
    assert.match(text, /probe 3 removed by R8: 2 of 3 checkers found its key not fully supported by the brief, 0 of 3 reviewers found it not settled, and 0 of 3 settled reviewers needed a surviving distractor/)
    const lines = text.split('\n').filter((l) => /^ {2}probe /.test(l))
    assert.equal(lines.length, 30)
    for (const l of lines) assert.match(l, /\d of 3 checkers found its key not fully supported/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('R-17: the text report prints R8\'s count beside a removal by R1 or R3', () => {
  const rep = { name: 'r', inputCount: 7, scenarios: { x: { probes: [
    { n: 1, question: 'Q1?', removed: 'R1', notSettledVotes: 2, needsDistractorVotes: 0, notFullyVotes: 3 },
    { n: 2, question: 'Q2?', removed: 'R3', notSettledVotes: 0, needsDistractorVotes: 2, notFullyVotes: 1 },
  ], distractors: [], unlistedExcludes: [] } } }
  const text = renderReport(rep)
  assert.match(text, /probe 1 removed by R1: 2 of 3 reviewers found it not settled, and 3 of 3 checkers found its key not fully supported/)
  assert.match(text, /probe 2 removed by R3: 2 of 3 settled reviewers needed a surviving distractor to answer it, and 1 of 3 checkers found its key not fully supported/)
})

test('R-17: the review report refuses a run whose checks are missing or malformed', () => {
  refuses((f) => { delete f.raw.checks }, /list of checks/)
  refuses((f) => { f.raw.checks = {} }, /list of checks/)
  const cases = [
    [(f) => { f.raw.checks[0].answer.answers.pop() }, /a check is malformed/],
    [(f) => { f.raw.checks[0].answer.answers[0].fully = 1 }, /a check is malformed/],
    [(f) => { f.raw.checks = f.raw.checks.slice(1) }, /3 checks/],
  ]
  for (const [edit, why] of cases) {
    const dir = publishedReview(edit)
    try {
      assert.throws(() => reviewReport('r', { dir: dir }), why)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }
})

// ---------------------------------------------------------------------------------------------------------------
// Codex's fourth review, on the key check at 88a34393. Each test below failed there.

test('Codex R4: an answer or a reason that holds no letter or digit is blank', () => {
  // A variation selector, a combining mark and an enclosing keycap are not format characters, so the R3 rule let
  // each through as an answer, and a lone U+FE0F cast a deciding checker vote with no visible reason.
  // (Changed 2026-12-07: '?' and '...' moved to the R5 test below, which admits them as an answer, because they
  // render, and still refuses them as a reason.)
  for (const blank of ['\uFE0F', '\u0301', '\u20E3', '\uFE0F \u200B']) {
    assert.equal(rlib.isBlank(blank), true, JSON.stringify(blank))
    const a = answerFor(2, 3)
    a.questions[0].answer = blank
    assert.match(String(rlib.answerProblem(a, 2, 3)), /question 1 has blank answer text/)
    const b = answerFor(2, 3)
    b.facts[1].reason = blank
    assert.match(String(rlib.answerProblem(b, 2, 3)), /fact 2 has a blank reason/)
    const c = checkAnswerFor(2, [])
    c.answers[1].reason = blank
    assert.match(String(rlib.checkProblem(c, 2)), /question 2 has a blank reason/)
  }
  // A letter or a digit in any script is text.
  for (const text of ['a', '3', '\u6587', '\u00DC', 'No\uFE0F']) assert.equal(rlib.isBlank(text), false, JSON.stringify(text))
})

test('Codex R5: text that renders nothing is blank; an answer may be a symbol, and a reason needs a letter or a number', () => {
  // A Hangul filler is a letter that renders nothing, so it passed the R4 rule as a deciding checker's whole reason.
  // A cross mark renders, and a question's answer asks for no sentence, so the R4 rule voided an honest run that
  // answered a question with one. Default-ignorable characters and the blank Braille pattern are removed first. An
  // answer must then hold a letter, a number, a punctuation mark or a symbol. A reason, which asks for a sentence,
  // must still hold a letter or a number, as R4 required.
  const results = (text) => {
    const a = answerFor(2, 3)
    a.questions[0].answer = text
    const f = answerFor(2, 3)
    f.facts[1].reason = text
    const c = checkAnswerFor(2, [])
    c.answers[1].reason = text
    return [rlib.answerProblem(a, 2, 3), rlib.answerProblem(f, 2, 3), rlib.checkProblem(c, 2)].map(String)
  }
  for (const blank of ['ㅤ', 'ﾠ', 'ᅟ', 'ᅠ', '­', '⠀', ' 　\n', 'ㅤ️', '⠀​']) {
    assert.equal(rlib.isBlank(blank), true, JSON.stringify(blank))
    const [answer, fact, check] = results(blank)
    assert.match(answer, /question 1 has blank answer text/, JSON.stringify(blank))
    assert.match(fact, /fact 2 has a blank reason/, JSON.stringify(blank))
    assert.match(check, /question 2 has a blank reason/, JSON.stringify(blank))
  }
  for (const symbol of ['❌', '?', '...']) {
    assert.equal(rlib.isBlank(symbol), false, JSON.stringify(symbol))
    const [answer, fact, check] = results(symbol)
    assert.equal(answer, 'null', JSON.stringify(symbol))
    assert.match(fact, /fact 2 has a blank reason/, JSON.stringify(symbol))
    assert.match(check, /question 2 has a blank reason/, JSON.stringify(symbol))
  }
  for (const text of ['No', '½', 'ㅤa']) {
    assert.deepEqual(results(text), ['null', 'null', 'null'], JSON.stringify(text))
  }
})

test('Codex R4: admission refuses a launch record whose counts differ from the raw rows', () => {
  refuses((f) => { f.provenance.checks = 0 }, /launch record counts 0 checks/)
  refuses((f) => { f.provenance.rows = 17 }, /launch record counts 17 rows/)
  refuses((f) => { f.provenance.checks = null }, /launch record counts no checks/)
  // The counts the launcher writes are the lengths of the lists it returned, so a clean run is admitted.
  const dir = publishedReview()
  try {
    assert.doesNotThrow(() => admit('r', { dir: dir }))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('Codex R4: the build refuses a note line in the probe section that opens a table row', () => {
  // A blockquoted table is a note to both parsers, so its probe left the ballot with both counts still agreeing.
  const quoted = { 'Retrieval probes': '> Not shown to any writing arm.\n\n| Question | Expected |\n|---|---|\n| What day? | Monday |\n\n> | Question | Expected |\n> |---|---|\n> | -5 C or lower triggers which action? | Stop |' }
  assert.equal(lib.probeRows(quoted).length, 1, 'the shared parser skips the quoted table')
  assert.throws(() => checkProbeColumns(quoted, 't', 1), /note line that opens a table row/)
})

// ---------------------------------------------------------------------------------------------------------------
// K1: the key change of 2026-12-26

// Nobody chose which keys to remove. This applies the rules again to the published votes and holds each scenario file to
// the ballot's file less exactly what they remove, so a removal the rules did not call for fails, and so does a missed
// one. When an isolated blind author later adds a probe or a distractor, that change revises this test and says why.
test('K1: each scenario file is the ballot\'s file less exactly what the rules remove', () => {
  const raw = JSON.parse(read('evals/reviews/2026-12-07_k1-review_raw.json'))
  assert.equal(nodeSha(read('evals/harness/review-lib.mjs')), raw.meta.build.reviewLibSha256, 'the rules are the ones the ballot was built with')
  const removed = { probes: 0, distractors: 0 }
  for (const s of lib.SCENARIO_BANK) {
    const path = 'evals/scenarios/' + s.id + '.md'
    const before = ballotFile(s.id)
    assert.equal(nodeSha(before), raw.meta.inputDigests[path], s.id + ': the saved copy is not the file the ballot read')
    const parsed = lib.parseScenario(before, s.id)
    const of = (list) => list.filter((r) => r.scenario === s.id)
    const out = rlib.applyRules(parsed, of(raw.rows), qs(parsed), of(raw.checks))
    const probes = new Set(out.probes.filter((x) => x.removed).map((x) => x.question))
    const distractors = new Set(out.distractors.filter((x) => x.removed).map((x) => x.text))
    removed.probes += probes.size
    removed.distractors += distractors.size
    const lines = before.split('\n')
    const start = lines.indexOf('## Distractors')
    const want = lines.filter((l, i) => {
      if (l.indexOf('|') === 0 && probes.has(l.split('|')[1].trim())) return false
      // Only the listed copy goes. The same fact stays in the brief, which every writer receives.
      return !(i > start && l.indexOf('- ') === 0 && distractors.has(l.slice(2).trim()))
    })
    const now = read(path)
    assert.equal(now.trimEnd(), want.join('\n').trimEnd(), s.id)
    assert.equal(lib.writerBrief(lib.parseScenario(now, s.id)), lib.writerBrief(parsed), s.id + ': the brief moved')
  }
  assert.deepEqual(removed, { probes: 10, distractors: 4 })
})

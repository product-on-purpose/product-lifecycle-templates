// what-it-is:   unit tests for the efficacy eval harness, version 2
// what-it-does: proves what each role is sent, how judges see a draft, that the build is deterministic and
//               loadable, that the built script runs end to end against stubbed agents, and that the collision
//               check flags exactly the listed pairs
// why:          the acceptance criteria in docs/internal/eval-harness-fix-plan.md section 4, AC-1 to AC-9 and AC-12
// used-by:      CI step "Eval harness self-tests": node --test evals/harness/

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as lib from './eval-lib.mjs'
import { buildInputs, buildRun, checkProbeSection, inlineLib, embedJson, assertRunBytes, parseBuildArgs, REPO } from './build-run.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const read = (p) => lib.normalizeEol(readFileSync(join(REPO, p), 'utf8'))
const nodeSha = (s) => createHash('sha256').update(s, 'utf8').digest('hex')
const AsyncFunction = (async () => {}).constructor
const RUNTIME_GLOBALS = ['agent', 'parallel', 'pipeline', 'phase', 'log', 'args', 'budget']

const INPUTS = buildInputs({})
const ARMS = ['T', 'Tplus', 'C', 'H']

function longLines(text, min) {
  return lib.normalizeEol(text).split('\n').map((l) => l.trim()).filter((l) => l.length >= (min || 40))
}

function promptFor(arm, s) {
  const t = INPUTS.types[s.type]
  return lib.writerPrompt(arm, {
    type: s.type, brief: s.brief, template: t.template, guide: t.guide,
    controlInstruction: t.controlInstruction, treatmentInstruction: t.treatmentInstruction, gen: 1, generations: 2,
  })
}

// ---------------------------------------------------------------------------------------------------------------
// AC-1 and AC-2: what each writer is sent

test('AC-1: no writer prompt holds a probe, an expected answer, an answer-key heading or the opening note', () => {
  for (const s of INPUTS.scenarios) {
    const parsed = lib.parseScenario(read('evals/scenarios/' + s.id + '.md'), s.id)
    for (const arm of ARMS) {
      const p = promptFor(arm, s)
      for (const r of lib.probeRows(parsed)) {
        assert.ok(p.indexOf(r.question) < 0, s.id + ' ' + arm + ' holds probe question: ' + r.question)
        assert.ok(p.indexOf(r.expected) < 0, s.id + ' ' + arm + ' holds expected answer: ' + r.expected)
      }
      for (const banned of ['Retrieval probes', '## Distractors', 'Not shown to any writing arm', 'Judges never see this file', 'Input brief for a blind efficacy eval']) {
        assert.ok(p.indexOf(banned) < 0, s.id + ' ' + arm + ' holds "' + banned + '"')
      }
    }
  }
})

test('AC-1: a marker placed only in the answer key reaches no writer', () => {
  const scenario = [
    '---', 'id: synthetic', '---', '', '# Scenario', '', '> Judges never see this file.', '',
    '## The ask', '', 'Write the thing.', '',
    '## What you know', '', '- A fact anyone may see.', '',
    '## Retrieval probes', '', '| Question | Expected |', '|---|---|', '| ZZKEYQUESTION? | ZZKEYANSWER |', '',
    '## Distractors', '', '- ZZDISTRACTORONLY',
  ].join('\n')
  const parsed = lib.parseScenario(scenario, 'synthetic')
  const s = { id: 'synthetic', type: 'prd', brief: lib.writerBrief(parsed) }
  for (const arm of ARMS) {
    const p = promptFor(arm, s)
    for (const marker of ['ZZKEYQUESTION', 'ZZKEYANSWER', 'ZZDISTRACTORONLY', 'id: synthetic']) {
      assert.ok(p.indexOf(marker) < 0, arm + ' holds ' + marker)
    }
  }
  assert.ok(lib.judgeScenario(parsed).indexOf('ZZKEYANSWER') >= 0, 'judges must still see the key')
})

test('AC-1 and AC-2: each arm holds exactly its segments', () => {
  for (const s of INPUTS.scenarios) {
    const t = INPUTS.types[s.type]
    const has = (p, text) => longLines(text).every((l) => p.indexOf(l) >= 0)
    const hasNone = (p, text) => longLines(text).every((l) => p.indexOf(l) < 0)
    const T = promptFor('T', s)
    const Tp = promptFor('Tplus', s)
    const C = promptFor('C', s)
    const H = promptFor('H', s)
    assert.ok(has(T, s.brief) && has(T, t.template) && has(T, t.guide), s.id + ' T lacks a segment')
    assert.ok(hasNone(T, t.treatmentInstruction.split('\n').slice(0, 1).join('\n')), s.id + ' T holds the treatment instruction')
    assert.ok(has(Tp, s.brief) && has(Tp, t.template) && has(Tp, t.guide) && has(Tp, t.treatmentInstruction), s.id + ' T+ lacks a segment')
    assert.ok(has(C, s.brief) && has(C, t.controlInstruction), s.id + ' C lacks a segment')
    assert.ok(hasNone(C, t.template) && hasNone(C, t.guide) && hasNone(C, t.rubric), s.id + ' C holds template, guide or rubric text')
    assert.ok(has(H, t.template), s.id + ' H lacks the template')
    assert.ok(hasNone(H, s.brief) && hasNone(H, t.guide) && hasNone(H, t.rubric), s.id + ' H holds brief, guide or rubric text')
    for (const p of [T, Tp, C, H]) assert.ok(hasNone(p, t.rubric), s.id + ' a writer holds rubric text')
  }
})

// AC-4: the arm instructions are the blockquotes alone, and their bullets match.
test('AC-4: C and T+ are sent byte-identical bullets and none of the files\' rationale', () => {
  for (const type of Object.keys(INPUTS.types)) {
    const t = INPUTS.types[type]
    assert.equal(lib.instructionBullets(t.controlInstruction), lib.instructionBullets(t.treatmentInstruction))
    assert.ok(lib.instructionBullets(t.controlInstruction).split('\n').length >= 7)
    for (const text of [t.controlInstruction, t.treatmentInstruction]) {
      assert.ok(text.indexOf('{doc_type}') < 0)
      assert.ok(text.indexOf(type) >= 0)
      for (const banned of ['weak control', 'independent variable', 'answer key', 'load-bearing', 'Change log', 'Version 1', 'parity']) {
        assert.ok(text.indexOf(banned) < 0, type + ' instruction holds "' + banned + '"')
      }
    }
  }
})

// ---------------------------------------------------------------------------------------------------------------
// AC-3: what each judge is sent

test('AC-3: a judge prompt holds the projected rubric and four sections, and none of the rubric notes', () => {
  for (const s of INPUTS.scenarios) {
    const t = INPUTS.types[s.type]
    const p = lib.judgePrompt({ type: s.type, rubric: t.rubric, scenario: s.judgeScenario, probes: s.probes, distractors: s.distractors, shown: [{ label: 'A', text: 'x' }] })
    assert.ok(p.indexOf(t.rubric) >= 0)
    for (const section of lib.JUDGE_SECTIONS) {
      const wanted = section !== 'Distractors' || s.distractors > 0
      assert.equal(p.indexOf('## ' + section) >= 0, wanted, s.id + ' / ' + section)
    }
    for (const banned of ['effectively been told', 'Absence evidence', 'Authoring notes', 'appear in neither', '_template-full.md', '_guide.md', 'Read templates', 'circularity', 'E:/', 'evals/rubrics']) {
      assert.ok(p.indexOf(banned) < 0, s.id + ' judge prompt holds "' + banned + '"')
    }
    assert.ok(p.indexOf(lib.CUT_NOTICE) >= 0)
  }
})

test('AC-3: every projected rubric row keeps whole cells', () => {
  for (const type of Object.keys(INPUTS.types)) {
    const rows = INPUTS.types[type].rubric.split('\n').filter((l) => /^\| `/.test(l))
    assert.ok(rows.length >= 8, type + ' has ' + rows.length + ' criteria')
    for (const r of rows) {
      const cells = r.split('|').slice(1, -1).map((c) => c.trim())
      assert.equal(cells.length, 3, type + ': ' + r.slice(0, 80))
      assert.match(cells[2], /[.?!)'"\u2019]$/, type + ' check cell looks cut: ' + cells[2].slice(-60))
    }
  }
})

// ---------------------------------------------------------------------------------------------------------------
// AC-5: the judge's view of a draft

const CAP = 900
const words = (n, w) => Array.from({ length: n }, () => w || 'word').join(' ')

test('AC-5: a wrapping fence and leading frontmatter are removed, and the removed keys recorded', () => {
  const raw = '\x60\x60\x60markdown\n---\ntitle: "X"\nsource_template: prd\nsource_template_version: 0.1.0\n---\n\n# Title Here\n\nBody text.\n\x60\x60\x60'
  const v = lib.judgeView(raw, { wordCap: CAP })
  assert.equal(v.text, '# Title here\n\nBody text.')
  assert.ok(v.removed.fence && v.removed.frontmatter)
  assert.deepEqual(v.removed.frontmatterKeys, ['title', 'source_template', 'source_template_version'])
})

test('AC-5: frontmatter under a title line is removed (the October shape)', () => {
  const raw = 'Regional Playback Outage Postmortem\n\n---\ntitle: "Regional"\nincident_id: "INC-1"\nrelated_links: []\ntags:\n  - one\nsource_template: incident-postmortem\n---\n\n# Regional Playback Outage\n\nBody.'
  const v = lib.judgeView(raw, { wordCap: CAP })
  assert.ok(v.text.indexOf('source_template') < 0)
  assert.ok(v.text.indexOf('incident_id') < 0)
  assert.ok(v.text.startsWith('Regional Playback Outage Postmortem'))
  assert.ok(v.removed.frontmatter)
})

test('AC-5: a thematic break in prose and malformed metadata are left alone', () => {
  const prose = '# Heading\n\nFirst part.\n\n---\n\nSecond part.\n\n---\n\nThird.'
  assert.equal(lib.judgeView(prose, { wordCap: CAP }).text, prose)
  const notYaml = '---\nThis is a sentence, not a key.\n---\n\n# Heading\n\nBody.'
  const v = lib.judgeView(notYaml, { wordCap: CAP })
  assert.ok(!v.removed.frontmatter)
  assert.ok(v.text.indexOf('This is a sentence') >= 0)
})

test('AC-5: a stray source_template line anywhere is removed and counted', () => {
  const v = lib.judgeView('# Doc\n\nsource_template: prd\n\nBody.', { wordCap: CAP })
  assert.equal(v.text, '# Doc\n\nBody.')
  assert.equal(v.removed.sourceTemplateLines, 1)
})

test('AC-5: quoted YAML keys are frontmatter keys, and a quoted source_template line is removed', () => {
  const v = lib.judgeView('---\n"title": "X"\n\'source_template\': prd\n---\n\n# Title\n\nBody.\n\n"source_template_version": "0.1.0"\n', { wordCap: CAP })
  assert.equal(v.text, '# Title\n\nBody.')
  assert.deepEqual(v.removed.frontmatterKeys, ['title', 'source_template'])
  assert.equal(v.removed.sourceTemplateLines, 1)
})

test('AC-5: a draft inside a tilde fence is unwrapped; a fence closed by another fence is not', () => {
  const v = lib.judgeView('~~~markdown\n# Title\n\nBody.\n~~~', { wordCap: CAP })
  assert.ok(v.removed.fence)
  assert.equal(v.text, '# Title\n\nBody.')
  const mixed = lib.judgeView('~~~\n# Title\n\nBody.\n\x60\x60\x60', { wordCap: CAP })
  assert.ok(!mixed.removed.fence)
})

test('AC-5: a heading indented by up to three spaces is normalised and written flush left', () => {
  // Not on the first line, which the cleaner trims along with the whole draft.
  const v = lib.judgeView('# Title\n\n   ## Success Metrics\n\nBody.\n\n    ## Code Block Line', { wordCap: CAP })
  assert.equal(v.text, '# Title\n\n## Success metrics\n\nBody.\n\n    ## Code Block Line')
  // An indented heading also bounds the frontmatter search, as a flush one does.
  const w = lib.judgeView('  # Title\n\nProse.\n\n---\nstatus: draft\n---\n\nMore.', { wordCap: CAP })
  assert.ok(!w.removed.frontmatter)
})

test('AC-5: the documented limits of the cleaner hold as documented', () => {
  // Plan section 3.4 lists these as limits, not fixes, so a change to any of them must change the plan too.
  const setext = lib.judgeView('Success Metrics\n===============\n\nBody.', { wordCap: CAP })
  assert.ok(setext.text.startsWith('Success Metrics\n'), 'a Setext heading is left as written')
  assert.equal(lib.judgeView('## API SLA', { wordCap: CAP }).text, '## Api sla', 'an all-capitals heading keeps only words the brief uses')
  const decision = lib.judgeView('Intro.\n\n---\nDecision: defer\n---\n\nBody.', { wordCap: CAP })
  assert.ok(decision.removed.frontmatter, 'a key-shaped line between two breaks before any heading is read as frontmatter')
})

test('AC-3: a rubric or probe section holding a second table is refused', () => {
  const second = '\n\n| Key | Note |\n|---|---|\n| `R1` | the treatment arm was given this |\n'
  const table = '| Key | Criterion | What a judge checks |\n|---|---|---|\n| `R1` | c | A check. |\n'
  const rubric = '## Rubric criteria\n\n' + table + second + '\n## Held-out criteria\n\n' + table
  assert.throws(() => lib.judgeRubric(rubric), /holds 2 tables/)
  assert.doesNotThrow(() => lib.judgeRubric('## Rubric criteria\n\n' + table + '\n## Held-out criteria\n\n' + table))
  assert.throws(() => lib.probeRows({ 'Retrieval probes': '| Q | A |\n|---|---|\n| q | a |\n' + second }), /holds 2 tables/)
})

test('AC-5: the cut notice states the 150-word condition the cut applies', () => {
  assert.equal(lib.CUT_SLACK, 150)
  assert.ok(lib.CUT_NOTICE.indexOf('150 words') >= 0)
})

test('AC-5: comments are counted and kept', () => {
  const v = lib.judgeView('# Doc\n\n<!-- WHAT a thing -->\n\nBody.', { wordCap: CAP })
  assert.equal(v.comments, 1)
  assert.ok(v.text.indexOf('<!-- WHAT a thing -->') >= 0)
})

test('AC-5: headings go to sentence case, keeping acronyms, inner capitals and names from the brief', () => {
  const names = lib.briefNames('The practice has three locations - Main St, Riverside, and Oak Park (opening in November). The SLA is firm.')
  assert.ok(names.has('Oak') && names.has('Park') && names.has('Riverside') && names.has('SLA'))
  assert.ok(!names.has('The'))
  assert.equal(lib.sentenceCaseHeading('Problem Statement', names), 'Problem statement')
  assert.equal(lib.sentenceCaseHeading('Rollout At Oak Park', names), 'Rollout at Oak Park')
  assert.equal(lib.sentenceCaseHeading('PRD Scope For iOS', names), 'PRD scope for iOS')
  assert.equal(lib.sentenceCaseHeading('ROOT CAUSES', names), 'Root causes')
  assert.equal(lib.sentenceCaseHeading('SLA BREACH TIMELINE', names), 'SLA breach timeline')
  assert.equal(lib.sentenceCaseHeading('3. Next Steps', names), '3. Next steps')
  const v = lib.judgeView('## Success Metrics ##\n\nBody.', { wordCap: CAP, names: names })
  assert.equal(v.text, '## Success metrics\n\nBody.')
})

test('AC-5: a long draft is cut at the last paragraph break at or before the cap', () => {
  const raw = '# Doc\n\n' + words(500) + '\n\n' + words(350) + '\n\n' + words(200, 'tail')
  const v = lib.judgeView(raw, { wordCap: CAP })
  assert.ok(v.truncated)
  assert.equal(v.shownWords, 852)
  assert.ok(v.text.indexOf('tail') < 0)
  assert.equal(v.cleanedWords, 1052)
  assert.equal(v.originalWords, 1052)
})

test('AC-5: a cut falls back to a line break, then to the word, when the paragraph is too far back', () => {
  const lines = '# Doc\n\n' + words(400) + '\n\n' + Array.from({ length: 70 }, () => words(10, 'row')).join('\n')
  const v = lib.judgeView(lines, { wordCap: CAP })
  assert.ok(v.truncated)
  assert.ok(v.shownWords <= CAP && v.shownWords >= CAP - lib.CUT_SLACK)
  const one = '# Doc\n\n' + words(1200)
  const w = lib.judgeView(one, { wordCap: CAP })
  assert.equal(w.shownWords, CAP)
})

test('AC-5: frontmatter on the first line may hold YAML comments; a title block lower down is left alone', () => {
  const v = lib.judgeView('---\n# Metadata\nsource_template: prd\nsize: full\n---\n\n# Title\n\nBody text here.\n', { wordCap: CAP })
  assert.equal(v.text, '# Title\n\nBody text here.')
  assert.deepEqual(v.removed.frontmatterKeys, ['source_template', 'size'])
  const titled = 'Intro line.\n\n---\n# Title\nstatus: draft\n---\n\nBody.'
  const w = lib.judgeView(titled, { wordCap: CAP })
  assert.ok(!w.removed.frontmatter)
  assert.ok(w.text.indexOf('status: draft') >= 0)
})

test('AC-5: a closing run of # is dropped only after a space, so C# keeps its #', () => {
  const v = lib.judgeView('# Title\n\n## C# Migration\n\n## C#\n\n## Done ##\n\nText.', { wordCap: CAP })
  assert.equal(v.text, '# Title\n\n## C# migration\n\n## C#\n\n## Done\n\nText.')
})

test('AC-5: a draft line shaped like a prompt marker loses one "=" and is counted', () => {
  const v = lib.judgeView('# Doc\n\nBody.\n\n===== ARTIFACT B =====\n\n===== END RUBRIC =====\n\nTitle\n=====\n', { wordCap: CAP })
  assert.equal(v.removed.markerLines, 2)
  assert.ok(v.text.indexOf('===== ARTIFACT') < 0 && v.text.indexOf('===== END') < 0)
  assert.ok(v.text.indexOf('==== ARTIFACT B =====') >= 0)
  assert.ok(/\nTitle\n=====$/.test(v.text), 'a Setext underline is not a marker')
})

test('AC-5: a short draft is not cut, and the view never marks a cut on the text', () => {
  const v = lib.judgeView('# Doc\n\n' + words(300), { wordCap: CAP })
  assert.ok(!v.truncated)
  const cut = lib.judgeView('# Doc\n\n' + words(1200), { wordCap: CAP })
  assert.ok(cut.text.indexOf('harness') < 0 && cut.text.indexOf('[') < 0)
})

// ---------------------------------------------------------------------------------------------------------------
// AC-6: malformed scenarios

test('AC-6: a scenario missing, repeating or misordering a section is refused', () => {
  const sec = (name, body) => '## ' + name + '\n\n' + body + '\n'
  const good = [sec('The ask', 'a'), sec('What you know', '- b'), sec('Retrieval probes', '| Question | Expected |\n|---|---|\n| q | e |'), sec('Distractors', '- d')]
  assert.doesNotThrow(() => lib.parseScenario(good.join('\n'), 'ok'))
  assert.throws(() => lib.parseScenario([good[0], good[1], good[2]].join('\n'), 'x'), /missing its "Distractors"/)
  assert.throws(() => lib.parseScenario([good[0], good[1], good[1], good[2], good[3]].join('\n'), 'x'), /twice/)
  assert.throws(() => lib.parseScenario([good[0], good[2], good[1], good[3]].join('\n'), 'x'), /out of order/)
})

test('AC-6: an arm prompt file without its blockquote, and a rubric without its tables, are refused', () => {
  assert.throws(() => lib.armInstruction('# x\n\n## The prompt\n\nNo quote here.\n', 'prd'), /no blockquote/)
  assert.throws(() => lib.armInstruction('# x\n\n## Other\n\n> q {doc_type}\n', 'prd'), /no "## The prompt"/)
  assert.throws(() => lib.judgeRubric('## Rubric criteria\n\nnone\n\n## Held-out criteria\n\nnone\n'), /no criteria table/)
  const table = (head) => '| ' + head.join(' | ') + ' |\n|---|---|---|---|\n| R1 | c | check | evidence |'
  const good = ['Key', 'Criterion', 'What a judge checks', 'Absence evidence']
  const moved = ['Key', 'Criterion', 'Absence evidence', 'What a judge checks']
  assert.doesNotThrow(() => lib.judgeRubric('## Rubric criteria\n\n' + table(good) + '\n\n## Held-out criteria\n\n' + table(good) + '\n'))
  assert.throws(() => lib.judgeRubric('## Rubric criteria\n\n' + table(good) + '\n\n## Held-out criteria\n\n' + table(moved) + '\n'), /column 3 named "Absence evidence"/)
})

test('AC-6: the build refuses a malformed, odd or unannounced option rather than defaulting it', () => {
  assert.throws(() => buildInputs({ generations: 0 }), /positive integer/)
  assert.throws(() => buildInputs({ generations: NaN }), /positive integer/)
  assert.throws(() => buildInputs({ generations: 3 }), /even number of drafts/)
  assert.throws(() => buildInputs({ wordCap: 800 }), /word cap of 900/)
  assert.doesNotThrow(() => buildInputs({ generations: 1, wordCap: 800, smoke: true, scenarios: ['acceptance-criteria-001'] }))
  assert.throws(() => parseBuildArgs(['--generations', '2x']), /whole number/)
  assert.throws(() => parseBuildArgs(['--word-cap', '']), /whole number/)
  assert.deepEqual(parseBuildArgs(['--generations', '4']), { generations: 4 })
})

// ---------------------------------------------------------------------------------------------------------------
// AC-7 and AC-8: the build

function bodyOf(script) {
  return script.replace('export const meta', 'const meta')
}

test('AC-7: the build is deterministic, loadable as the runtime wraps it, and LF UTF-8 without a BOM', () => {
  const a = buildRun({})
  const b = buildRun({})
  assert.equal(a.script, b.script)
  assert.equal(a.record.scriptSha256, nodeSha(a.script))
  assert.doesNotThrow(() => assertRunBytes(a.script))
  assert.doesNotThrow(() => new AsyncFunction(...RUNTIME_GLOBALS, bodyOf(a.script)))
  assert.equal(a.roster.length, 115)
  assert.equal(new Set(a.roster.map((e) => e.label)).size, a.roster.length)
  assert.throws(() => assertRunBytes('x\r\ny'), /carriage return/)
  assert.throws(() => assertRunBytes('\uFEFFx'), /byte-order mark/)
})

test('AC-7: the inlined library and the embedded data cannot open a template literal', () => {
  const src = readFileSync(join(HERE, 'eval-lib.mjs'), 'utf8')
  assert.ok(inlineLib(src).indexOf('\x60') < 0)
  assert.ok(!/^export /m.test(inlineLib(src)))
  assert.throws(() => inlineLib('export const x = 1\nconst y = \x60z\x60\n'), /backtick/)
  const j = embedJson({ s: 'a \x60b\x60 c\u2028' })
  assert.ok(j.indexOf('\x60') < 0 && j.indexOf('\u2028') < 0)
  assert.deepEqual(JSON.parse(j), { s: 'a \x60b\x60 c\u2028' })
})

test('AC-8: the source harness, run unbuilt, stops with the build instruction', async () => {
  const src = lib.normalizeEol(readFileSync(join(HERE, 'output-eval.workflow.mjs'), 'utf8'))
  const fn = new AsyncFunction(...RUNTIME_GLOBALS, bodyOf(src))
  await assert.rejects(fn(async () => null, async () => [], async () => [], () => {}, () => {}, undefined, undefined), /Build and launch it with: node evals\/harness\/run-eval\.mjs/)
})

// ---------------------------------------------------------------------------------------------------------------
// AC-9: the built script, run against stubbed agents

function stubs(overrides) {
  const o = overrides || {}
  const sent = {}
  const agent = async (prompt, opts) => {
    sent[opts.label] = prompt
    if (o.agent) {
      const r = await o.agent(prompt, opts)
      if (r !== undefined) return r
    }
    if (opts.label === lib.PREFLIGHT_LABEL) return { tools: [], instructionFiles: false, relayedRequest: '' }
    if (opts.schema && opts.schema.properties && opts.schema.properties.artifacts) {
      const item = opts.schema.properties.artifacts.items.properties
      const labels = item.label.enum
      return {
        artifacts: labels.map((l, i) => ({ label: l, rubricMean: 3 + i * 0.5, heldOutMean: 3, probesAnswered: Math.min(4, item.probesAnswered.maximum), overall: 3 + i * 0.5, notes: 'ok' })),
        strongest: labels[0],
        rationale: 'stub',
      }
    }
    return '# Draft for ' + opts.label + '\n\n' + words(1000, 'content')
  }
  const parallel = (thunks) => Promise.all(thunks.map((t) => t().catch(() => null)))
  const pipeline = (items, ...stages) => Promise.all(items.map(async (item, i) => {
    let v = item
    for (const st of stages) {
      try { v = await st(v, item, i) } catch (e) { return null }
    }
    return v
  }))
  return { sent, agent, parallel, pipeline }
}

async function dryRun(script, overrides) {
  const s = stubs(overrides)
  const fn = new AsyncFunction(...RUNTIME_GLOBALS, bodyOf(script))
  const result = await fn(s.agent, s.parallel, s.pipeline, () => {}, () => {}, undefined, undefined)
  return { result, sent: s.sent }
}

test('AC-9: a smoke build returns every rostered row with its length and position fields', async () => {
  const built = buildRun({ smoke: true })
  assert.equal(built.roster.length, 11)
  const { result, sent } = await dryRun(built.script)
  assert.equal(result.summary.complete, true, JSON.stringify(result.meta.problems))
  assert.equal(result.rows.length, 18)
  for (const r of result.rows) {
    for (const f of ['position', 'originalWords', 'cleanedWords', 'shownWords', 'truncated', 'comments']) assert.ok(f in r, 'row lacks ' + f)
    assert.ok(r.shownWords <= 900)
  }
  assert.deepEqual(Object.keys(sent).sort(), built.roster.map((e) => e.label).sort())
  for (const label of Object.keys(sent)) assert.equal(result.meta.promptHashes[label], nodeSha(sent[label]), 'hash differs for ' + label)
  assert.equal(result.summary.lengths.T.drafts, 1)
  assert.equal(result.summary.lengths.C.drafts, 1)
  assert.equal(result.meta.harnessVersion, 2)
  assert.equal(result.meta.build.smoke, true)
  assert.deepEqual(result.rows.map(lib.rowKey).sort(), built.record.expectedRowKeys)
  assert.ok(!('relayedRequest' in result.meta.preflight), 'the raw result must not quote the relayed request')
})

test('AC-9: what the run sends matches what the build computed on its own, agent by agent, smoke and measured', async () => {
  // The measured build is the one whose results count, so it is compared too: every scenario, both drafts.
  for (const opts of [{ smoke: true }, {}]) {
    const built = buildRun(opts)
    const { result, sent } = await dryRun(built.script)
    assert.equal(result.summary.complete, true, JSON.stringify(result.meta.problems))
    assert.deepEqual(Object.keys(sent).sort(), built.roster.map((e) => e.label).sort())
    const roles = Object.fromEntries(built.roster.map((e) => [e.label, e]))
    for (const label of Object.keys(sent)) {
      const e = roles[label]
      if (e.role === 'preflight') assert.equal(nodeSha(sent[label]), built.record.preflightPromptSha256)
      else if (e.role === 'writer') assert.equal(nodeSha(sent[label]), built.record.writerPromptHashes[label], label)
      else {
        const head = sent[label].slice(0, sent[label].indexOf(lib.ARTIFACT_MARK))
        assert.equal(nodeSha(head), built.record.judgeHeadHashes[e.scenario], label)
      }
    }
    assert.equal(Object.keys(built.record.writerPromptHashes).length, built.roster.filter((e) => e.role === 'writer').length)
    assert.deepEqual(result.rows.map(lib.rowKey).sort(), built.record.expectedRowKeys)
  }
})

test('the build records the answer schema each judge is sent, by panel and by probe count', async () => {
  for (const opts of [{ smoke: true }, {}]) {
    const built = buildRun(opts)
    const seen = {}
    await dryRun(built.script, { agent: async (prompt, o) => { if (o.agentType === 'eval-judge' && o.label.indexOf('judge') === 0) seen[o.label] = o.schema } })
    const judges = built.roster.filter((e) => e.role === 'judge').map((e) => e.label).sort()
    assert.deepEqual(Object.keys(built.record.judgeSchemas).sort(), judges)
    assert.deepEqual(Object.keys(seen).sort(), judges)
    for (const label of judges) assert.deepEqual(built.record.judgeSchemas[label], seen[label], label)
  }
  // The full bank holds panels of two and three and more than one probe count, so its judges do not share one schema.
  const kinds = new Set(Object.values(buildRun({}).record.judgeSchemas).map((x) => JSON.stringify(x)))
  assert.ok(kinds.size > 1, 'every judge would share one schema')
})

test('AC-1 and AC-4 hold on every writer prompt a measured run sends, both drafts included', async () => {
  // The source-level tests above build draft-one prompts; this reads what the built measured script actually sends.
  const built = buildRun({})
  const { sent } = await dryRun(built.script)
  const parsed = Object.fromEntries(INPUTS.scenarios.map((s) => [s.id, lib.parseScenario(read('evals/scenarios/' + s.id + '.md'), s.id)]))
  const writers = built.roster.filter((e) => e.role === 'writer')
  assert.deepEqual([...new Set(writers.map((e) => e.gen))].sort(), [1, 2])
  for (const e of writers) {
    const p = sent[e.label]
    for (const r of lib.probeRows(parsed[e.scenario])) {
      assert.ok(p.indexOf(r.question) < 0, e.label + ' holds probe question: ' + r.question)
      assert.ok(p.indexOf(r.expected) < 0, e.label + ' holds expected answer: ' + r.expected)
    }
    for (const banned of ['Retrieval probes', '## Distractors', 'Not shown to any writing arm', 'Judges never see this file']) {
      assert.ok(p.indexOf(banned) < 0, e.label + ' holds "' + banned + '"')
    }
    const t = INPUTS.types[INPUTS.scenarios.find((s) => s.id === e.scenario).type]
    if (e.arm === 'C') assert.ok(p.indexOf(t.controlInstruction) >= 0, e.label + ' lacks its instruction verbatim')
    if (e.arm === 'Tplus') assert.ok(p.indexOf(t.treatmentInstruction) >= 0, e.label + ' lacks its instruction verbatim')
  }
})

test('AC-9: a judge that returns no verdict voids the run, end to end', async () => {
  const built = buildRun({ smoke: true })
  const { result } = await dryRun(built.script, { agent: async (prompt, opts) => (opts.label.indexOf('judge3') === 0 ? null : undefined) })
  assert.equal(result.summary.complete, false)
  assert.ok(result.meta.problems.some((p) => p.stage === 'judge' || p.stage === 'roster'), JSON.stringify(result.meta.problems))
  for (const gate of Object.keys(result.summary.gates).filter((k) => typeof result.summary.gates[k] === 'string')) {
    assert.equal(result.summary.gates[gate], 'VOID, incomplete run', gate)
  }
})

test('AC-9: a verdict with an empty note voids the run, end to end', async () => {
  const built = buildRun({ smoke: true })
  const { result } = await dryRun(built.script, {
    agent: async (prompt, opts) => {
      if (opts.label.indexOf('judge1') !== 0 || !opts.schema) return undefined
      const labels = opts.schema.properties.artifacts.items.properties.label.enum
      return { artifacts: labels.map((l) => ({ label: l, rubricMean: 3, heldOutMean: 3, probesAnswered: 3, overall: 3, notes: l === labels[0] ? ' ' : 'n' })), strongest: labels[0], rationale: 'r' }
    },
  })
  assert.equal(result.summary.complete, false)
  assert.ok(result.meta.problems.some((p) => /no notes for/.test(p.problem)), JSON.stringify(result.meta.problems))
})

test('AC-5 and AC-9: a draft of quoted-key frontmatter alone shows no words, so it voids the run', () => {
  // The counterexample from the third review: 200 characters and 60 words, all of them metadata.
  const raw = '---\n# metadata\n"source_template": prd\ntitle: ' + words(60, 'private') + '\n---'
  const v = lib.judgeView(raw, { wordCap: CAP })
  assert.ok(raw.length > 200 && v.removed.frontmatter)
  assert.ok(v.shownWords < lib.MIN_SHOWN_WORDS, 'shows ' + v.shownWords + ' words')
})

test('AC-9: a draft that is only frontmatter voids the run', async () => {
  const built = buildRun({ smoke: true })
  const fm = '---\n' + Array.from({ length: 12 }, (_, i) => 'field_' + i + ': value number ' + i).join('\n') + '\n---\n'
  const { result } = await dryRun(built.script, { agent: async (prompt, opts) => (opts.label.indexOf(':C:') > 0 ? fm : undefined) })
  assert.equal(result.summary.complete, false)
  assert.ok(result.meta.problems.some((p) => /shows 0 words once cleaned/.test(p.problem)), JSON.stringify(result.meta.problems))
})

test('AC-9: one malformed verdict voids every gate', async () => {
  const built = buildRun({ smoke: true })
  const { result } = await dryRun(built.script, {
    agent: async (prompt, opts) => {
      if (opts.label.indexOf('judge2') === 0 && opts.label.indexOf(':B1:') > 0) {
        return { artifacts: [{ label: 'A', rubricMean: 3, heldOutMean: 3, probesAnswered: 3, overall: 3, notes: 'n' }, { label: 'A', rubricMean: 3, heldOutMean: 3, probesAnswered: 3, overall: 3, notes: 'n' }, { label: 'C', rubricMean: 3, heldOutMean: 3, probesAnswered: 3, overall: 3, notes: 'n' }], strongest: 'A', rationale: 'r' }
      }
      return undefined
    },
  })
  assert.equal(result.summary.complete, false)
  // Every gate verdict is void. The two agreementStdev fields beside them are statistics, not verdicts.
  const verdicts = Object.keys(result.summary.gates).filter((k) => typeof result.summary.gates[k] === 'string').sort()
  assert.deepEqual(verdicts, ['agreement', 'controlSanity', 'discrimination', 'hollowSeparation'])
  for (const gate of verdicts) assert.equal(result.summary.gates[gate], 'VOID, incomplete run', gate)
  assert.ok(result.meta.problems.some((p) => /scored twice/.test(p.problem)))
})

test('AC-9: a missing draft voids the run rather than shrinking the panel', async () => {
  const built = buildRun({ smoke: true })
  const { result } = await dryRun(built.script, {
    agent: async (prompt, opts) => (opts.label.indexOf(':Tplus:') > 0 ? 'too short' : undefined),
  })
  assert.equal(result.summary.complete, false)
  assert.ok(result.meta.problems.some((p) => p.stage === 'generate'))
  assert.ok(result.meta.problems.some((p) => /panel incomplete/.test(p.problem)))
})

test('AC-9: a preflight that reports tools stops the run before any writer starts', async () => {
  const built = buildRun({ smoke: true })
  const s = stubs({ agent: async (prompt, opts) => (opts.label === lib.PREFLIGHT_LABEL ? { tools: ['Read'], instructionFiles: false, relayedRequest: '' } : undefined) })
  const fn = new AsyncFunction(...RUNTIME_GLOBALS, bodyOf(built.script))
  await assert.rejects(fn(s.agent, s.parallel, s.pipeline, () => {}, () => {}, undefined, undefined), /Stopping before any writer starts/)
  assert.deepEqual(Object.keys(s.sent), [lib.PREFLIGHT_LABEL])
})

test('AC-9: a preflight that reports a relayed request stops the run, and the error does not quote it', async () => {
  // A headless launch relays nothing, so a reported request contradicts the transcript check before it runs.
  const built = buildRun({ smoke: true })
  const s = stubs({ agent: async (prompt, opts) => (opts.label === lib.PREFLIGHT_LABEL ? { tools: [], instructionFiles: false, relayedRequest: 'use a workflow for the staged crawl' } : undefined) })
  const fn = new AsyncFunction(...RUNTIME_GLOBALS, bodyOf(built.script))
  await assert.rejects(fn(s.agent, s.parallel, s.pipeline, () => {}, () => {}, undefined, undefined), (e) => /Stopping before any writer starts/.test(e.message) && !/staged crawl/.test(e.message))
  assert.deepEqual(Object.keys(s.sent), [lib.PREFLIGHT_LABEL])
})

test('AC-3: a probe section with a second table is refused on the path the build uses for judges', () => {
  const parsed = { 'The ask': 'a', 'What you know': 'b', 'Retrieval probes': '| Q | A |\n|---|---|\n| q | a |\n\n| X | Y |\n|---|---|\n| x | y |\n', Distractors: 'd' }
  assert.throws(() => lib.judgeScenario(parsed), /holds 2 tables/)
})

// Added after the fifth review. lib.probeRows reads only lines that open with a pipe, so before this check a probe
// section with no table built a run whose judges were sent no probes, and a second table written without outer
// pipes reached judges unread.
test('AC-3: the build refuses a probe section with no table, or with a second table that has no outer pipes', () => {
  const base = { 'The ask': 'a', 'What you know': 'b', Distractors: 'd' }
  const table = '> A note line.\n\n| Q | A |\n|---|---|\n| q | a |\n'
  assert.equal(checkProbeSection({ ...base, 'Retrieval probes': table }, 'x').length, 1)
  assert.throws(() => checkProbeSection({ ...base, 'Retrieval probes': 'Ask the judge what the limit is.' }, 'x'), /gives no probe rows/)
  assert.throws(() => checkProbeSection({ ...base, 'Retrieval probes': table + '\nX | Y\n---|---\nx | y\n' }, 'x'), /holds 2 table divider rows/)
  assert.throws(() => checkProbeSection({ ...base, 'Retrieval probes': table + '\nX | Y\n:-- | --:\nx | y\n' }, 'x'), /holds 2 table divider rows/)
  // A horizontal rule holds no pipe, so it is no divider.
  assert.equal(checkProbeSection({ ...base, 'Retrieval probes': table + '\n---\n' }, 'x').length, 1)
  for (const s of lib.selectScenarios(null)) {
    const parsed = lib.parseScenario(readFileSync(join(REPO, 'evals', 'scenarios', s.id + '.md'), 'utf8'), s.id)
    assert.ok(checkProbeSection(parsed, s.id).length >= 1, s.id + ' builds')
  }
  // The build calls the check: a copy of the inputs whose scenario has no probe table is refused.
  const dir = mkdtempSync(join(tmpdir(), 'probe-'))
  try {
    const id = 'acceptance-criteria-001'
    const files = ['evals/harness/control-prompt.md', 'evals/harness/treatment-prompt.md', 'templates/acceptance-criteria/acceptance-criteria_template-full.md', 'templates/acceptance-criteria/acceptance-criteria_guide.md', 'evals/rubrics/acceptance-criteria.md', 'evals/scenarios/' + id + '.md']
    for (const f of files) {
      mkdirSync(dirname(join(dir, f)), { recursive: true })
      writeFileSync(join(dir, f), readFileSync(join(REPO, f), 'utf8'))
    }
    assert.equal(buildInputs({ repo: dir, scenarios: [id], smoke: true, generations: 1 }).scenarios.length, 1)
    const p = join(dir, 'evals/scenarios/' + id + '.md')
    const text = lib.normalizeEol(readFileSync(p, 'utf8'))
    const start = text.indexOf('## Retrieval probes')
    const end = text.indexOf('\n## ', start + 1)
    writeFileSync(p, text.slice(0, start) + '## Retrieval probes\n\nAsk the judge what the limit is.\n' + text.slice(end))
    assert.throws(() => buildInputs({ repo: dir, scenarios: [id], smoke: true, generations: 1 }), /gives no probe rows/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

// ---------------------------------------------------------------------------------------------------------------
// The scoring amendment of 2026-12-26 (eval-protocol.md sections 3 and 6): a scenario may hold any number of probes and
// no distractor at all, and a probe score is a share.

const NOTE = '> Not shown to any writing arm.\n\n'

function scenarioText(nProbes, distractors) {
  const rows = Array.from({ length: nProbes }, (_, i) => '| Question ' + (i + 1) + '? | Answer ' + (i + 1) + ' |')
  return ['## The ask', '', 'Write it.', '', '## What you know', '', '- A fact.', '',
    '## Retrieval probes', '', NOTE + ['| Question | Expected |', '|---|---|'].concat(rows).join('\n'), '',
    '## Distractors', '', NOTE + distractors.map((d) => '- ' + d).join('\n')].join('\n')
}

// A copy of the build's inputs whose acceptance-criteria-001 is the given text.
function withScenario(text, fn) {
  const dir = mkdtempSync(join(tmpdir(), 'share-'))
  try {
    const id = 'acceptance-criteria-001'
    for (const f of ['evals/harness/control-prompt.md', 'evals/harness/treatment-prompt.md', 'templates/acceptance-criteria/acceptance-criteria_template-full.md', 'templates/acceptance-criteria/acceptance-criteria_guide.md', 'evals/rubrics/acceptance-criteria.md']) {
      mkdirSync(dirname(join(dir, f)), { recursive: true })
      writeFileSync(join(dir, f), readFileSync(join(REPO, f), 'utf8'))
    }
    mkdirSync(join(dir, 'evals/scenarios'), { recursive: true })
    writeFileSync(join(dir, 'evals/scenarios/' + id + '.md'), text)
    return fn(() => buildInputs({ repo: dir, scenarios: [id], smoke: true, generations: 1 }).scenarios[0])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

// The same copy, committed, because buildRun records the commit it builds from.
async function withScenarioAsync(text, fn) {
  const dir = mkdtempSync(join(tmpdir(), 'share-run-'))
  try {
    for (const f of ['evals/harness/control-prompt.md', 'evals/harness/treatment-prompt.md', 'templates/acceptance-criteria/acceptance-criteria_template-full.md', 'templates/acceptance-criteria/acceptance-criteria_guide.md', 'evals/rubrics/acceptance-criteria.md']) {
      mkdirSync(dirname(join(dir, f)), { recursive: true })
      writeFileSync(join(dir, f), readFileSync(join(REPO, f), 'utf8'))
    }
    mkdirSync(join(dir, 'evals/scenarios'), { recursive: true })
    writeFileSync(join(dir, 'evals/scenarios/acceptance-criteria-001.md'), text)
    const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false'].concat(a), { cwd: dir, stdio: 'pipe' })
    git('init', '-q')
    git('add', '-A')
    git('commit', '-q', '-m', 'fixture')
    return await fn(dir)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('A3: the build counts each scenario\'s probes and distractors, and the judge is told that probe count', () => {
  for (const s of INPUTS.scenarios) {
    const parsed = lib.parseScenario(read('evals/scenarios/' + s.id + '.md'), s.id)
    assert.equal(s.probes, lib.probeRows(parsed).length, s.id)
    assert.equal(s.distractors, lib.distractorLines(parsed).length, s.id)
  }
  const head = (n) => lib.judgeHead({ type: 'prd', rubric: 'R', scenario: 'S', probes: n, distractors: 1 })
  assert.ok(head(2).indexOf("how many of the scenario's 2 probes you could answer correctly FROM THAT DOCUMENT ALONE") >= 0)
  assert.ok(head(5).indexOf("how many of the scenario's 5 probes you could answer correctly FROM THAT DOCUMENT ALONE") >= 0)
  assert.ok(head(2).indexOf('five probes') < 0)
  for (const bad of [undefined, 0, -1, 2.5, '3']) assert.throws(() => head(bad), /probe count/, String(bad))
})

test('A3: a judge\'s schema and the answer check both stop at the scenario\'s own probe count', () => {
  const of = (n) => lib.scoreSchema(['A', 'B'], n).properties.artifacts.items.properties.probesAnswered
  assert.equal(of(2).maximum, 2)
  assert.equal(of(5).maximum, 5)
  assert.match(of(2).description, /of the 2 probes/)
  const v = { artifacts: [{ label: 'A', rubricMean: 3, heldOutMean: 3, probesAnswered: 3, overall: 3, notes: 'n' }], strongest: 'A', rationale: 'r' }
  assert.equal(lib.verdictProblem(v, ['A'], 3), null)
  assert.match(lib.verdictProblem(v, ['A'], 2), /probe count/)
  for (const bad of [undefined, 0, 2.5]) {
    assert.throws(() => lib.scoreSchema(['A'], bad), /probe count/, String(bad))
    assert.throws(() => lib.verdictProblem(v, ['A'], bad), /probe count/, String(bad))
  }
})

test('A2: a scenario with no distractor sends judges no distractor section and no instruction about one', () => {
  const none = lib.parseScenario(scenarioText(2, []), 'none')
  const some = lib.parseScenario(scenarioText(2, ['A stray fact.']), 'some')
  assert.ok(!/distractor/i.test(lib.judgeScenario(none)))
  assert.ok(lib.judgeScenario(some).indexOf('- A stray fact.') >= 0)
  const head = (parsed) => lib.judgeHead({ type: 'prd', rubric: 'R', scenario: lib.judgeScenario(parsed), probes: 2, distractors: lib.distractorLines(parsed).length })
  assert.ok(!/distractor/i.test(head(none)), 'the head still speaks of distractors')
  assert.ok(!/Penalise it/.test(head(none)))
  assert.match(head(some), /contains DISTRACTOR facts/)
  // Apart from the section and the instruction, the two heads are the same.
  const strip = (h) => h.replace(/\n\n## Distractors[\s\S]*?(?=\n===== END SCENARIO)/, '').replace(/The scenario contains DISTRACTOR[^\n]*\n\n/, '')
  assert.equal(strip(head(some)), head(none))
  assert.throws(() => lib.judgeHead({ type: 'prd', rubric: 'R', scenario: 'S', probes: 2 }), /distractor count/)
})

test('A2: the build accepts an empty distractor list, and refuses a line it would drop or a probe row it would skip', () => {
  withScenario(scenarioText(3, []), (build) => {
    const s = build()
    assert.deepEqual([s.probes, s.distractors], [3, 0])
    assert.ok(!/distractor/i.test(s.judgeScenario))
  })
  // A distractor in another list style would be read as none, and the judge would never be told of it.
  withScenario(scenarioText(3, []) + '* A stray fact.\n', (build) => assert.throws(build, /Distractors section holds a line/))
  // The count now reaches the judge, so a table row the parser skips would tell the judge a wrong number.
  withScenario(scenarioText(3, ['x']).replace('| Question 3? |', ' | Question 3? |'), (build) => assert.throws(build, /flush-left table row/))
  withScenario(scenarioText(3, ['x']).replace('| Question 3? |', '| -5 C or lower triggers what? |'), (build) => assert.throws(build, /holds 3 rows and the parser read 2/))
})

test('A1: rows carry the probes asked, and every probe number in the summary is a share', async () => {
  const run = async (n) => withScenarioAsync(scenarioText(n, []), async (dir) => {
    const built = buildRun({ smoke: true, repo: dir })
    return dryRun(built.script, {
      agent: async (prompt, opts) => {
        if (!opts.schema || !opts.schema.properties.artifacts) return undefined
        const item = opts.schema.properties.artifacts.items.properties
        assert.equal(item.probesAnswered.maximum, n)
        const labels = item.label.enum
        return { artifacts: labels.map((l) => ({ label: l, rubricMean: 3, heldOutMean: 3, probesAnswered: 1, overall: 3, notes: 'n' })), strongest: labels[0], rationale: 'r' }
      },
    })
  })
  const { result } = await run(2)
  assert.equal(result.summary.complete, true, JSON.stringify(result.meta.problems))
  assert.ok(result.rows.every((r) => r.probes === 1 && r.probesAsked === 2))
  assert.equal(result.summary.byArm.Tplus.probeShare, 0.5)
  assert.ok(!('probes' in result.summary.byArm.Tplus), 'a raw count average is still reported')
  assert.equal(result.summary.gaps.matched.probeGap, 0)
  assert.equal(result.summary.perScenario['acceptance-criteria-001'].probesAsked, 2)
  assert.equal(result.summary.perScenario['acceptance-criteria-001'].distractors, 0)
})

test('A1: probeShare divides by the probes asked and refuses a row that cannot give a share', () => {
  assert.equal(lib.probeShare({ probes: 1, probesAsked: 2 }), 0.5)
  assert.equal(lib.probeShare({ probes: 0, probesAsked: 4 }), 0)
  for (const bad of [{ probes: 1 }, { probes: 3, probesAsked: 2 }, { probes: -1, probesAsked: 2 }, { probes: 1, probesAsked: 0 }, { probes: '1', probesAsked: 2 }]) {
    assert.throws(() => lib.probeShare(bad), /probe/, JSON.stringify(bad))
  }
})

test('AC-9: a run given args stops', async () => {
  const built = buildRun({ smoke: true })
  const s = stubs()
  const fn = new AsyncFunction(...RUNTIME_GLOBALS, bodyOf(built.script))
  await assert.rejects(fn(s.agent, s.parallel, s.pipeline, () => {}, () => {}, { scenarios: ['prd-001'] }, undefined), /takes no args/)
})

// ---------------------------------------------------------------------------------------------------------------
// Supporting functions

test('the judge order shows each position equally often across two drafts', () => {
  const first = { T: 0, C: 0 }
  for (const gen of [1, 2]) for (const seat of [1, 2, 3]) first[lib.judgeOrder(['T', 'C'], seat, gen)[0]] += 1
  assert.deepEqual(first, { T: 3, C: 3 })
  const three = { T: 0, C: 0, H: 0 }
  for (const seat of [1, 2, 3]) three[lib.judgeOrder(['T', 'C', 'H'], seat, 1)[0]] += 1
  assert.deepEqual(three, { T: 1, C: 1, H: 1 })
})

test('verdictProblem accepts a clean verdict and names each defect', () => {
  const ok = { artifacts: [{ label: 'A', rubricMean: 1, heldOutMean: 5, probesAnswered: 0, overall: 2.5, notes: 'thin' }, { label: 'B', rubricMean: 4, heldOutMean: 4, probesAnswered: 5, overall: 4, notes: 'solid' }], strongest: 'B', rationale: 'B states the metric.' }
  const withArt = (i, patch) => Object.assign({}, ok, { artifacts: ok.artifacts.map((a, j) => (j === i ? Object.assign({}, a, patch) : a)) })
  assert.equal(lib.verdictProblem(ok, ['A', 'B'], 5), null)
  assert.match(lib.verdictProblem(Object.assign({}, ok, { artifacts: ok.artifacts.slice(0, 1) }), ['A', 'B'], 5), /scored 1 of 2/)
  assert.match(lib.verdictProblem(withArt(1, { label: 'D' }), ['A', 'B'], 5), /unknown label/)
  assert.match(lib.verdictProblem(withArt(1, { overall: 6 }), ['A', 'B'], 5), /out of range/)
  assert.match(lib.verdictProblem(withArt(1, { probesAnswered: 2.5 }), ['A', 'B'], 5), /probe count/)
  assert.match(lib.verdictProblem(withArt(0, { notes: '  ' }), ['A', 'B'], 5), /no notes for A/)
  assert.match(lib.verdictProblem(Object.assign({}, ok, { artifacts: [null, ok.artifacts[1]] }), ['A', 'B'], 5), /not an object/)
  assert.match(lib.verdictProblem(Object.assign({}, ok, { strongest: 'Z' }), ['A', 'B'], 5), /strongest names "Z"/)
  assert.match(lib.verdictProblem(Object.assign({}, ok, { rationale: '' }), ['A', 'B'], 5), /no rationale/)
  assert.match(lib.verdictProblem(null, ['A'], 5), /no artifacts/)
  const schema = lib.scoreSchema(['A', 'B'], 5)
  assert.deepEqual(schema.properties.strongest.enum, ['A', 'B'])
  assert.equal(schema.properties.rationale.minLength, 1)
  assert.equal(schema.properties.artifacts.items.properties.notes.minLength, 1)
})

test('sha256Hex matches node crypto on ASCII, multi-byte text and every padding boundary', () => {
  const samples = ['', 'abc', 'caf\u00e9 \u2014 \u{1F600}', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'x'.repeat(1000), read('evals/harness/control-prompt.md')]
  for (const s of samples) assert.equal(lib.sha256Hex(s), nodeSha(s), 'length ' + s.length)
})

test('the roster names every agent once, and the smoke roster is eleven agents', () => {
  const full = lib.rosterFor(lib.SCENARIO_BANK, 2)
  assert.equal(full.length, 115)
  assert.equal(full.filter((e) => e.role === 'writer').length, 42)
  assert.equal(full.filter((e) => e.role === 'judge').length, 72)
  const smoke = lib.rosterFor(lib.selectScenarios(['acceptance-criteria-001']), 1)
  assert.equal(smoke.length, 11)
  assert.throws(() => lib.selectScenarios(['nope']), /unknown scenario/)
})

// ---------------------------------------------------------------------------------------------------------------
// AC-12: the collision check

test('AC-12: the collision check flags exactly the listed pairs on today\'s bank', () => {
  // Each flagged pair must match exactly one listed entry, and each listed entry exactly one flagged pair. A count
  // alone would pass if one listed pair stopped firing while an unrelated one started.
  const matched = []
  for (const s of lib.SCENARIO_BANK) {
    const parsed = lib.parseScenario(read('evals/scenarios/' + s.id + '.md'), s.id)
    assert.deepEqual(lib.unlistedCollisions(parsed, s.id), [], s.id + ' has an unlisted collision')
    for (const c of lib.findCollisions(parsed)) {
      const hits = lib.LISTED_COLLISIONS
        .map((r, i) => (r.scenario === s.id && c.probe.indexOf(r.probe) === 0 && c.distractor.indexOf(r.distractor) === 0 ? i : -1))
        .filter((i) => i >= 0)
      assert.equal(hits.length, 1, s.id + ' / ' + c.probe.slice(0, 40) + ' matches ' + hits.length + ' listed entries')
      matched.push(hits[0])
    }
  }
  assert.deepEqual(matched.sort((a, b) => a - b), lib.LISTED_COLLISIONS.map((_, i) => i))
})

test('AC-12: a new collision fails', () => {
  const parsed = lib.parseScenario([
    '## The ask', '', 'a', '', '## What you know', '', '- b', '',
    '## Retrieval probes', '', '| Question | Expected |', '|---|---|', '| Which warehouse system handles cold storage? | The Fresno cold storage warehouse system |', '',
    '## Distractors', '', '- The Fresno cold storage warehouse system was upgraded last year',
  ].join('\n'), 'synthetic')
  assert.equal(lib.unlistedCollisions(parsed, 'synthetic').length, 1)
})

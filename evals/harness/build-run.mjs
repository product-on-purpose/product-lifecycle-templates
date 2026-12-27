#!/usr/bin/env node
// what-it-is:   the build step for the efficacy eval harness, version 2
// what-it-does: reads every input once, cuts each file down to what its role is sent, and writes a
//               self-contained run script, its roster, and a build record with a SHA-256 of every input
// why:          a Workflow script cannot read files, so version 1 told agents to read them, and writers could
//               open the answer key. Building the inputs into the script is what makes that impossible.
// used-by:      evals/harness/run-eval.mjs (calls buildRun), evals/harness/eval-harness.test.mjs
//
// Usage: node evals/harness/build-run.mjs [--scenarios id,id] [--generations N] [--word-cap N] [--smoke] [--out DIR]
// Writes, under DIR (default evals/harness/build/): output-eval.run.workflow.mjs, roster.json, build.json.
// Building twice from the same tree writes identical bytes: nothing time-dependent goes into any output.

import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as lib from './eval-lib.mjs'
import * as rlib from './review-lib.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const REPO = resolve(HERE, '..', '..')
export const DEFAULT_OUT = join(HERE, 'build')
export const DEFAULT_WORD_CAP = 900
export const SMOKE_SCENARIO = 'acceptance-criteria-001'

const LIB_START = '// ===== BUILD-INSERTED: LIB ====='
const LIB_END = '// ===== END BUILD-INSERTED: LIB ====='
const IN_START = '// ===== BUILD-INSERTED: INPUTS ====='
const IN_END = '// ===== END BUILD-INSERTED: INPUTS ====='

export function sha256(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex')
}

function rel(p) {
  return relative(REPO, p).split('\\').join('/')
}

// Read a file as UTF-8 with LF endings, and record its digest under its repository path.
function reader(repo, digests, readText) {
  const readOne = readText || ((abs) => readFileSync(abs, 'utf8'))
  return (p) => {
    const abs = resolve(repo, p)
    const text = lib.normalizeEol(readOne(abs))
    digests[relative(repo, abs).split('\\').join('/')] = sha256(text)
    return text
  }
}

function git(repo, argv) {
  try {
    return execFileSync('git', argv, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return null
  }
}

// A file as one commit holds it, untrimmed, or null when git cannot show it.
function gitBlob(repo, commit, path) {
  if (!commit) return null
  try {
    return execFileSync('git', ['show', commit + ':' + path], { cwd: repo, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] })
  } catch {
    return null
  }
}

// Replace the region between two marker lines, keeping the markers.
function replaceRegion(source, start, end, body) {
  const a = source.indexOf(start)
  const b = source.indexOf(end)
  if (a < 0 || b < 0 || b < a) throw new Error('harness is missing its "' + start + '" region')
  return source.slice(0, a + start.length) + '\n' + body + '\n' + source.slice(b)
}

// The library, made pasteable: "export" comes off each top-level declaration. It must hold no backtick and no
// import, which the build refuses rather than repairs.
export function inlineLib(libSource, name) {
  const file = name || 'eval-lib.mjs'
  const text = lib.normalizeEol(libSource)
  if (text.indexOf('`') >= 0) throw new Error(file + ' holds a backtick, which the run script must not')
  if (/^import\s/m.test(text)) throw new Error(file + ' holds an import, which a Workflow script cannot run')
  return text.replace(/^export (const|function|let|class) /gm, '$1 ')
}

// JSON for embedding in a script: a backtick and the two line-separator characters are escaped, so the data
// cannot be read as anything but one string literal per value.
export function embedJson(value) {
  return JSON.stringify(value)
    .replace(/`/g, '\\u0060')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

// The probe section reaches judges whole, but lib.probeRows reads only lines that open with a pipe. A section with
// no table would send judges no probes, and a table written without outer pipes would reach judges unread. The
// build refuses both: the section must give at least one probe row and hold exactly one divider row, a line of
// pipes, colons, dashes and spaces only. This lives here, not in eval-lib.mjs, because the library is inlined into
// the run script, and a change there would change every built script.
export function checkProbeSection(parsed, id) {
  const rows = lib.probeRows(parsed)
  if (!rows.length) throw new Error('scenario ' + id + ': the probe section gives no probe rows')
  const lines = parsed['Retrieval probes'].split('\n')
  const dividers = lines.filter((l) => l.indexOf('|') >= 0 && l.indexOf('-') >= 0 && /^[\s|:-]+$/.test(l)).length
  if (dividers !== 1) throw new Error('scenario ' + id + ': the probe section holds ' + dividers + ' table divider rows, not one')
  return rows
}

// A distractor is a line that opens with "- " at the margin. Any other line but the section's quoted note would be read
// as no distractor, and in a scenario with no other the judge would be told nothing about it. So the build refuses one.
export function checkDistractorSection(parsed, id) {
  for (const l of parsed['Distractors'].split('\n')) {
    if (l.trim() !== '' && !/^>/.test(l) && !/^- \S/.test(l)) {
      throw new Error('scenario ' + id + ': the Distractors section holds a line that is neither its note nor a "- " item, so it would be dropped')
    }
  }
  return lib.distractorLines(parsed)
}

export function buildInputs(opts) {
  const repo = opts.repo || REPO
  const digests = {}
  const read = reader(repo, digests)
  const scenarios = lib.selectScenarios(opts.scenarios || null)
  if (!scenarios.length) throw new Error('no scenarios selected')
  // A supplied value is validated, never replaced: "--generations 0" or a typo must stop the build, not quietly
  // become the default.
  const generations = opts.generations === undefined ? 2 : opts.generations
  const wordCap = opts.wordCap === undefined ? DEFAULT_WORD_CAP : opts.wordCap
  if (!Number.isInteger(generations) || generations < 1) throw new Error('generations must be a positive integer')
  if (!Number.isInteger(wordCap) || wordCap < 200) throw new Error('word cap must be an integer of at least 200')
  if (!opts.smoke) {
    // A two-draft panel balances its order only over a pair of drafts (lib.judgeOrder).
    if (generations % 2 !== 0) throw new Error('a measured run needs an even number of drafts; only a smoke run may use an odd one')
    // Writers are told 900 words (lib.LENGTH_RULE). A different cap would cut drafts the writers were not warned of.
    if (wordCap !== DEFAULT_WORD_CAP) throw new Error('a measured run uses a word cap of ' + DEFAULT_WORD_CAP + ', the length writers are told')
  }

  const control = read('evals/harness/control-prompt.md')
  const treatment = read('evals/harness/treatment-prompt.md')
  const types = {}
  for (const type of [...new Set(scenarios.map((s) => s.type))].sort()) {
    const controlInstruction = lib.armInstruction(control, type)
    const treatmentInstruction = lib.armInstruction(treatment, type)
    if (lib.instructionBullets(controlInstruction) !== lib.instructionBullets(treatmentInstruction)) {
      throw new Error('the control and treatment instructions no longer share one bullet block')
    }
    types[type] = {
      template: read('templates/' + type + '/' + type + '_template-full.md'),
      guide: read('templates/' + type + '/' + type + '_guide.md'),
      rubric: lib.judgeRubric(read('evals/rubrics/' + type + '.md')),
      controlInstruction: controlInstruction,
      treatmentInstruction: treatmentInstruction,
    }
  }
  const built = scenarios.map((s) => {
    const parsed = lib.parseScenario(read('evals/scenarios/' + s.id + '.md'), s.id)
    // The judge's prompt, schema and share all use this count, so a row the parser skips would put a wrong number in
    // each. The stricter table check refuses such a row.
    const probes = checkProbeSection(parsed, s.id).length
    checkProbeColumns(parsed, s.id, probes)
    const distractors = checkDistractorSection(parsed, s.id).length
    const brief = lib.writerBrief(parsed)
    return {
      id: s.id,
      type: s.type,
      hollow: s.hollow,
      brief: brief,
      judgeScenario: lib.judgeScenario(parsed),
      probes: probes,
      distractors: distractors,
      names: [...lib.briefNames(brief)].sort(),
    }
  })
  const sortedDigests = {}
  for (const k of Object.keys(digests).sort()) sortedDigests[k] = digests[k]
  return {
    harnessVersion: lib.HARNESS_VERSION,
    generations: generations,
    wordCap: wordCap,
    scenarios: built,
    types: types,
    digests: sortedDigests,
  }
}

export function buildRun(opts) {
  const o = Object.assign({}, opts || {})
  if (o.smoke) {
    // A smoke run is one fixed shape. A supplied option that disagrees with it is refused, not overwritten, so
    // "--smoke --generations 0" stops rather than quietly becoming one draft.
    if (o.generations !== undefined && o.generations !== 1) throw new Error('a smoke run uses one draft per arm; drop --generations')
    if (o.scenarios !== undefined && o.scenarios !== null && !(o.scenarios.length === 1 && o.scenarios[0] === SMOKE_SCENARIO)) {
      throw new Error('a smoke run uses ' + SMOKE_SCENARIO + ' only; drop --scenarios')
    }
    o.scenarios = [SMOKE_SCENARIO]
    o.generations = 1
  }
  const repo = o.repo || REPO
  const inputs = buildInputs(o)
  const commit = git(repo, ['rev-parse', 'HEAD'])
  const status = git(repo, ['status', '--porcelain'])
  inputs.build = {
    commit: commit,
    clean: status === '',
    smoke: Boolean(o.smoke),
    scenarios: inputs.scenarios.map((s) => s.id),
    generations: inputs.generations,
    wordCap: inputs.wordCap,
  }

  const libSource = readFileSync(join(HERE, 'eval-lib.mjs'), 'utf8')
  const harnessSource = lib.normalizeEol(readFileSync(join(HERE, 'output-eval.workflow.mjs'), 'utf8'))
  let script = replaceRegion(harnessSource, LIB_START, LIB_END, inlineLib(libSource).trim())
  script = replaceRegion(script, IN_START, IN_END, 'const INPUTS = ' + embedJson(inputs))
  assertRunBytes(script)

  const roster = lib.rosterFor(inputs.scenarios, inputs.generations)
  const expected = expectedPrompts(inputs)
  const record = {
    harnessVersion: lib.HARNESS_VERSION,
    script: 'output-eval.run.workflow.mjs',
    scriptSha256: sha256(script),
    libSha256: sha256(lib.normalizeEol(libSource)),
    harnessSha256: sha256(harnessSource),
    policySha256: sha256(lib.normalizeEol(readFileSync(join(HERE, 'launch.json'), 'utf8'))),
    build: inputs.build,
    inputDigests: inputs.digests,
    rosterSize: roster.length,
    preflightPromptSha256: expected.preflight,
    judgeArtifactMark: lib.ARTIFACT_MARK,
    writerPromptHashes: expected.writers,
    judgeHeadHashes: expected.judgeHeads,
    judgeSchemas: expected.judgeSchemas,
    expectedRowKeys: lib.expectedRowKeys(inputs.scenarios, inputs.generations),
  }
  return { script: script, roster: roster, record: record }
}

// What each agent should be sent, computed here from the inputs rather than read back from the run. The run reports
// a hash of every prompt it sends, but a run that wired the wrong brief into a prompt would report that prompt's
// hash faithfully. The transcript check compares each agent's task with these. A judge's prompt ends in the drafts,
// which exist only at run time, so its head (everything before the first artifact) is what is fixed here.
export function expectedPrompts(inputs) {
  const writers = {}
  const judgeHeads = {}
  const judgeSchemas = {}
  for (const s of inputs.scenarios) {
    const t = inputs.types[s.type]
    for (let gen = 1; gen <= inputs.generations; gen++) {
      for (const arm of lib.armsFor(s)) {
        writers[lib.writerLabel(gen, arm, s.id)] = sha256(lib.writerPrompt(arm, {
          type: s.type,
          brief: s.brief,
          template: t.template,
          guide: t.guide,
          controlInstruction: t.controlInstruction,
          treatmentInstruction: t.treatmentInstruction,
          gen: gen,
          generations: inputs.generations,
        }))
      }
    }
    judgeHeads[s.id] = sha256(lib.judgeHead({ type: s.type, rubric: t.rubric, scenario: s.judgeScenario, probes: s.probes, distractors: s.distractors }))
  }
  // A judge's answer schema lists its panel's labels and stops at its scenario's probe count, so judges do not all share
  // one. The check compares each judge's with this, and never with another judge's.
  for (const e of lib.rosterFor(inputs.scenarios, inputs.generations)) {
    if (e.role !== 'judge') continue
    const s = inputs.scenarios.find((x) => x.id === e.scenario)
    const panel = lib.sessionArms(s, lib.SESSIONS.find((x) => x.id === e.session))
    judgeSchemas[e.label] = lib.scoreSchema(lib.LABELS.slice(0, panel.length), s.probes)
  }
  return { preflight: sha256(lib.PREFLIGHT_PROMPT), writers: writers, judgeHeads: judgeHeads, judgeSchemas: judgeSchemas }
}

// ---------------------------------------------------------------------------------------------------------------
// The review build: a third run kind, docs/internal/eval-blind-review-plan.md. It shares the readers and the byte
// checks above and touches nothing an eval build reads, so an eval build's bytes do not move.

const REVIEW_IN_START = '// ===== BUILD-INSERTED: REVIEW LIB ====='
const REVIEW_IN_END = '// ===== END BUILD-INSERTED: REVIEW LIB ====='

// Each reviewer's whole prompt, assembled by code from three files: the catalog, the scenario and nothing else.
// What a reviewer must never see is refused here, after assembly, so a later edit to a scenario file cannot slip
// a key past the build: an Expected cell, the distractor note, or the word itself.
// A reviewer is sent the question column and the build refuses the Expected column, so each column must be the one
// its heading names. probeRows reads cell one as the question whatever the heading says, so a table whose headings and
// values were both swapped would send the key and refuse the question. The header must be exactly this, and every row
// must hold exactly two cells, both filled. The rows are counted here with a strict divider test, a line of pipes,
// colons, dashes and spaces only. The shared parser skips any row whose first cell starts with a minus sign, so a
// question such as "-5 C or lower triggers which action?" would leave the ballot, and the two counts then disagree.
export const PROBE_HEADER = '| Question | Expected |'

export function checkProbeColumns(parsed, id, nProbes) {
  // The shared parser reads only lines that open with a pipe at the margin, so an indented row, or one written
  // without its opening pipe, would leave the ballot. The section holds only its note, blank lines and the table.
  for (const l of parsed['Retrieval probes'].split('\n')) {
    // A quoted table row is a note to both parsers, so a blockquoted table's probes would leave the ballot with the
    // two counts still agreeing (Codex R4). No scenario in the bank quotes a table.
    if (/^>\s*\|/.test(l)) {
      throw new Error('scenario ' + id + ': the probe section holds a note line that opens a table row, so the shared parser would skip its probe')
    }
    if (l.trim() !== '' && !/^>/.test(l) && !/^\|/.test(l)) {
      throw new Error('scenario ' + id + ': a line of the probe section is neither its note nor a flush-left table row, so the shared parser would skip it')
    }
  }
  const lines = parsed['Retrieval probes'].split('\n').filter((l) => /^\|/.test(l))
  if (lines[0] !== PROBE_HEADER) throw new Error('scenario ' + id + ': the probe table does not open with the header ' + PROBE_HEADER)
  const rows = lines.slice(1).filter((l) => !/^[\s|:-]+$/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
  for (const r of rows) {
    if (r.length !== 2 || !r[0] || !r[1]) throw new Error('scenario ' + id + ': a probe row does not hold exactly a question and an expected answer')
  }
  if (rows.length !== nProbes) throw new Error('scenario ' + id + ': the probe table holds ' + rows.length + ' rows and the parser read ' + nProbes)
}

// The note every scenario's Distractors section opens with. No reviewer or checker is sent it.
const DISTRACTOR_NOTE = 'Not shown to any writing arm'

// A checker is sent the keys and must be: its prompt holds each Expected cell. It must hold no distractor, so it
// holds neither the Distractors section's note nor the word. Checked after assembly, as a reviewer prompt is.
export function assertCheckerPrompt(prompt, probes, id) {
  for (const r of probes) {
    if (prompt.indexOf('   Scored as correct: ' + r.expected) < 0) throw new Error('scenario ' + id + ': a checker prompt does not hold an Expected cell')
  }
  if (/distractor/i.test(prompt)) throw new Error('scenario ' + id + ': a checker prompt holds the word "distractor"')
  if (prompt.indexOf(DISTRACTOR_NOTE) >= 0) throw new Error('scenario ' + id + ': a checker prompt holds the distractor note')
}

export function buildReviewInputs(opts) {
  const o = opts || {}
  const repo = o.repo || REPO
  const digests = {}
  const read = reader(repo, digests, o.readText)
  const catalog = read(rlib.CATALOG_PATH)
  const scenarios = lib.SCENARIO_BANK.map((s) => {
    const parsed = lib.parseScenario(read('evals/scenarios/' + s.id + '.md'), s.id)
    const probes = checkProbeSection(parsed, s.id)
    checkProbeColumns(parsed, s.id, probes.length)
    // Rule R2 reads a vote on one fact as a vote on a distractor. One held by two facts has no single fact to vote on.
    if (rlib.distractorMap(parsed).some((d) => d.place === 'shared')) throw new Error('scenario ' + s.id + ': a distractor is held by more than one fact')
    const facts = rlib.briefFacts(parsed)
    const c = rlib.catalogEntry(catalog, s.type)
    const prompt = rlib.reviewPrompt({
      schema: c.schema,
      entry: c.entry,
      brief: lib.writerBrief(parsed),
      questions: probes.map((r) => r.question),
      facts: facts,
    })
    for (const r of probes) {
      // Anywhere in the prompt, in any form: an Expected cell quoted inside the brief is as much a key as a table cell.
      if (prompt.indexOf(r.expected) >= 0) throw new Error('scenario ' + s.id + ': a reviewer prompt holds an Expected cell')
    }
    if (/distractor/i.test(prompt)) throw new Error('scenario ' + s.id + ': a reviewer prompt holds the word "distractor"')
    if (prompt.indexOf(DISTRACTOR_NOTE) >= 0) throw new Error('scenario ' + s.id + ': a reviewer prompt holds the distractor note')
    // The key check (plan section 3.7): the writer brief and each probe's question and key, and nothing else.
    const checkPrompt = rlib.checkPrompt({ brief: lib.writerBrief(parsed), keyed: probes })
    assertCheckerPrompt(checkPrompt, probes, s.id)
    return { id: s.id, type: s.type, prompt: prompt, checkPrompt: checkPrompt, questions: probes.length, facts: facts.length }
  })
  const sortedDigests = {}
  for (const k of Object.keys(digests).sort()) sortedDigests[k] = digests[k]
  // The report admits a run only when its raw rows hold a digest for each of these files, so the two lists are one.
  if (Object.keys(sortedDigests).join(',') !== rlib.reviewInputPaths(lib.SCENARIO_BANK).join(',')) throw new Error('the review build read other files than its input list names')
  return { kind: rlib.REVIEW_KIND, harnessVersion: lib.HARNESS_VERSION, scenarios: scenarios, digests: sortedDigests }
}

// A review takes no eval option. Each one is refused by name rather than ignored, so "--review --smoke" stops.
const EVAL_ONLY = ['scenarios', 'generations', 'wordCap', 'smoke']

export function buildReview(opts) {
  const o = opts || {}
  for (const k of EVAL_ONLY) {
    if (o[k] !== undefined && o[k] !== null && o[k] !== false) throw new Error('a review run takes no ' + k + ' option; it reviews every scenario in the bank')
  }
  const repo = o.repo || REPO
  const inputs = buildReviewInputs(o)
  const commit = git(repo, ['rev-parse', 'HEAD'])
  const status = git(repo, ['status', '--porcelain'])
  // A clean status read after the inputs does not show a file edited while the build read it and restored since. So
  // each input's digest is held to the committed file's too, and the launcher refuses a build where one differs.
  const inputsCommitted = Object.keys(inputs.digests).every((p) => {
    const blob = gitBlob(repo, commit, p)
    return blob !== null && sha256(lib.normalizeEol(blob)) === inputs.digests[p]
  })
  const libSource = readFileSync(join(HERE, 'eval-lib.mjs'), 'utf8')
  const reviewLibSource = readFileSync(join(HERE, 'review-lib.mjs'), 'utf8')
  // The two libraries' digests ride in the script's inputs, so they reach the raw rows. The report applies its rules
  // with the libraries it imports, and admits a run only when those still hash as the ballot's build recorded.
  inputs.build = {
    commit: commit,
    clean: status === '',
    inputsCommitted: inputsCommitted,
    kind: rlib.REVIEW_KIND,
    scenarios: inputs.scenarios.map((s) => s.id),
    libSha256: sha256(lib.normalizeEol(libSource)),
    reviewLibSha256: sha256(lib.normalizeEol(reviewLibSource)),
  }

  const harnessSource = lib.normalizeEol(readFileSync(join(HERE, 'review.workflow.mjs'), 'utf8'))
  let script = replaceRegion(harnessSource, LIB_START, LIB_END, inlineLib(libSource).trim())
  script = replaceRegion(script, REVIEW_IN_START, REVIEW_IN_END, inlineLib(reviewLibSource, 'review-lib.mjs').trim())
  script = replaceRegion(script, IN_START, IN_END, 'const INPUTS = ' + embedJson(inputs))
  assertRunBytes(script)

  const roster = rlib.reviewRoster(inputs.scenarios.map((s) => s.id), lib.JUDGE_SEATS, { label: lib.PREFLIGHT_LABEL, model: lib.PREFLIGHT_MODEL })
  const reviewerPromptHashes = {}
  const checkerPromptHashes = {}
  for (const e of roster) {
    const s = inputs.scenarios.find((x) => x.id === e.scenario)
    if (e.role === rlib.REVIEW_ROLE) reviewerPromptHashes[e.label] = sha256(s.prompt)
    if (e.role === rlib.CHECK_ROLE) checkerPromptHashes[e.label] = sha256(s.checkPrompt)
  }
  const record = {
    kind: rlib.REVIEW_KIND,
    harnessVersion: lib.HARNESS_VERSION,
    script: rlib.REVIEW_SCRIPT,
    scriptSha256: sha256(script),
    libSha256: sha256(lib.normalizeEol(libSource)),
    reviewLibSha256: sha256(lib.normalizeEol(reviewLibSource)),
    harnessSha256: sha256(harnessSource),
    policySha256: sha256(lib.normalizeEol(readFileSync(join(HERE, 'launch.json'), 'utf8'))),
    build: inputs.build,
    inputDigests: inputs.digests,
    rosterSize: roster.length,
    preflightPromptSha256: sha256(lib.PREFLIGHT_PROMPT),
    reviewerPromptHashes: reviewerPromptHashes,
    // Each scenario's answer schema, as the script offers it. Its lengths differ by scenario, so the check sets the
    // schema aside when it compares reviewers' tool definitions and holds each reviewer to its own scenario's here.
    reviewSchemas: Object.fromEntries(inputs.scenarios.map((s) => [s.id, rlib.reviewSchema(s.questions, s.facts)])),
    expectedRowKeys: roster.filter((e) => e.role === rlib.REVIEW_ROLE).map(rlib.reviewRowKey).sort(),
    // The key check's half (plan section 3.7), held as the reviewers' is. A checker's rows go in a list of their own,
    // checks, because they share the reviewers' scenario|seat keys.
    checkerPromptHashes: checkerPromptHashes,
    checkSchemas: Object.fromEntries(inputs.scenarios.map((s) => [s.id, rlib.checkSchema(s.questions)])),
    expectedCheckKeys: roster.filter((e) => e.role === rlib.CHECK_ROLE).map(rlib.reviewRowKey).sort(),
  }
  return { script: script, roster: roster, record: record, inputs: inputs }
}

// The bytes a Workflow runtime will load: UTF-8, LF only, no byte-order mark.
export function assertRunBytes(script) {
  if (script.charCodeAt(0) === 0xfeff) throw new Error('built script starts with a byte-order mark')
  if (script.indexOf('\r') >= 0) throw new Error('built script holds a carriage return')
  const bytes = Buffer.from(script, 'utf8')
  if (bytes.toString('utf8') !== script) throw new Error('built script does not round-trip as UTF-8')
}

export function writeBuild(result, outDir) {
  const dir = outDir || DEFAULT_OUT
  mkdirSync(dir, { recursive: true })
  const scriptPath = join(dir, result.record.script)
  writeFileSync(scriptPath, result.script, 'utf8')
  writeFileSync(join(dir, 'roster.json'), JSON.stringify(result.roster, null, 2) + '\n', 'utf8')
  writeFileSync(join(dir, 'build.json'), JSON.stringify(result.record, null, 2) + '\n', 'utf8')
  return scriptPath
}

// A whole number written in digits, or a usage error. Number('') is 0 and Number('12abc') is NaN, so neither is
// trusted to signal a typo.
export function strictInt(flag, value) {
  if (typeof value !== 'string' || !/^[0-9]+$/.test(value)) throw new Error(flag + ' needs a whole number, not ' + JSON.stringify(value))
  // A number past 2^53 rounds on conversion, so it would be validated as a different value from the one typed.
  if (!Number.isSafeInteger(Number(value))) throw new Error(flag + ' is too large: ' + value)
  return Number(value)
}

export function parseBuildArgs(argv) {
  const opts = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--smoke') opts.smoke = true
    else if (a === '--scenarios') opts.scenarios = argv[++i].split(',').map((s) => s.trim()).filter(Boolean)
    else if (a === '--generations') opts.generations = strictInt(a, argv[++i])
    else if (a === '--word-cap') opts.wordCap = strictInt(a, argv[++i])
    else if (a === '--out') opts.out = resolve(argv[++i])
    else if (a === '--help' || a === '-h') opts.help = true
    else throw new Error('unknown argument: ' + a)
  }
  return opts
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  try {
    const opts = parseBuildArgs(process.argv.slice(2))
    if (opts.help) {
      console.log('Usage: node evals/harness/build-run.mjs [--scenarios id,id] [--generations N] [--word-cap N] [--smoke] [--out DIR]')
      process.exit(0)
    }
    const result = buildRun(opts)
    const path = writeBuild(result, opts.out)
    console.log('built ' + rel(path) + ' (' + result.record.rosterSize + ' agents, sha256 ' + result.record.scriptSha256.slice(0, 12) + ')')
    if (!result.record.build.clean) console.log('note: the working tree has uncommitted changes; only a smoke run may launch from it')
  } catch (e) {
    console.error('FAIL: ' + e.message)
    process.exit(1)
  }
}

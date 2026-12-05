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
function reader(repo, digests) {
  return (p) => {
    const abs = resolve(repo, p)
    const text = lib.normalizeEol(readFileSync(abs, 'utf8'))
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

// Replace the region between two marker lines, keeping the markers.
function replaceRegion(source, start, end, body) {
  const a = source.indexOf(start)
  const b = source.indexOf(end)
  if (a < 0 || b < 0 || b < a) throw new Error('harness is missing its "' + start + '" region')
  return source.slice(0, a + start.length) + '\n' + body + '\n' + source.slice(b)
}

// The library, made pasteable: "export" comes off each top-level declaration. It must hold no backtick and no
// import, which the build refuses rather than repairs.
export function inlineLib(libSource) {
  const text = lib.normalizeEol(libSource)
  if (text.indexOf('`') >= 0) throw new Error('eval-lib.mjs holds a backtick, which the run script must not')
  if (/^import\s/m.test(text)) throw new Error('eval-lib.mjs holds an import, which a Workflow script cannot run')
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
    checkProbeSection(parsed, s.id)
    const brief = lib.writerBrief(parsed)
    return {
      id: s.id,
      type: s.type,
      hollow: s.hollow,
      brief: brief,
      judgeScenario: lib.judgeScenario(parsed),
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
    judgeHeads[s.id] = sha256(lib.judgeHead({ type: s.type, rubric: t.rubric, scenario: s.judgeScenario }))
  }
  return { preflight: sha256(lib.PREFLIGHT_PROMPT), writers: writers, judgeHeads: judgeHeads }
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

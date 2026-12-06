#!/usr/bin/env node
// what-it-is:   the launcher for an efficacy eval run on harness version 2
// what-it-does: builds the run script, starts a headless Claude Code session in an empty folder with the advisor,
//               user settings, instruction files, auto-memory, MCP servers, skills and parent-session variables
//               switched off, waits for it, runs the
//               transcript check, and writes the raw rows, the check report and a provenance record together
// why:          the 2026-09-03 and 2026-10-23 runs were launched by hand from a working session, and every agent
//               inherited that session: its instructions, its advisor, its account and its last message. A run
//               is only as clean as the session that starts it, so one command now starts it the same way each time.
// used-by:      the maintainer, by hand; evals/harness/run-eval.test.mjs
//
// Usage:
//   node evals/harness/run-eval.mjs --out NAME [--smoke] [--scenarios id,id] [--generations N] [--word-cap N]
//                                   [--timeout-minutes N] [--claude PATH] [--python PATH]
//   node evals/harness/run-eval.mjs --out NAME --review [--timeout-minutes N] [--claude PATH] [--python PATH]
// NAME is the results prefix, for example 2027-01-15_two-scenario. A measured run writes NAME_raw.json,
// NAME_check.json and NAME_provenance.json into evals/results/. A smoke run writes the same three files into
// _local/eval-runs/NAME/, because it tests the launcher and measures nothing. A review run, which checks the
// scenarios' keys with blind reviewers (docs/internal/eval-blind-review-plan.md), writes them into evals/reviews/.
// Every kind puts the session and workflow ids, and the check's private report, only into _local/eval-runs/, which
// git ignores: they are handles to this machine's transcripts and mean nothing anywhere else.
//
// It refuses: a name that is malformed or already used; a working tree with uncommitted changes, unless --smoke;
// an eval option given with --review; and any run but a smoke run or a review run while
// evals/harness/launch.json does not say "provisional": false. Once the build
// succeeds, the name is reserved by creating its ids file, and it stays used even if the launch then fails: a void
// run still writes its provenance, so the attempt is on record.
// Exit status: 0 when the run completed and its transcript check passed, 1 otherwise, 2 on a usage error.
// See docs/internal/eval-harness-fix-plan.md section 3.3.

import { createHash, randomUUID } from 'node:crypto'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildReview, buildRun, writeBuild, strictInt, REPO } from './build-run.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const AGENTS_FILE = join(HERE, 'eval-agents.json')
export const LAUNCH_FILE = join(HERE, 'launch.json')
export const CHECK_TOOL = join(REPO, 'tools', 'check-eval-run.py')
export const LAUNCH_MODEL = 'sonnet'
// The switches the session starts with. The advisor switch is the only control that removes the advisor (plan
// section 1). The other two keep the maintainer's CLAUDE.md, rule files and auto-memory out of the launching session,
// which the first smoke attempt, on 2026-12-04, showed it otherwise loads despite --setting-sources project. Both
// names come from the installed CLI, not its documentation, so each run's parent transcript has to show them work.
export const SESSION_SWITCHES = {
  CLAUDE_CODE_DISABLE_ADVISOR_TOOL: '1',
  CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1',
  CLAUDE_CODE_DISABLE_CLAUDE_MDS: '1',
}
export const DEFAULT_TIMEOUT_MINUTES = 480
const NAME_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}_[a-z0-9][a-z0-9-]*$/

function sha256Bytes(buf) {
  return createHash('sha256').update(buf).digest('hex')
}

export function parseArgs(argv) {
  const o = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(a + ' needs a value')
      return argv[++i]
    }
    if (a === '--out') o.name = next()
    else if (a === '--smoke') o.smoke = true
    else if (a === '--review') o.review = true
    else if (a === '--scenarios') o.scenarios = next().split(',').map((s) => s.trim()).filter(Boolean)
    else if (a === '--generations') o.generations = strictInt(a, next())
    else if (a === '--word-cap') o.wordCap = strictInt(a, next())
    else if (a === '--timeout-minutes') o.timeoutMinutes = strictInt(a, next())
    else if (a === '--claude') o.claude = next()
    else if (a === '--python') o.python = next()
    else if (a === '--help' || a === '-h') o.help = true
    else throw new Error('unknown argument: ' + a)
  }
  return o
}

// The launching session's arguments. Each one switches off a channel that reached agents in an earlier run, and the
// plan's section 3.3 says which. The session id is chosen here, so the session can be found without parsing output.
// --tools sets which tools exist in the session and --allowedTools which may run without asking. The session needs
// Read to exist, because the Workflow tool refuses a script path in a session that cannot call Read; the first smoke
// attempt, on 2026-12-04, failed on exactly that. Only Workflow is allowed without asking, and the transcript check
// fails a launching session that calls anything but Workflow, so Read is present and never used.
export function claudeArgs(sessionId) {
  return [
    '-p',
    '--output-format', 'json',
    '--session-id', sessionId,
    '--model', LAUNCH_MODEL,
    '--agents', AGENTS_FILE,
    '--setting-sources', 'project',
    '--strict-mcp-config',
    '--disable-slash-commands',
    '--tools', 'Workflow,Read',
    '--allowedTools', 'Workflow',
    '--system-prompt-snapshot', 'on',
  ]
}

// The environment the session starts with: the caller's, minus every variable a parent Claude Code session sets and
// every variable that would choose the model or the endpoint. A launch from inside a working session would otherwise
// pass on its account, its session id, its proxy and its model overrides. Names are matched without regard to case,
// as Windows reads them. Only names are recorded, never values.
const DROP = [
  /^CLAUDE/i,
  /^MCP_/i,
  /^ANTHROPIC_BASE_URL$/i,
  /^ANTHROPIC_MODEL$/i,
  /^ANTHROPIC_SMALL_FAST_MODEL$/i,
  /^ANTHROPIC_DEFAULT_/i,
  /^ANTHROPIC_CUSTOM_HEADERS$/i,
]

export function cleanEnv(env) {
  const out = {}
  const removed = []
  // The value of a removed variable that names an email is kept in memory, never written, so the raw rows can be
  // scanned for it before they are published. Only a value holding "@" counts: a flag such as "true" is no address,
  // and scanning for it voided a clean run.
  const secrets = []
  for (const k of Object.keys(env)) {
    if (k.toUpperCase() !== 'CLAUDE_CONFIG_DIR' && DROP.some((re) => re.test(k))) {
      removed.push(k)
      if (/EMAIL/i.test(k) && typeof env[k] === 'string' && env[k].length >= 4 && env[k].indexOf('@') >= 0) secrets.push(env[k])
    } else out[k] = env[k]
  }
  Object.assign(out, SESSION_SWITCHES)
  return { env: out, removed: removed.sort(), secrets: secrets }
}

// Every folder for the session's id, under any project folder, because the project folder's name is derived from
// the working directory and is not worth predicting. More than one is a problem, not a choice.
export function findSessionDirs(configDir, sessionId) {
  const projects = join(configDir, 'projects')
  if (!existsSync(projects)) return []
  const found = []
  for (const d of readdirSync(projects)) {
    const p = join(projects, d, sessionId)
    if (existsSync(join(p, 'workflows')) || existsSync(join(p, 'subagents'))) found.push(p)
  }
  return found
}

// True when dir is root or a folder under it. Outside means the relative path's first part is the parent folder
// itself, not a folder named like "..cache", or that the path is absolute, as across Windows drives. The paths are
// compared as written and again after links are resolved, so a junction or a symbolic link that leads into the
// checkout counts as inside. A path that cannot be resolved, because it does not exist, is judged as written.
function under(root, dir) {
  const rel = relative(root, dir)
  return rel === '' || (rel.split(/[\\/]/)[0] !== '..' && !isAbsolute(rel))
}

export function isInside(root, dir) {
  if (under(resolve(root), resolve(dir))) return true
  try {
    return under(realpathSync.native(root), realpathSync.native(dir))
  } catch {
    return false
  }
}

// A session that refuses its one tool call ends without a session folder, because no workflow or agent ran. Its
// own transcript still exists, so the launcher can say the session ran and started nothing.
export function findTranscripts(configDir, sessionId) {
  const projects = join(configDir, 'projects')
  if (!existsSync(projects)) return 0
  return readdirSync(projects).filter((d) => existsSync(join(projects, d, sessionId + '.jsonl'))).length
}

// The result subtypes the headless CLI can print: its result schema in CLI 2.1.329 lists success and these four
// errors. The tools are the two the session is offered. Anything else is recorded only as a placeholder.
export const RESULT_SUBTYPES = ['success', 'error_during_execution', 'error_max_turns', 'error_max_budget_usd', 'error_max_structured_output_retries']
const SESSION_TOOLS = ['Workflow', 'Read']

// How the session says it ended, kept to enumerated values. Its result text can quote the run or a local path, so
// it stays out, and so does any subtype or tool name off the lists above.
export function sessionSummary(out) {
  const o = out && typeof out === 'object' && !Array.isArray(out) ? out : {}
  const denials = Array.isArray(o.permission_denials) ? o.permission_denials : null
  return {
    subtype: o.subtype === undefined || o.subtype === null ? null : RESULT_SUBTYPES.includes(o.subtype) ? o.subtype : 'unrecognised',
    isError: typeof o.is_error === 'boolean' ? o.is_error : null,
    numTurns: Number.isSafeInteger(o.num_turns) && o.num_turns >= 0 ? o.num_turns : null,
    permissionDenials: denials ? denials.length : null,
    deniedTools: denials ? [...new Set(denials.map((d) => (d && SESSION_TOOLS.includes(d.tool_name) ? d.tool_name : 'another tool')))].sort() : null,
  }
}

// The names of the variables the launcher removed, for the public record. A name not shaped like an ordinary
// variable name, which could carry an address or a path, is counted instead of shown.
export function publicEnvNames(names) {
  const shown = names.filter((n) => /^[A-Z][A-Z0-9_]{0,63}$/.test(n))
  const hidden = names.length - shown.length
  return hidden ? shown.concat([hidden + ' other name' + (hidden === 1 ? '' : 's')]) : shown
}

// The CLI's version number alone, never the rest of what --version prints. The number must open the text, as it
// does in "2.1.329 (Claude Code)": a number found later could be part of a path.
export function publicVersion(text) {
  const m = typeof text === 'string' ? text.match(/^\s*(\d+\.\d+\.\d+)(?![\d.])/) : null
  return m ? m[1] : null
}

// Every string a parsed JSON value holds, keys included. The raw rows are scanned in this form as well as in their
// serialized text, because serializing escapes a quote or a backslash, and an escaped string no longer matches.
function stringsOf(value, out) {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) for (const v of value) stringsOf(v, out)
  else if (value && typeof value === 'object') {
    for (const k of Object.keys(value)) {
      out.push(k)
      stringsOf(value[k], out)
    }
  }
  return out
}

// True unless the policy says, in so many words, "provisional": false. A policy that loses the key fails closed.
export function policyProvisional(launch) {
  return !launch || launch.provisional !== false
}

function defaultDeps(o) {
  const python = o.python || process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3')
  const claude = o.claude || 'claude'
  return {
    repo: REPO,
    resultsDir: join(REPO, 'evals', 'results'),
    reviewsDir: join(REPO, 'evals', 'reviews'),
    localDir: join(REPO, '_local', 'eval-runs'),
    buildRoot: join(HERE, 'build'),
    configDir: process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'),
    env: process.env,
    makeCwd: () => mkdtempSync(join(tmpdir(), 'plt-eval-')),
    buildReview: buildReview,
    gitStatus: () => {
      try {
        return execFileSync('git', ['status', '--porcelain'], { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
      } catch {
        return null
      }
    },
    claudeVersion: () => {
      try {
        return execFileSync(claude, ['--version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
      } catch {
        return null
      }
    },
    spawnClaude: (args, opts) => spawnSync(claude, args, {
      cwd: opts.cwd,
      env: opts.env,
      input: opts.input,
      timeout: opts.timeout,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      windowsHide: true,
    }),
    runCheck: (argv) => spawnSync(python, [CHECK_TOOL].concat(argv), { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }),
    now: () => new Date().toISOString(),
    log: (line) => console.log(line),
  }
}

export function plan(o, deps) {
  if (!o.name || !NAME_RE.test(o.name)) throw new Error('--out needs a name like 2027-01-15_two-scenario')
  // Eight hours is both the default and the ceiling, and zero would switch the timeout off.
  if (o.timeoutMinutes !== undefined && (!Number.isSafeInteger(o.timeoutMinutes) || o.timeoutMinutes < 1 || o.timeoutMinutes > DEFAULT_TIMEOUT_MINUTES)) {
    throw new Error('--timeout-minutes must be a whole number from 1 to ' + DEFAULT_TIMEOUT_MINUTES)
  }
  // A review run measures nothing and reviews every scenario, so it takes none of an eval run's options. Each is
  // refused by name rather than ignored.
  if (o.review) {
    for (const [k, flag] of [['smoke', '--smoke'], ['scenarios', '--scenarios'], ['generations', '--generations'], ['wordCap', '--word-cap']]) {
      if (o[k] !== undefined) throw new Error('a review run takes no ' + flag + ' option')
    }
  }
  const launch = deps.launch || JSON.parse(readFileSync(LAUNCH_FILE, 'utf8'))
  // While the policy is provisional, a smoke run or a review run may launch, and nothing else. A review run is not a
  // measured run, and the transcript check judges a review build as final whatever the flag says, so every format
  // difference the provisional policy would record fails it instead. This exemption is decision D1 in
  // docs/internal/eval-blind-review-plan.md.
  if (policyProvisional(launch) && !o.smoke && !o.review) {
    throw new Error('the launch policy in launch.json is provisional; only a smoke run or a review run may launch until a reviewed smoke run has set it')
  }
  // This launcher only starts headless sessions, which relay the launch sentence to no agent. A policy that expects
  // a relay describes some other launch, and one typo from 0 to 1 would otherwise demand it.
  if (launch.relayedRequests !== 0) throw new Error('the launch policy must expect no relayed request for a headless launch')
  const status = deps.gitStatus()
  if (status === null) throw new Error('cannot read git status')
  if (status !== '' && !o.smoke) throw new Error('the working tree has uncommitted changes; commit them, or launch a smoke run')
  const outDir = o.smoke ? join(deps.localDir, o.name) : o.review ? deps.reviewsDir : deps.resultsDir
  const files = {
    raw: join(outDir, o.name + '_raw.json'),
    check: join(outDir, o.name + '_check.json'),
    provenance: join(outDir, o.name + '_provenance.json'),
    ids: join(deps.localDir, o.name + '_ids.json'),
    localCheck: join(deps.localDir, o.name + '_check-local.json'),
    // The raw rows wait here, on this machine, until the check passes and a scan finds nothing private in them.
    rawStaged: join(deps.localDir, o.name + '_raw-staged.json'),
  }
  for (const f of Object.values(files)) {
    if (existsSync(f)) throw new Error('an output of that name already exists: ' + o.name)
  }
  return { launch: launch, outDir: outDir, files: files, buildDir: join(deps.buildRoot, o.name) }
}

// The name is taken by creating its ids file exclusively, so two launches under one name cannot both proceed.
function reserve(path, body) {
  mkdirSync(dirname(path), { recursive: true })
  try {
    writeFileSync(path, JSON.stringify(body, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' })
  } catch (e) {
    if (e.code === 'EEXIST') throw new Error('an output of that name already exists: ' + body.name)
    throw e
  }
}

function readRecord(path) {
  try {
    return { record: JSON.parse(readFileSync(path, 'utf8')) }
  } catch (e) {
    return { error: e.code || 'unreadable' }
  }
}

export function runEval(o, depsIn) {
  const deps = Object.assign(defaultDeps(o), depsIn || {})
  const p = plan(o, deps)
  // The build runs first, so a bad option stops here with nothing reserved and nothing written to the results.
  const built = o.review
    ? deps.buildReview({ repo: deps.repo })
    : buildRun({ smoke: o.smoke, scenarios: o.scenarios, generations: o.generations, wordCap: o.wordCap, repo: deps.repo })
  // The status check in plan() ran before the build read its inputs, so a file changed in between would reach the
  // reviewers. The review build records what it saw, and a ballot read from uncommitted files is not launched.
  if (o.review && !(built.record.build && built.record.build.clean === true)) {
    throw new Error('the review build read a working tree with uncommitted changes; commit them, then launch again')
  }
  if (o.review && built.record.build.inputsCommitted !== true) {
    throw new Error('the review build read inputs that differ from the commit it names; launch again from an unchanged tree')
  }
  reserve(p.files.ids, { name: o.name, reservedAt: deps.now() })

  const problems = []
  const state = { sessionId: null, workflowId: null, sessionDir: null, cwd: null, built: built, env: null, args: null, out: {}, record: null, rawSha: null, checkPassed: false }
  try {
    writeBuild(state.built, p.buildDir)
    deps.log('built ' + state.built.record.rosterSize + ' agents, script sha256 ' + state.built.record.scriptSha256.slice(0, 12))

    // An empty folder outside the repository is the session's working directory: nothing in it names the library.
    state.cwd = deps.makeCwd()
    if (readdirSync(state.cwd).length) throw new Error('the session folder is not empty')
    // A temp folder set inside the checkout would put the session in the repository, where it can find the library.
    if (isInside(deps.repo, state.cwd)) throw Object.assign(new Error('the session folder is inside the repository'), { code: 'ECWDINREPO' })
    writeFileSync(join(state.cwd, p.launch.scriptName), state.built.script, 'utf8')

    state.sessionId = randomUUID()
    state.args = claudeArgs(state.sessionId)
    state.env = cleanEnv(deps.env)
    // The ids go on disk before the launch, so a crash or a timeout still leaves the way to the transcripts.
    writeIds(p.files.ids, o.name, state)
    deps.log('launching a headless session; this takes as long as the run')
    const timeout = (o.timeoutMinutes === undefined ? DEFAULT_TIMEOUT_MINUTES : o.timeoutMinutes) * 60 * 1000
    const res = deps.spawnClaude(state.args, { cwd: state.cwd, env: state.env.env, input: p.launch.launchSentence, timeout: timeout })
    // Valid JSON is not enough: "null" or a bare number parses, and reading a field from it would throw. Nothing
    // printed at all is no result either.
    let out = null
    try {
      out = JSON.parse(res.stdout && res.stdout.trim() ? res.stdout : 'null')
    } catch {
      out = null
    }
    if (out && typeof out === 'object' && !Array.isArray(out)) {
      state.out = out
      // A pass needs the session's own word that it ended well. An empty object, or an error subtype, is not that.
      if (out.subtype !== 'success' || out.is_error !== false) problems.push('the session did not report a successful end')
    } else problems.push('the session printed no readable result')
    if (res.error && res.error.code === 'ETIMEDOUT') problems.push('the session timed out')
    else if (res.error) problems.push('the session could not start (' + (res.error.code || 'error') + ')')
    if (res.status !== 0) problems.push('the session exited with status ' + res.status)
    if (state.out.session_id && state.out.session_id !== state.sessionId) problems.push('the session reports a different id than it was given')

    const dirs = findSessionDirs(deps.configDir, state.sessionId)
    if (dirs.length !== 1) {
      if (dirs.length) problems.push('more than one session folder has the launched id')
      else if (findTranscripts(deps.configDir, state.sessionId)) problems.push('the session left a transcript but no workflow or agent folder')
      else problems.push('no session folder or transcript was found for the launched session')
    } else {
      state.sessionDir = dirs[0]
      const wfDir = join(state.sessionDir, 'workflows')
      const records = existsSync(wfDir) ? readdirSync(wfDir).filter((f) => /^wf_.*\.json$/.test(f)) : []
      if (records.length !== 1) {
        problems.push('the session holds ' + records.length + ' workflow records, not one')
      } else {
        state.workflowId = records[0].replace(/\.json$/, '')
        const read = readRecord(join(wfDir, records[0]))
        if (read.error) problems.push('the workflow record cannot be read (' + read.error + ')')
        // "null" or a bare number parses as JSON. Reading a field from it would throw before the check could run.
        else if (!read.record || typeof read.record !== 'object' || Array.isArray(read.record)) problems.push('the workflow record is not a JSON object')
        else {
          state.record = read.record
          if (!state.record.result) problems.push('the session ended before its workflow finished: its record holds no result')
        }
      }
    }

    mkdirSync(p.outDir, { recursive: true })
    let rawText = null
    if (state.record && state.record.result) {
      rawText = JSON.stringify(state.record.result, null, 2) + '\n'
      writeFileSync(p.files.rawStaged, rawText, 'utf8')
      state.rawSha = sha256Bytes(Buffer.from(rawText, 'utf8'))
    }

    if (state.sessionDir) {
      const argv = [state.sessionDir, '--build', p.buildDir, '--json', p.files.check, '--local-json', p.files.localCheck]
      if (state.workflowId) argv.push('--workflow', state.workflowId)
      if (state.rawSha) argv.push('--raw', p.files.rawStaged)
      const chk = deps.runCheck(argv)
      if (chk.stdout) deps.log(chk.stdout.trimEnd())
      if (chk.error) problems.push('the transcript check could not run (' + (chk.error.code || 'error') + ')')
      state.checkPassed = chk.status === 0
      if (!state.checkPassed) problems.push('the transcript check failed')
      // The agents' ids, from the local report the check wrote, join the strings the raw rows must not hold. A report
      // that cannot be read leaves the scan without them, so the rows are not published.
      const local = readRecord(p.files.localCheck)
      const ids = local.record && local.record.private && local.record.private.agentIds
      if (ids && typeof ids === 'object' && !Array.isArray(ids)) state.agentIds = Object.values(ids).filter((v) => typeof v === 'string')
      else {
        state.agentIds = []
        problems.push('the local check report holds no readable agent ids, so the raw results cannot be scanned for them')
      }
    }

    // The raw rows are published only from a run that passed, and only when they name nothing from this machine.
    // Judges write free-text notes, and a note could repeat a path or an id an agent saw.
    if (rawText !== null && state.checkPassed && problems.length === 0) {
      // Case is ignored, because a Windows path names the same folder in any case. The rows are scanned as written
      // and as the strings they parse to.
      const haystacks = [rawText].concat(stringsOf(state.record.result, [])).map((t) => t.toLowerCase())
      const leaks = privateStrings(state, deps).filter((s) => haystacks.some((h) => h.includes(s.toLowerCase())))
      if (leaks.length) problems.push('the raw results hold a path or id from this machine, so they stay local')
      else writeFileSync(p.files.raw, rawText, 'utf8')
    }
  } catch (e) {
    problems.push('the launcher stopped: ' + (e.code || 'error'))
    deps.log('launcher error: ' + e.message)
  } finally {
    mkdirSync(p.outDir, { recursive: true })
    const verdict = problems.length === 0 && state.checkPassed ? 'pass' : 'void'
    const provenance = provenanceOf(o, p, deps, state, problems, verdict)
    writeFileSync(p.files.provenance, JSON.stringify(provenance, null, 2) + '\n', 'utf8')
    writeIds(p.files.ids, o.name, state)
    state.result = { verdict: verdict, problems: problems, files: p.files, provenance: provenance }
  }
  return state.result
}

// The strings from this machine and this session that must never reach a public file, in each form a JSON file
// could hold them: as written, with forward slashes, with each backslash escaped, and escaped as a JSON string.
export function privateStrings(state, deps) {
  const out = new Set()
  // The checkout's own path counts too: no agent should have seen it, so a raw file that holds it stays local. So
  // do the agents' ids, which the local check report holds, and any removed variable's email value.
  const extra = (state.agentIds || []).concat(state.env && state.env.secrets ? state.env.secrets : [])
  for (const s of [state.sessionId, state.workflowId, state.cwd, state.sessionDir, deps.configDir, deps.home || homedir(), deps.repo].concat(extra)) {
    if (!s || String(s).length < 4) continue
    const v = String(s)
    out.add(v)
    out.add(v.split('\\').join('/'))
    out.add(v.split('\\').join('\\\\'))
    out.add(JSON.stringify(v).slice(1, -1))
  }
  return Array.from(out)
}

function writeIds(path, name, state) {
  writeFileSync(path, JSON.stringify({ name: name, sessionId: state.sessionId, workflowId: state.workflowId, sessionDir: state.sessionDir, sessionCwd: state.cwd }, null, 2) + '\n', 'utf8')
}

// The public record of how the run was launched. It holds hashes of the session and workflow ids, never the ids,
// and problem codes, never error messages, because a message can carry a path from this machine.
function provenanceOf(o, p, deps, state, problems, verdict) {
  const built = state.built
  const flags = (state.args || []).map((a) => (a === state.sessionId ? '<session id>' : a === AGENTS_FILE ? 'evals/harness/eval-agents.json' : a))
  const record = {
    name: o.name,
    verdict: verdict,
    problems: problems,
    harnessVersion: built ? built.record.harnessVersion : null,
    build: built ? built.record.build : null,
    cli: publicVersion(deps.claudeVersion()),
    launchModel: LAUNCH_MODEL,
    launchFlags: flags,
    launchSentence: p.launch.launchSentence,
    policyProvisional: policyProvisional(p.launch),
    envSet: SESSION_SWITCHES,
    envRemoved: state.env ? publicEnvNames(state.env.removed) : null,
    hashes: {
      script: built ? built.record.scriptSha256 : null,
      lib: built ? built.record.libSha256 : null,
      harness: built ? built.record.harnessSha256 : null,
      policy: built ? built.record.policySha256 : null,
      agentsFile: sha256Bytes(readFileSync(AGENTS_FILE)),
      launchFile: sha256Bytes(readFileSync(LAUNCH_FILE)),
      checkTool: sha256Bytes(readFileSync(CHECK_TOOL)),
      inputs: built ? built.record.inputDigests : null,
    },
    sessionIdSha256: state.sessionId ? sha256Bytes(Buffer.from(state.sessionId, 'utf8')) : null,
    workflowIdSha256: state.workflowId ? sha256Bytes(Buffer.from(state.workflowId, 'utf8')) : null,
    rawSha256: state.rawSha,
    rows: state.record && state.record.result && Array.isArray(state.record.result.rows) ? state.record.result.rows.length : null,
    reportedCostUsd: state.out && typeof state.out.total_cost_usd === 'number' ? state.out.total_cost_usd : null,
    session: sessionSummary(state.out),
    finishedAt: deps.now(),
  }
  // A review run says so, names its second library, and counts the checkers' rows, which it returns in a list of
  // their own (docs/internal/eval-blind-review-plan.md section 3.7). An eval run's record keeps its shape.
  if (built && built.record.kind) {
    record.kind = built.record.kind
    record.hashes.reviewLib = built.record.reviewLibSha256
    record.checks = state.record && state.record.result && Array.isArray(state.record.result.checks) ? state.record.result.checks.length : null
  }
  return record
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  let o
  try {
    o = parseArgs(process.argv.slice(2))
  } catch (e) {
    console.error('usage: ' + e.message)
    process.exit(2)
  }
  if (o.help) {
    console.log('Usage: node evals/harness/run-eval.mjs --out NAME [--smoke] [--scenarios id,id] [--generations N] [--word-cap N] [--timeout-minutes N] [--claude PATH] [--python PATH]')
    console.log('       node evals/harness/run-eval.mjs --out NAME --review [--timeout-minutes N] [--claude PATH] [--python PATH]')
    process.exit(0)
  }
  try {
    const r = runEval(o)
    console.log((r.verdict === 'pass' ? 'PASS' : 'VOID') + '  ' + o.name)
    for (const pr of r.problems) console.log('  ' + pr)
    process.exit(r.verdict === 'pass' ? 0 : 1)
  } catch (e) {
    console.error('FAIL: ' + e.message)
    process.exit(1)
  }
}

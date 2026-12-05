#!/usr/bin/env node
// what-it-is:   the launcher for an efficacy eval run on harness version 2
// what-it-does: builds the run script, starts a headless Claude Code session in an empty folder with the advisor,
//               settings, MCP servers, skills and parent-session variables switched off, waits for it, runs the
//               transcript check, and writes the raw rows, the check report and a provenance record together
// why:          the 2026-09-03 and 2026-10-23 runs were launched by hand from a working session, and every agent
//               inherited that session: its instructions, its advisor, its account and its last message. A run
//               is only as clean as the session that starts it, so one command now starts it the same way each time.
// used-by:      the maintainer, by hand; evals/harness/run-eval.test.mjs
//
// Usage:
//   node evals/harness/run-eval.mjs --out NAME [--smoke] [--scenarios id,id] [--generations N] [--word-cap N]
//                                   [--claude PATH] [--python PATH]
// NAME is the results prefix, for example 2027-01-15_two-scenario. A measured run writes NAME_raw.json,
// NAME_check.json and NAME_provenance.json into evals/results/. A smoke run writes the same three files into
// _local/eval-runs/NAME/, because it tests the launcher and measures nothing. Either way the session and workflow
// ids go only into _local/eval-runs/NAME_ids.json, which git ignores: they are handles to this machine's
// transcripts and mean nothing anywhere else.
//
// It refuses: a name that is malformed or already used; a working tree with uncommitted changes, unless --smoke;
// and any run but a smoke run while evals/harness/launch.json marks the attachment allowlist provisional.
// Exit status: 0 when the run completed and its transcript check passed, 1 otherwise, 2 on a usage error.
// See docs/internal/eval-harness-fix-plan.md section 3.3.

import { createHash, randomUUID } from 'node:crypto'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildRun, writeBuild, REPO } from './build-run.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const AGENTS_FILE = join(HERE, 'eval-agents.json')
export const LAUNCH_FILE = join(HERE, 'launch.json')
export const CHECK_TOOL = join(REPO, 'tools', 'check-eval-run.py')
export const LAUNCH_MODEL = 'sonnet'
export const ADVISOR_OFF = { CLAUDE_CODE_DISABLE_ADVISOR_TOOL: '1' }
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
    else if (a === '--scenarios') o.scenarios = next().split(',').map((s) => s.trim()).filter(Boolean)
    else if (a === '--generations') o.generations = Number(next())
    else if (a === '--word-cap') o.wordCap = Number(next())
    else if (a === '--claude') o.claude = next()
    else if (a === '--python') o.python = next()
    else if (a === '--help' || a === '-h') o.help = true
    else throw new Error('unknown argument: ' + a)
  }
  return o
}

// The launching session's arguments. Each one switches off a channel that reached agents in an earlier run, and the
// plan's section 3.3 says which. The session id is chosen here, so the session can be found without parsing output.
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
    '--allowedTools', 'Workflow',
    '--system-prompt-snapshot', 'on',
  ]
}

// The environment the session starts with: the caller's, minus every variable a parent Claude Code session sets.
// A launch from inside a working session would otherwise pass on its account, its session id and its proxy.
// Only names are recorded, never values.
export function cleanEnv(env) {
  const out = {}
  const removed = []
  for (const k of Object.keys(env)) {
    if (/^CLAUDE/i.test(k) && k !== 'CLAUDE_CONFIG_DIR') removed.push(k)
    else if (k === 'ANTHROPIC_BASE_URL' || /^MCP_/.test(k)) removed.push(k)
    else out[k] = env[k]
  }
  Object.assign(out, ADVISOR_OFF)
  return { env: out, removed: removed.sort() }
}

// The session's folder, found by its id under any project folder, because the project folder's name is derived
// from the working directory and is not worth predicting.
export function findSessionDir(configDir, sessionId) {
  const projects = join(configDir, 'projects')
  if (!existsSync(projects)) return null
  for (const d of readdirSync(projects)) {
    const p = join(projects, d, sessionId)
    if (existsSync(join(p, 'workflows')) || existsSync(join(p, 'subagents'))) return p
  }
  return null
}

function defaultDeps(o) {
  const python = o.python || process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3')
  const claude = o.claude || 'claude'
  return {
    repo: REPO,
    resultsDir: join(REPO, 'evals', 'results'),
    localDir: join(REPO, '_local', 'eval-runs'),
    buildRoot: join(HERE, 'build'),
    configDir: process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'),
    env: process.env,
    makeCwd: () => mkdtempSync(join(tmpdir(), 'plt-eval-')),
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
  const launch = deps.launch || JSON.parse(readFileSync(LAUNCH_FILE, 'utf8'))
  if (launch.attachments && launch.attachments.provisional && !o.smoke) {
    throw new Error('the attachment allowlist in launch.json is provisional; only a smoke run may launch until a smoke run has set it')
  }
  const status = deps.gitStatus()
  if (status === null) throw new Error('cannot read git status')
  if (status !== '' && !o.smoke) throw new Error('the working tree has uncommitted changes; commit them, or launch a smoke run')
  const outDir = o.smoke ? join(deps.localDir, o.name) : deps.resultsDir
  const files = {
    raw: join(outDir, o.name + '_raw.json'),
    check: join(outDir, o.name + '_check.json'),
    provenance: join(outDir, o.name + '_provenance.json'),
    ids: join(deps.localDir, o.name + '_ids.json'),
  }
  for (const f of Object.values(files)) {
    if (existsSync(f)) throw new Error('an output of that name already exists: ' + o.name)
  }
  return { launch: launch, outDir: outDir, files: files, buildDir: join(deps.buildRoot, o.name) }
}

export function runEval(o, depsIn) {
  const deps = Object.assign(defaultDeps(o), depsIn || {})
  const p = plan(o, deps)
  const built = buildRun({ smoke: o.smoke, scenarios: o.scenarios, generations: o.generations, wordCap: o.wordCap, repo: deps.repo })
  writeBuild(built, p.buildDir)
  deps.log('built ' + built.record.rosterSize + ' agents, script sha256 ' + built.record.scriptSha256.slice(0, 12))

  // An empty folder outside the repository is the session's working directory: nothing in it names the library.
  const cwd = deps.makeCwd()
  if (readdirSync(cwd).length) throw new Error('the session folder is not empty')
  writeFileSync(join(cwd, p.launch.scriptName), built.script, 'utf8')

  const sessionId = randomUUID()
  const args = claudeArgs(sessionId)
  const env = cleanEnv(deps.env)
  deps.log('launching a headless session; this takes as long as the run')
  const res = deps.spawnClaude(args, { cwd: cwd, env: env.env, input: p.launch.launchSentence })
  let out = {}
  try {
    out = JSON.parse(res.stdout || '{}')
  } catch {
    out = {}
  }

  const problems = []
  if (res.error) problems.push('the session could not start: ' + res.error.message)
  if (res.status !== 0) problems.push('the session exited with status ' + res.status)
  if (out.session_id && out.session_id !== sessionId) problems.push('the session reports a different id than it was given')
  const sessionDir = findSessionDir(deps.configDir, sessionId)
  let workflowId = null
  let record = null
  if (!sessionDir) {
    problems.push('no session folder was found for the launched session')
  } else {
    const wfDir = join(sessionDir, 'workflows')
    const records = existsSync(wfDir) ? readdirSync(wfDir).filter((f) => /^wf_.*\.json$/.test(f)) : []
    if (records.length !== 1) {
      problems.push('the session holds ' + records.length + ' workflow records, not one')
    } else {
      workflowId = records[0].replace(/\.json$/, '')
      record = JSON.parse(readFileSync(join(wfDir, records[0]), 'utf8'))
      if (!record.result) problems.push('the session ended before its workflow finished: its record holds no result')
    }
  }

  mkdirSync(p.outDir, { recursive: true })
  mkdirSync(dirname(p.files.ids), { recursive: true })
  let rawSha = null
  if (record && record.result) {
    const rawText = JSON.stringify(record.result, null, 2) + '\n'
    writeFileSync(p.files.raw, rawText, 'utf8')
    rawSha = sha256Bytes(Buffer.from(rawText, 'utf8'))
  }

  let checkPassed = false
  if (sessionDir) {
    const argv = [sessionDir, '--build', p.buildDir, '--json', p.files.check]
    if (workflowId) argv.push('--workflow', workflowId)
    if (rawSha) argv.push('--raw', p.files.raw)
    const chk = deps.runCheck(argv)
    if (chk.stdout) deps.log(chk.stdout.trimEnd())
    if (chk.error) problems.push('the transcript check could not run: ' + chk.error.message)
    checkPassed = chk.status === 0
    if (!checkPassed) problems.push('the transcript check failed')
  }

  const verdict = problems.length === 0 && checkPassed ? 'pass' : 'void'
  const flags = args.map((a) => (a === sessionId ? '<session id>' : a === AGENTS_FILE ? 'evals/harness/eval-agents.json' : a))
  const provenance = {
    name: o.name,
    verdict: verdict,
    problems: problems,
    harnessVersion: built.record.harnessVersion,
    build: built.record.build,
    cli: deps.claudeVersion(),
    launchModel: LAUNCH_MODEL,
    launchFlags: flags,
    launchSentence: p.launch.launchSentence,
    envSet: ADVISOR_OFF,
    envRemoved: env.removed,
    hashes: {
      script: built.record.scriptSha256,
      lib: built.record.libSha256,
      harness: built.record.harnessSha256,
      agentsFile: sha256Bytes(readFileSync(AGENTS_FILE)),
      launchFile: sha256Bytes(readFileSync(LAUNCH_FILE)),
      checkTool: sha256Bytes(readFileSync(CHECK_TOOL)),
      inputs: built.record.inputDigests,
    },
    sessionIdSha256: sha256Bytes(Buffer.from(sessionId, 'utf8')),
    workflowIdSha256: workflowId ? sha256Bytes(Buffer.from(workflowId, 'utf8')) : null,
    rawSha256: rawSha,
    rows: record && record.result && Array.isArray(record.result.rows) ? record.result.rows.length : null,
    reportedCostUsd: typeof out.total_cost_usd === 'number' ? out.total_cost_usd : null,
    finishedAt: deps.now(),
  }
  writeFileSync(p.files.provenance, JSON.stringify(provenance, null, 2) + '\n', 'utf8')
  writeFileSync(p.files.ids, JSON.stringify({ name: o.name, sessionId: sessionId, workflowId: workflowId, sessionDir: sessionDir, sessionCwd: cwd }, null, 2) + '\n', 'utf8')
  return { verdict: verdict, problems: problems, files: p.files, provenance: provenance }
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
    console.log('Usage: node evals/harness/run-eval.mjs --out NAME [--smoke] [--scenarios id,id] [--generations N] [--word-cap N] [--claude PATH] [--python PATH]')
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

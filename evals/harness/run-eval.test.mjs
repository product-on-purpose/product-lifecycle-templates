// Tests for the eval launcher (run-eval.mjs) and the version-2 guard in analyze.mjs.
// Run: node --test evals/harness/run-eval.test.mjs
//
// No test here starts a Claude Code session. The launcher takes its session, its check and its folders as injected
// functions, so a fake session can write the files a real one would, and the tests assert what the launcher passes
// in and what it writes out. What only a real run can show is listed in docs/internal/eval-harness-fix-plan.md,
// section 6.

import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { cleanEnv, claudeArgs, plan, runEval, AGENTS_FILE } from './run-eval.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = join(HERE, '..', '..')
const LAUNCH = JSON.parse(readFileSync(join(HERE, 'launch.json'), 'utf8'))
const sha = (text) => createHash('sha256').update(text, 'utf8').digest('hex')

function tempRoot() {
  return mkdtempSync(join(tmpdir(), 'run-eval-test-'))
}

// A fake session: it writes the workflow record a real one would, under a project folder named for nothing in
// particular, and remembers what it was started with.
function fakeSession(root, opts) {
  const calls = []
  const spawnClaude = (args, o) => {
    calls.push({ args: args, opts: o, cwdFiles: readdirSync(o.cwd), script: readFileSync(join(o.cwd, LAUNCH.scriptName), 'utf8') })
    const sessionId = args[args.indexOf('--session-id') + 1]
    if (opts.noSession) return { status: 0, stdout: '{}' }
    const dir = join(root, 'config', 'projects', 'C--somewhere', sessionId, 'workflows')
    mkdirSync(dir, { recursive: true })
    const record = { runId: 'wf_fake', args: null, script: 'x' }
    if (!opts.unfinished) record.result = { summary: { gates: 'stub' }, rows: [{ scenario: 's', arm: 'C' }], meta: { harnessVersion: 2, complete: true } }
    writeFileSync(join(dir, 'wf_fake.json'), JSON.stringify(record), 'utf8')
    return { status: 0, stdout: JSON.stringify({ session_id: sessionId, total_cost_usd: 1.25 }) }
  }
  return { spawnClaude: spawnClaude, calls: calls }
}

function fakeCheck(passes) {
  const calls = []
  return {
    calls: calls,
    runCheck: (argv) => {
      calls.push(argv)
      const out = argv[argv.indexOf('--json') + 1]
      writeFileSync(out, JSON.stringify({ verdict: passes ? 'pass' : 'fail', allowlistProvisional: true }), 'utf8')
      return { status: passes ? 0 : 1, stdout: 'stub check' }
    },
  }
}

function deps(root, extra) {
  return Object.assign({
    resultsDir: join(root, 'results'),
    localDir: join(root, 'local'),
    buildRoot: join(root, 'build'),
    configDir: join(root, 'config'),
    env: { PATH: '/bin', CLAUDECODE: '1', CLAUDE_CODE_USER_EMAIL: 'someone@example.com', CLAUDE_CODE_SESSION_ID: 'parent', ANTHROPIC_BASE_URL: 'http://127.0.0.1:1', MCP_SERVER_X: '1', CLAUDE_CONFIG_DIR: join(root, 'config') },
    makeCwd: () => mkdtempSync(join(root, 'cwd-')),
    gitStatus: () => '',
    claudeVersion: () => '9.9.9 (Claude Code)',
    now: () => '2026-12-04T00:00:00.000Z',
    log: () => {},
  }, extra)
}

test('the launch arguments switch off each channel the plan names', () => {
  const args = claudeArgs('11111111-2222-3333-4444-555555555555')
  const pairs = [['--output-format', 'json'], ['--model', 'sonnet'], ['--agents', AGENTS_FILE], ['--setting-sources', 'project'],
    ['--allowedTools', 'Workflow'], ['--system-prompt-snapshot', 'on'], ['--session-id', '11111111-2222-3333-4444-555555555555']]
  for (const [flag, value] of pairs) assert.equal(args[args.indexOf(flag) + 1], value, flag)
  for (const flag of ['-p', '--strict-mcp-config', '--disable-slash-commands']) assert.ok(args.includes(flag), flag)
})

test('the session environment drops every parent-session variable and turns the advisor off', () => {
  const { env, removed } = cleanEnv({ PATH: 'p', CLAUDECODE: '1', CLAUDE_CODE_USER_EMAIL: 'e', claude_lower: 'x', ANTHROPIC_BASE_URL: 'u', MCP_A: '1', CLAUDE_CONFIG_DIR: 'c', ANTHROPIC_API_KEY: 'k' })
  assert.deepEqual(Object.keys(env).sort(), ['ANTHROPIC_API_KEY', 'CLAUDE_CODE_DISABLE_ADVISOR_TOOL', 'CLAUDE_CONFIG_DIR', 'PATH'])
  assert.equal(env.CLAUDE_CODE_DISABLE_ADVISOR_TOOL, '1')
  assert.deepEqual(removed, ['ANTHROPIC_BASE_URL', 'CLAUDECODE', 'CLAUDE_CODE_USER_EMAIL', 'MCP_A', 'claude_lower'])
})

test('the launcher refuses a bad name, a provisional allowlist, a dirty tree and a used name', () => {
  const root = tempRoot()
  try {
    const d = deps(root)
    assert.throws(() => plan({ name: 'two-scenario', smoke: true }, d), /--out needs a name/)
    assert.throws(() => plan({ name: '2027-01-15_x' }, d), /provisional/)
    const final = JSON.parse(JSON.stringify(LAUNCH))
    final.attachments.provisional = false
    assert.throws(() => plan({ name: '2027-01-15_x' }, deps(root, { launch: final, gitStatus: () => ' M a.md' })), /uncommitted/)
    assert.throws(() => plan({ name: '2027-01-15_x' }, deps(root, { launch: final, gitStatus: () => null })), /git status/)
    mkdirSync(join(root, 'results'), { recursive: true })
    writeFileSync(join(root, 'results', '2027-01-15_x_raw.json'), '{}')
    assert.throws(() => plan({ name: '2027-01-15_x' }, deps(root, { launch: final })), /already exists/)
    assert.doesNotThrow(() => plan({ name: '2027-01-15_y', smoke: true }, deps(root, { gitStatus: () => ' M a.md' })))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a smoke run starts one clean session and writes its three files and the local ids', () => {
  const root = tempRoot()
  try {
    const s = fakeSession(root, {})
    const c = fakeCheck(true)
    const r = runEval({ name: '2027-01-15_smoke', smoke: true }, deps(root, { spawnClaude: s.spawnClaude, runCheck: c.runCheck }))
    assert.equal(r.verdict, 'pass', r.problems.join('; '))
    assert.equal(s.calls.length, 1)
    const call = s.calls[0]
    assert.deepEqual(call.cwdFiles, [LAUNCH.scriptName])
    assert.equal(call.script, readFileSync(join(root, 'build', '2027-01-15_smoke', 'output-eval.run.workflow.mjs'), 'utf8'))
    assert.equal(call.opts.input, LAUNCH.launchSentence)
    assert.equal(call.opts.env.CLAUDE_CODE_DISABLE_ADVISOR_TOOL, '1')
    for (const k of ['CLAUDECODE', 'CLAUDE_CODE_USER_EMAIL', 'CLAUDE_CODE_SESSION_ID', 'ANTHROPIC_BASE_URL', 'MCP_SERVER_X']) {
      assert.equal(call.opts.env[k], undefined, k)
    }
    const sessionId = call.args[call.args.indexOf('--session-id') + 1]

    const outDir = join(root, 'local', '2027-01-15_smoke')
    const raw = readFileSync(join(outDir, '2027-01-15_smoke_raw.json'), 'utf8')
    assert.equal(JSON.parse(raw).meta.harnessVersion, 2)
    assert.ok(existsSync(join(outDir, '2027-01-15_smoke_check.json')))
    const provText = readFileSync(join(outDir, '2027-01-15_smoke_provenance.json'), 'utf8')
    const prov = JSON.parse(provText)
    assert.equal(prov.sessionIdSha256, sha(sessionId))
    assert.equal(prov.workflowIdSha256, sha('wf_fake'))
    assert.equal(prov.rawSha256, sha(raw))
    assert.equal(prov.reportedCostUsd, 1.25)
    assert.equal(prov.build.smoke, true)
    assert.ok(prov.envRemoved.includes('CLAUDE_CODE_USER_EMAIL'))
    // Nothing that identifies this machine or this session goes into the provenance record.
    for (const secret of [sessionId, 'wf_fake', 'someone@example.com', root, root.split('\\').join('/'), 'C--somewhere']) {
      assert.ok(!provText.includes(secret), 'provenance holds ' + secret)
    }
    const ids = JSON.parse(readFileSync(join(root, 'local', '2027-01-15_smoke_ids.json'), 'utf8'))
    assert.equal(ids.sessionId, sessionId)
    assert.equal(ids.workflowId, 'wf_fake')

    const argv = c.calls[0]
    assert.equal(argv[argv.indexOf('--workflow') + 1], 'wf_fake')
    assert.equal(argv[argv.indexOf('--build') + 1], join(root, 'build', '2027-01-15_smoke'))
    assert.ok(argv.includes('--raw'))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a session that ends before its workflow finishes is void and writes no raw rows', () => {
  const root = tempRoot()
  try {
    const s = fakeSession(root, { unfinished: true })
    const r = runEval({ name: '2027-01-15_cut', smoke: true }, deps(root, { spawnClaude: s.spawnClaude, runCheck: fakeCheck(false).runCheck }))
    assert.equal(r.verdict, 'void')
    assert.ok(r.problems.some((p) => /ended before its workflow finished/.test(p)), r.problems.join('; '))
    assert.ok(!existsSync(join(root, 'local', '2027-01-15_cut', '2027-01-15_cut_raw.json')))
    assert.ok(existsSync(join(root, 'local', '2027-01-15_cut', '2027-01-15_cut_provenance.json')))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a session that leaves no folder is void, and a failing check voids a finished run', () => {
  const root = tempRoot()
  try {
    const none = runEval({ name: '2027-01-15_none', smoke: true }, deps(root, { spawnClaude: fakeSession(root, { noSession: true }).spawnClaude, runCheck: fakeCheck(true).runCheck }))
    assert.equal(none.verdict, 'void')
    assert.ok(none.problems.some((p) => /no session folder/.test(p)))
    const failed = runEval({ name: '2027-01-15_fail', smoke: true }, deps(root, { spawnClaude: fakeSession(root, {}).spawnClaude, runCheck: fakeCheck(false).runCheck }))
    assert.equal(failed.verdict, 'void')
    assert.ok(failed.problems.includes('the transcript check failed'))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

// ----- analyze.mjs -----

function analyze(args, cwd) {
  return spawnSync(process.execPath, [join(HERE, 'analyze.mjs')].concat(args), { cwd: cwd || REPO, encoding: 'utf8' })
}

function v2Rows() {
  const rows = []
  for (const scenario of ['a-001', 'a-002']) {
    for (const [arm, session, v] of [['C', 'A', 3], ['T', 'A', 4], ['C', 'B', 3], ['Tplus', 'B', 4]]) {
      rows.push({ scenario: scenario, arm: arm, session: session, rubric: v, heldOut: v, probes: 1, overall: v })
    }
  }
  return { summary: {}, rows: rows, meta: { harnessVersion: 2, complete: true } }
}

test('analyze refuses a version-2 file unless a passing, final check report for those bytes sits beside it', () => {
  const root = tempRoot()
  try {
    const rawPath = join(root, '2027-01-15_x_raw.json')
    const rawText = JSON.stringify(v2Rows(), null, 2) + '\n'
    writeFileSync(rawPath, rawText, 'utf8')
    const report = (o) => writeFileSync(join(root, '2027-01-15_x_check.json'), JSON.stringify(o), 'utf8')

    let r = analyze([rawPath])
    assert.equal(r.status, 1)
    assert.match(r.stderr, /no transcript check report/)

    report({ verdict: 'fail', allowlistProvisional: false, rawSha256: sha(rawText) })
    assert.match(analyze([rawPath]).stderr, /check failed/)
    report({ verdict: 'pass', allowlistProvisional: true, rawSha256: sha(rawText) })
    assert.match(analyze([rawPath]).stderr, /provisional/)
    report({ verdict: 'pass', allowlistProvisional: false, rawSha256: sha('other') })
    assert.match(analyze([rawPath]).stderr, /different raw file/)

    report({ verdict: 'pass', allowlistProvisional: false, rawSha256: sha(rawText) })
    r = analyze([rawPath])
    assert.equal(r.status, 0, r.stderr)
    assert.match(r.stdout, /session A, unmatched treatment/)
    assert.doesNotMatch(r.stdout, /pilot-comparable/)

    // A CRLF checkout of the same file still matches its report.
    writeFileSync(rawPath, rawText.split('\n').join('\r\n'), 'utf8')
    assert.equal(analyze([rawPath]).status, 0)

    const odd = join(root, 'rows.json')
    writeFileSync(odd, rawText, 'utf8')
    assert.match(analyze([odd]).stderr, /must be named NAME_raw.json/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('analyze output on the October file is unchanged (AC-13)', () => {
  // The digest of the output before the version-2 guard was added, run from the repository root.
  const r = analyze(['evals/results/2026-10-23_four-scenario_raw.json'], REPO)
  assert.equal(r.status, 0)
  assert.equal(sha(r.stdout), 'eb0fdd8e636f5e095db2931a50f1456642be17d9606064c8328118df76f454f3')
})

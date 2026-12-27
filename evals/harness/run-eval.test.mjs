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
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { cleanEnv, claudeArgs, isInside, parseArgs, plan, policyProvisional, publicEnvNames, publicVersion, runEval, sessionSummary, AGENTS_FILE, DEFAULT_TIMEOUT_MINUTES, RESULT_SUBTYPES } from './run-eval.mjs'
import { buildReview } from './build-run.mjs'

// A review build as a clean checkout makes it. The launcher refuses one that read uncommitted changes, and these
// tests run in whatever state the working tree is in.
const cleanReviewBuild = (o) => {
  const b = buildReview(o)
  b.record.build.clean = true
  b.record.build.inputsCommitted = true
  return b
}

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = join(HERE, '..', '..')
const LAUNCH = JSON.parse(readFileSync(join(HERE, 'launch.json'), 'utf8'))
// Each test names the policy state it needs, so clearing the flag in launch.json after the smoke run breaks none.
const PROV = Object.assign({}, LAUNCH, { provisional: true })
const FINAL = Object.assign({}, LAUNCH, { provisional: false })
const REVIEWED = ['2026-08-08_matched-rerun_run1', '2026-08-08_matched-rerun_run2', '2026-08-08_pilot',
  '2026-08-21_first-runnable', '2026-09-03_two-scenario', '2026-10-23_four-scenario']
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
    if (opts.timeout) return { status: null, stdout: '', error: Object.assign(new Error('spawnSync claude ETIMEDOUT ' + root), { code: 'ETIMEDOUT' }) }
    if (opts.noSession) return { status: 0, stdout: '{}' }
    if (opts.refused) {
      // The shape of the first 2026-12-04 attempt: the session ran, its one tool call came to nothing, and it left
      // only its own transcript. Its result text quotes a local path, which the provenance must not repeat.
      const project = join(root, 'config', 'projects', 'C--somewhere')
      mkdirSync(project, { recursive: true })
      writeFileSync(join(project, sessionId + '.jsonl'), '{}\n', 'utf8')
      return { status: 0, stdout: JSON.stringify({ type: 'result', subtype: 'success', is_error: false, num_turns: 2, session_id: sessionId,
        result: 'I could not load ' + join(o.cwd, LAUNCH.scriptName), total_cost_usd: 0.08,
        permission_denials: [{ tool_name: 'Workflow', tool_use_id: 'w1', tool_input: { scriptPath: join(o.cwd, LAUNCH.scriptName) } }, { tool_name: 'C:\\odd tool' }] }) }
    }
    for (const project of opts.twoFolders ? ['C--somewhere', 'D--elsewhere'] : ['C--somewhere']) {
      const dir = join(root, 'config', 'projects', project, sessionId, 'workflows')
      mkdirSync(dir, { recursive: true })
      const record = { runId: 'wf_fake', args: null, script: 'x' }
      const note = opts.note !== undefined ? opts.note(o) : opts.leakyNote ? 'see ' + o.cwd : 'fine'
      if (!opts.unfinished) record.result = { summary: { gates: 'stub' }, rows: [{ scenario: 's', arm: 'C', notes: note }], meta: { harnessVersion: 2, complete: true } }
      if (!opts.unfinished && opts.checks) record.result.checks = opts.checks
      writeFileSync(join(dir, 'wf_fake.json'), opts.recordText !== undefined ? opts.recordText : opts.badRecord ? '{"runId": "wf_fake", ' : JSON.stringify(record), 'utf8')
    }
    if (opts.stdout !== undefined) return { status: 0, stdout: opts.stdout }
    // What a headless session prints when it ends well, as smoke-3's session did.
    return { status: 0, stdout: JSON.stringify({ type: 'result', subtype: 'success', is_error: false, session_id: sessionId, total_cost_usd: 1.25 }) }
  }
  return { spawnClaude: spawnClaude, calls: calls }
}

function fakeCheck(passes, agentIds) {
  const calls = []
  return {
    calls: calls,
    runCheck: (argv) => {
      calls.push(argv)
      writeFileSync(argv[argv.indexOf('--json') + 1], JSON.stringify({ verdict: passes ? 'pass' : 'fail', policyProvisional: true }), 'utf8')
      writeFileSync(argv[argv.indexOf('--local-json') + 1], JSON.stringify({ verdict: passes ? 'pass' : 'fail', private: { agentIds: agentIds || {} } }), 'utf8')
      return { status: passes ? 0 : 1, stdout: 'stub check' }
    },
  }
}

function deps(root, extra) {
  return Object.assign({
    launch: PROV,
    home: join(root, 'home'),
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

// Every file a run leaves in the results or local folders, read as text, for the privacy assertions.
function publicFiles(root, name, smoke) {
  const dir = smoke ? join(root, 'local', name) : join(root, 'results')
  return readdirSync(dir).filter((f) => f.startsWith(name)).map((f) => ({ name: f, text: readFileSync(join(dir, f), 'utf8') }))
}

// A private string in each form a JSON file could hold it: as written, with forward slashes, and with each
// backslash escaped, which is how JSON.stringify writes a Windows path.
function forms(s) {
  return [s, s.split('\\').join('/'), s.split('\\').join('\\\\')]
}

test('the launch arguments switch off each channel the plan names', () => {
  const args = claudeArgs('11111111-2222-3333-4444-555555555555')
  const pairs = [['--output-format', 'json'], ['--model', 'sonnet'], ['--agents', AGENTS_FILE], ['--setting-sources', 'project'],
    ['--tools', 'Workflow,Read'], ['--allowedTools', 'Workflow'], ['--system-prompt-snapshot', 'on'], ['--session-id', '11111111-2222-3333-4444-555555555555']]
  for (const [flag, value] of pairs) assert.equal(args[args.indexOf(flag) + 1], value, flag)
  for (const flag of ['-p', '--strict-mcp-config', '--disable-slash-commands']) assert.ok(args.includes(flag), flag)
})

test('the session environment drops every parent-session and model-choosing variable, in any case, and sets the three switches', () => {
  const { env, removed } = cleanEnv({
    PATH: 'p', CLAUDECODE: '1', CLAUDE_CODE_USER_EMAIL: 'e', claude_lower: 'x', ANTHROPIC_BASE_URL: 'u', anthropic_base_url: 'u2',
    MCP_A: '1', mcp_b: '1', Claude_Config_Dir: 'c', ANTHROPIC_API_KEY: 'k', ANTHROPIC_MODEL: 'm', ANTHROPIC_SMALL_FAST_MODEL: 'h',
    ANTHROPIC_DEFAULT_OPUS_MODEL: 'o', anthropic_default_sonnet_model: 's', ANTHROPIC_CUSTOM_HEADERS: 'x: y',
  })
  assert.deepEqual(Object.keys(env).sort(), ['ANTHROPIC_API_KEY', 'CLAUDE_CODE_DISABLE_ADVISOR_TOOL', 'CLAUDE_CODE_DISABLE_AUTO_MEMORY',
    'CLAUDE_CODE_DISABLE_CLAUDE_MDS', 'Claude_Config_Dir', 'PATH'])
  for (const k of ['CLAUDE_CODE_DISABLE_ADVISOR_TOOL', 'CLAUDE_CODE_DISABLE_AUTO_MEMORY', 'CLAUDE_CODE_DISABLE_CLAUDE_MDS']) assert.equal(env[k], '1', k)
  assert.deepEqual(removed, ['ANTHROPIC_BASE_URL', 'ANTHROPIC_CUSTOM_HEADERS', 'ANTHROPIC_DEFAULT_OPUS_MODEL', 'ANTHROPIC_MODEL',
    'ANTHROPIC_SMALL_FAST_MODEL', 'CLAUDECODE', 'CLAUDE_CODE_USER_EMAIL', 'MCP_A', 'anthropic_base_url', 'anthropic_default_sonnet_model',
    'claude_lower', 'mcp_b'])
})

test('the launcher refuses a bad name, a policy not explicitly final, a dirty tree, a used name and a malformed number', () => {
  const root = tempRoot()
  try {
    const d = deps(root, { launch: PROV })
    assert.throws(() => plan({ name: 'two-scenario', smoke: true }, d), /--out needs a name/)
    assert.throws(() => plan({ name: '2027-01-15_x' }, d), /provisional/)
    for (const minutes of [0, 481, -1, 1.5]) {
      assert.throws(() => plan({ name: '2027-01-15_t', smoke: true, timeoutMinutes: minutes }, d), /timeout-minutes/, String(minutes))
    }
    assert.throws(() => parseArgs(['--generations', '9007199254740993']), /too large/)
    const keyless = Object.assign({}, LAUNCH)
    delete keyless.provisional
    assert.throws(() => plan({ name: '2027-01-15_x' }, deps(root, { launch: keyless })), /provisional/)
    assert.throws(() => plan({ name: '2027-01-15_x' }, deps(root, { launch: Object.assign({}, LAUNCH, { provisional: 'false' }) })), /provisional/)
    assert.ok(policyProvisional(null) && !policyProvisional(FINAL))
    assert.throws(() => plan({ name: '2027-01-15_x' }, deps(root, { launch: FINAL, gitStatus: () => ' M a.md' })), /uncommitted/)
    assert.throws(() => plan({ name: '2027-01-15_x' }, deps(root, { launch: FINAL, gitStatus: () => null })), /git status/)
    mkdirSync(join(root, 'results'), { recursive: true })
    writeFileSync(join(root, 'results', '2027-01-15_x_raw.json'), '{}')
    assert.throws(() => plan({ name: '2027-01-15_x' }, deps(root, { launch: FINAL })), /already exists/)
    assert.doesNotThrow(() => plan({ name: '2027-01-15_y', smoke: true }, deps(root, { launch: PROV, gitStatus: () => ' M a.md' })))
    assert.doesNotThrow(() => plan({ name: '2027-01-15_y', timeoutMinutes: 480 }, deps(root, { launch: FINAL })))
    assert.throws(() => parseArgs(['--generations', 'two']), /whole number/)
    assert.throws(() => parseArgs(['--timeout-minutes', '-5']), /whole number/)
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
    assert.equal(call.opts.timeout, DEFAULT_TIMEOUT_MINUTES * 60 * 1000)
    for (const k of ['CLAUDE_CODE_DISABLE_ADVISOR_TOOL', 'CLAUDE_CODE_DISABLE_AUTO_MEMORY', 'CLAUDE_CODE_DISABLE_CLAUDE_MDS']) {
      assert.equal(call.opts.env[k], '1', k)
    }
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
    assert.equal(prov.policyProvisional, true)
    assert.ok(!('kind' in prov) && !('checks' in prov), 'an eval run\'s provenance keeps its shape')
    assert.ok(prov.envRemoved.includes('CLAUDE_CODE_USER_EMAIL'))
    // Nothing that identifies this machine or this session goes into the provenance record.
    for (const secret of [sessionId, 'wf_fake', 'someone@example.com', 'C--somewhere'].concat(forms(root))) {
      assert.ok(!provText.includes(secret), 'provenance holds ' + secret)
    }
    const ids = JSON.parse(readFileSync(join(root, 'local', '2027-01-15_smoke_ids.json'), 'utf8'))
    assert.equal(ids.sessionId, sessionId)
    assert.equal(ids.workflowId, 'wf_fake')

    const argv = c.calls[0]
    assert.equal(argv[argv.indexOf('--workflow') + 1], 'wf_fake')
    assert.equal(argv[argv.indexOf('--build') + 1], join(root, 'build', '2027-01-15_smoke'))
    assert.equal(argv[argv.indexOf('--local-json') + 1], join(root, 'local', '2027-01-15_smoke_check-local.json'))
    assert.ok(argv.includes('--raw'))
    // A second launch under the same name is refused, whatever state the first left.
    assert.throws(() => runEval({ name: '2027-01-15_smoke', smoke: true }, deps(root, { spawnClaude: s.spawnClaude, runCheck: c.runCheck })), /already exists/)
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

test('a session that ran but started no workflow says so, and its provenance records how it ended without its text', () => {
  const root = tempRoot()
  try {
    const r = runEval({ name: '2027-01-15_refused', smoke: true }, deps(root, { spawnClaude: fakeSession(root, { refused: true }).spawnClaude, runCheck: fakeCheck(true).runCheck }))
    assert.equal(r.verdict, 'void')
    assert.ok(r.problems.some((p) => /left a transcript but no workflow or agent folder/.test(p)), r.problems.join('; '))
    const provText = readFileSync(join(root, 'local', '2027-01-15_refused', '2027-01-15_refused_provenance.json'), 'utf8')
    assert.deepEqual(JSON.parse(provText).session, { subtype: 'success', isError: false, numTurns: 2, permissionDenials: 2, deniedTools: ['Workflow', 'another tool'] })
    for (const secret of ['I could not load', 'odd tool', 'C--somewhere'].concat(forms(root))) {
      assert.ok(!provText.includes(secret), 'provenance holds ' + secret)
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('the session summary keeps only enumerated values and reads anything else as a placeholder or absent', () => {
  assert.deepEqual(sessionSummary(null), { subtype: null, isError: null, numTurns: null, permissionDenials: null, deniedTools: null })
  assert.deepEqual(sessionSummary([1]), { subtype: null, isError: null, numTurns: null, permissionDenials: null, deniedTools: null })
  const odd = sessionSummary({ subtype: 'Error at C:\\Users\\someone', is_error: 'yes', num_turns: 2.5, permission_denials: [null, { tool_name: 7 }] })
  assert.deepEqual(odd, { subtype: 'unrecognised', isError: null, numTurns: null, permissionDenials: 2, deniedTools: ['another tool'] })
  // A word-shaped value off the lists is no more public than any other, and a turn count cannot be negative.
  const wordy = sessionSummary({ subtype: 'private_note', num_turns: -3, permission_denials: [{ tool_name: 'PrivateMemo' }, { tool_name: 'Read' }] })
  assert.deepEqual(wordy, { subtype: 'unrecognised', isError: null, numTurns: null, permissionDenials: 2, deniedTools: ['Read', 'another tool'] })
  for (const s of RESULT_SUBTYPES) assert.equal(sessionSummary({ subtype: s }).subtype, s)
})

test('the public record shows removed variable names only when they look like names, and the version number alone', () => {
  assert.deepEqual(publicEnvNames(['CLAUDE_CODE_USER_EMAIL', 'CLAUDE_CONTACT_someone@example.com', 'claude_lower']), ['CLAUDE_CODE_USER_EMAIL', '2 other names'])
  assert.deepEqual(publicEnvNames(['MCP_X']), ['MCP_X'])
  assert.equal(publicVersion('2.1.329 (Claude Code)'), '2.1.329')
  assert.equal(publicVersion('installed at C:\\Users\\someone\\claude, no version'), null)
  assert.equal(publicVersion(null), null)
  // An email-named variable's value is held for the raw-row scan and never written.
  const c = cleanEnv({ CLAUDE_CODE_USER_EMAIL: 'someone@example.com', PATH: 'p' })
  assert.deepEqual(c.secrets, ['someone@example.com'])
  assert.equal(c.env.CLAUDE_CODE_USER_EMAIL, undefined)
})

test('a folder counts as inside the checkout by its first path part, not by how its name begins', () => {
  const root = resolve(tmpdir(), 'plt-repo')
  assert.equal(isInside(root, join(root, '..cache', 'x')), true)
  assert.equal(isInside(root, join(root, '_local', 'cwd')), true)
  assert.equal(isInside(root, root), true)
  assert.equal(isInside(root, join(root, '..', 'elsewhere')), false)
  assert.equal(isInside(root, resolve(tmpdir(), 'plt-repo-other')), false)
})

test('a policy that expects a relayed request is refused, because this launcher only starts headless sessions', () => {
  const root = tempRoot()
  try {
    assert.throws(() => plan({ name: '2027-01-15_relay', smoke: true }, deps(root, { launch: Object.assign({}, PROV, { relayedRequests: 1 }) })), /expect no relayed request/)
    assert.throws(() => plan({ name: '2027-01-15_relay', smoke: true }, deps(root, { launch: Object.assign({}, PROV, { relayedRequests: '0' }) })), /expect no relayed request/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a session that leaves no folder, two folders or an unreadable record is void, and a failing check voids a finished run', () => {
  const root = tempRoot()
  try {
    const none = runEval({ name: '2027-01-15_none', smoke: true }, deps(root, { spawnClaude: fakeSession(root, { noSession: true }).spawnClaude, runCheck: fakeCheck(true).runCheck }))
    assert.equal(none.verdict, 'void')
    assert.ok(none.problems.some((p) => /no session folder or transcript/.test(p)), none.problems.join('; '))
    const two = runEval({ name: '2027-01-15_two', smoke: true }, deps(root, { spawnClaude: fakeSession(root, { twoFolders: true }).spawnClaude, runCheck: fakeCheck(true).runCheck }))
    assert.ok(two.problems.some((p) => /more than one session folder/.test(p)), two.problems.join('; '))
    const bad = runEval({ name: '2027-01-15_bad', smoke: true }, deps(root, { spawnClaude: fakeSession(root, { badRecord: true }).spawnClaude, runCheck: fakeCheck(true).runCheck }))
    assert.ok(bad.problems.some((p) => /cannot be read/.test(p)), bad.problems.join('; '))
    const failed = runEval({ name: '2027-01-15_fail', smoke: true }, deps(root, { spawnClaude: fakeSession(root, {}).spawnClaude, runCheck: fakeCheck(false).runCheck }))
    assert.equal(failed.verdict, 'void')
    assert.ok(failed.problems.includes('the transcript check failed'))
    // A void run's raw rows stay on this machine, and its public files name no session, workflow or local folder.
    assert.ok(!existsSync(join(root, 'local', '2027-01-15_fail', '2027-01-15_fail_raw.json')))
    assert.ok(existsSync(join(root, 'local', '2027-01-15_fail_raw-staged.json')))
    const sessionId = JSON.parse(readFileSync(join(root, 'local', '2027-01-15_fail_ids.json'), 'utf8')).sessionId
    for (const f of publicFiles(root, '2027-01-15_fail', true)) {
      for (const secret of [sessionId, 'wf_fake', 'C--somewhere'].concat(forms(root))) {
        assert.ok(!f.text.includes(secret), f.name + ' holds ' + secret)
      }
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a session that times out is void, keeps its ids, and records a code rather than the error text', () => {
  const root = tempRoot()
  try {
    const r = runEval({ name: '2027-01-15_slow', smoke: true, timeoutMinutes: 1 }, deps(root, { spawnClaude: fakeSession(root, { timeout: true }).spawnClaude, runCheck: fakeCheck(true).runCheck }))
    assert.equal(r.verdict, 'void')
    assert.ok(r.problems.includes('the session timed out'), r.problems.join('; '))
    const ids = JSON.parse(readFileSync(join(root, 'local', '2027-01-15_slow_ids.json'), 'utf8'))
    assert.ok(ids.sessionId && ids.sessionCwd)
    const prov = readFileSync(join(root, 'local', '2027-01-15_slow', '2027-01-15_slow_provenance.json'), 'utf8')
    assert.ok(!prov.includes(root) && !prov.includes('spawnSync'), 'provenance holds the error text')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a bad option stops before the name is reserved; a failure after it still writes provenance', () => {
  const root = tempRoot()
  try {
    assert.throws(() => runEval({ name: '2027-01-15_odd', generations: 3 }, deps(root, { launch: FINAL })), /even number of drafts/)
    assert.ok(!existsSync(join(root, 'local', '2027-01-15_odd_ids.json')))
    assert.ok(!existsSync(join(root, 'results')))
    const dirty = () => {
      const d = mkdtempSync(join(root, 'cwd-'))
      writeFileSync(join(d, 'stray.txt'), 'x')
      return d
    }
    const r = runEval({ name: '2027-01-15_stray', smoke: true }, deps(root, { makeCwd: dirty, spawnClaude: fakeSession(root, {}).spawnClaude, runCheck: fakeCheck(true).runCheck }))
    assert.equal(r.verdict, 'void')
    assert.ok(r.problems.some((p) => /launcher stopped/.test(p)))
    assert.ok(existsSync(join(root, 'local', '2027-01-15_stray', '2027-01-15_stray_provenance.json')))
    // A smoke run is one fixed shape; an option that disagrees with it is refused before anything is reserved.
    assert.throws(() => runEval({ name: '2027-01-15_zero', smoke: true, generations: 0 }, deps(root)), /one draft per arm/)
    assert.throws(() => runEval({ name: '2027-01-15_wide', smoke: true, scenarios: ['prd-001'] }, deps(root)), /drop --scenarios/)
    assert.ok(!existsSync(join(root, 'local', '2027-01-15_zero_ids.json')))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('output that parses but is not an object, or a session folder inside the repository, voids the run with provenance', () => {
  const root = tempRoot()
  try {
    const r = runEval({ name: '2027-01-15_null', smoke: true }, deps(root, { spawnClaude: fakeSession(root, { stdout: 'null' }).spawnClaude, runCheck: fakeCheck(true).runCheck }))
    assert.equal(r.verdict, 'void')
    assert.ok(r.problems.includes('the session printed no readable result'), r.problems.join('; '))
    const prov = JSON.parse(readFileSync(join(root, 'local', '2027-01-15_null', '2027-01-15_null_provenance.json'), 'utf8'))
    assert.equal(prov.reportedCostUsd, null)
    // Nothing printed at all is no result either, even when the workflow record and the check are fine.
    const empty = runEval({ name: '2027-01-15_empty', smoke: true }, deps(root, { spawnClaude: fakeSession(root, { stdout: '' }).spawnClaude, runCheck: fakeCheck(true).runCheck }))
    assert.equal(empty.verdict, 'void')
    assert.ok(empty.problems.includes('the session printed no readable result'), empty.problems.join('; '))

    // A temp folder that resolves inside the checkout, as a TEMP variable pointing into it would give.
    mkdirSync(join(REPO, '_local'), { recursive: true })
    let insideDir = null
    try {
      const inside = runEval({ name: '2027-01-15_inside', smoke: true }, deps(root, {
        makeCwd: () => (insideDir = mkdtempSync(join(REPO, '_local', 'cwd-test-'))),
        spawnClaude: fakeSession(root, {}).spawnClaude,
        runCheck: fakeCheck(true).runCheck,
      }))
      assert.equal(inside.verdict, 'void')
      assert.ok(inside.problems.includes('the launcher stopped: ECWDINREPO'), inside.problems.join('; '))
    } finally {
      if (insideDir) rmSync(insideDir, { recursive: true, force: true })
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('raw rows that repeat a local path stay on this machine even when the check passes', () => {
  const root = tempRoot()
  try {
    const r = runEval({ name: '2027-01-15_leak', smoke: true }, deps(root, { spawnClaude: fakeSession(root, { leakyNote: true }).spawnClaude, runCheck: fakeCheck(true).runCheck }))
    assert.equal(r.verdict, 'void')
    assert.ok(r.problems.some((p) => /path or id from this machine/.test(p)), r.problems.join('; '))
    assert.ok(!existsSync(join(root, 'local', '2027-01-15_leak', '2027-01-15_leak_raw.json')))
    assert.ok(existsSync(join(root, 'local', '2027-01-15_leak_raw-staged.json')))
    // An agent's id from the local check report, and a path in another case, are caught the same way.
    const byId = runEval({ name: '2027-01-15_leakid', smoke: true }, deps(root, { spawnClaude: fakeSession(root, { note: () => 'agent a0123456789abcdef said so' }).spawnClaude, runCheck: fakeCheck(true, { 'gen1:C:s': 'a0123456789abcdef' }).runCheck }))
    assert.ok(byId.problems.some((p) => /path or id from this machine/.test(p)), byId.problems.join('; '))
    const byCase = runEval({ name: '2027-01-15_leakcase', smoke: true }, deps(root, { spawnClaude: fakeSession(root, { note: (o) => 'see ' + o.cwd.toUpperCase() }).spawnClaude, runCheck: fakeCheck(true).runCheck }))
    assert.ok(byCase.problems.some((p) => /path or id from this machine/.test(p)), byCase.problems.join('; '))
    const clean = runEval({ name: '2027-01-15_clean', smoke: true }, deps(root, { spawnClaude: fakeSession(root, {}).spawnClaude, runCheck: fakeCheck(true, { 'gen1:C:s': 'a0123456789abcdef' }).runCheck }))
    assert.equal(clean.verdict, 'pass', clean.problems.join('; '))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

// Added after the fifth review. Before it, a quoted email in a row was published, a flag named like an email voided
// a clean run, a session that printed "{}" or an error subtype passed, an unreadable local report let the rows out
// unscanned for agent ids, and a workflow record of "null" stopped the launcher before the check ran.
test('the raw-row scan reads an email in any form, and the run needs the session to report success', () => {
  const root = tempRoot()
  const run = (name, session, extra) => runEval({ name: '2027-01-15_' + name, smoke: true }, deps(root, Object.assign({ spawnClaude: fakeSession(root, session).spawnClaude, runCheck: fakeCheck(true).runCheck }, extra || {})))
  const leaked = (r) => r.problems.some((p) => /path or id from this machine/.test(p))
  try {
    // The default environment removes CLAUDE_CODE_USER_EMAIL, someone@example.com. A row that repeats it stays local.
    const plain = run('plain', { note: () => 'SOMEONE@EXAMPLE.COM wrote this' })
    assert.equal(plain.verdict, 'void')
    assert.ok(leaked(plain), plain.problems.join('; '))
    const quoted = run('quoted', { note: () => '"qa"@example.invalid' }, { env: { PATH: '/bin', CLAUDE_USER_EMAIL: '"qa"@example.invalid' } })
    assert.equal(quoted.verdict, 'void')
    assert.ok(leaked(quoted), quoted.problems.join('; '))
    assert.ok(!existsSync(quoted.files.raw))
    // A removed flag is no address. The rows hold "true", and that is no leak.
    const flag = run('flag', {}, { env: { PATH: '/bin', CLAUDE_EMAIL_VERIFIED: 'true' } })
    assert.equal(flag.verdict, 'pass', flag.problems.join('; '))
    // The session's own word that it ended well.
    for (const [name, stdout] of [['empty', '{}'], ['turns', JSON.stringify({ type: 'result', subtype: 'error_max_turns', is_error: true })], ['iserror', JSON.stringify({ type: 'result', subtype: 'success', is_error: true })], ['subtype', JSON.stringify({ type: 'result', subtype: 'error_during_execution', is_error: false })]]) {
      const r = run(name, { stdout: stdout })
      assert.equal(r.verdict, 'void', name)
      assert.ok(r.problems.includes('the session did not report a successful end'), name + ': ' + r.problems.join('; '))
    }
    // A local report the scan cannot read keeps the rows local.
    const unread = run('unread', {}, { runCheck: (argv) => {
      const chk = fakeCheck(true).runCheck(argv)
      writeFileSync(argv[argv.indexOf('--local-json') + 1], '{', 'utf8')
      return chk
    } })
    assert.equal(unread.verdict, 'void')
    assert.ok(unread.problems.some((p) => /no readable agent ids/.test(p)), unread.problems.join('; '))
    assert.ok(!existsSync(unread.files.raw))
    // A record of "null" is recorded as a problem, and the check still runs.
    const check = fakeCheck(true)
    const nul = run('nullrecord', { recordText: 'null' }, { runCheck: check.runCheck })
    assert.equal(nul.verdict, 'void')
    assert.ok(nul.problems.includes('the workflow record is not a JSON object'), nul.problems.join('; '))
    assert.equal(check.calls.length, 1)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('the result subtypes match the CLI schema, written out here rather than imported', () => {
  // The headless result schema in CLI 2.1.329. A subtype dropped from the launcher's list would read as unrecognised.
  const schema = ['success', 'error_during_execution', 'error_max_turns', 'error_max_budget_usd', 'error_max_structured_output_retries']
  for (const s of schema) assert.equal(sessionSummary({ subtype: s }).subtype, s)
  assert.deepEqual([...RESULT_SUBTYPES].sort(), [...schema].sort())
})

test('the version must open what --version prints, and a link into the checkout counts as inside it', () => {
  assert.equal(publicVersion(' 2.1.329 (Claude Code)'), '2.1.329')
  assert.equal(publicVersion('C:/tool/1.2.3/claude 2.1.329 (Claude Code)'), null)
  assert.equal(publicVersion('2.1.329.4'), null)
  const root = tempRoot()
  try {
    const checkout = join(root, 'checkout')
    const physical = join(checkout, 'tmp')
    mkdirSync(physical, { recursive: true })
    const alias = join(root, 'temporary')
    // A junction on Windows; elsewhere Node makes a directory link.
    symlinkSync(physical, alias, 'junction')
    assert.equal(isInside(checkout, alias), true)
    assert.equal(isInside(checkout, root), false)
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
      rows.push({ scenario: scenario, arm: arm, session: session, rubric: v, heldOut: v, probes: 1, probesAsked: 2, overall: v })
    }
  }
  return { summary: {}, rows: rows, meta: { harnessVersion: 2, complete: true } }
}

test('analyze refuses a version-2 file unless a passing, final, measured check and launch for those bytes sit beside it', () => {
  const root = tempRoot()
  try {
    const rawPath = join(root, '2027-01-15_x_raw.json')
    const rawText = JSON.stringify(v2Rows(), null, 2) + '\n'
    writeFileSync(rawPath, rawText, 'utf8')
    const report = (o) => writeFileSync(join(root, '2027-01-15_x_check.json'), JSON.stringify(o), 'utf8')
    const prov = (o) => writeFileSync(join(root, '2027-01-15_x_provenance.json'), JSON.stringify(o), 'utf8')
    const goodReport = { verdict: 'pass', policyProvisional: false, smoke: false, rawSha256: sha(rawText) }
    const goodProv = { verdict: 'pass', policyProvisional: false, build: { smoke: false }, rawSha256: sha(rawText) }

    let r = analyze([rawPath])
    assert.equal(r.status, 1)
    assert.match(r.stderr, /no transcript check report/)

    report(Object.assign({}, goodReport, { verdict: 'fail' }))
    assert.match(analyze([rawPath]).stderr, /check failed/)
    report(Object.assign({}, goodReport, { policyProvisional: true }))
    assert.match(analyze([rawPath]).stderr, /provisional launch policy/)
    report(Object.assign({}, goodReport, { policyProvisional: undefined }))
    assert.match(analyze([rawPath]).stderr, /provisional launch policy/)
    report(Object.assign({}, goodReport, { smoke: true }))
    assert.match(analyze([rawPath]).stderr, /smoke run/)
    report(Object.assign({}, goodReport, { rawSha256: sha('other') }))
    assert.match(analyze([rawPath]).stderr, /different raw file/)

    report(goodReport)
    assert.match(analyze([rawPath]).stderr, /no provenance record/)
    prov(Object.assign({}, goodProv, { verdict: 'void', problems: ['the session timed out'] }))
    assert.match(analyze([rawPath]).stderr, /launch was void/)
    prov(Object.assign({}, goodProv, { build: { smoke: true } }))
    assert.match(analyze([rawPath]).stderr, /measured run/)
    prov(Object.assign({}, goodProv, { rawSha256: sha('other') }))
    assert.match(analyze([rawPath]).stderr, /different raw file/)

    prov(goodProv)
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

test('A1: analyze reads a version-2 probe gap as a share, and refuses rows that cannot give one', () => {
  const root = tempRoot()
  try {
    const run = (name, change) => {
      const body = v2Rows()
      body.rows.forEach(change)
      const text = JSON.stringify(body, null, 2) + '\n'
      const at = (suffix) => join(root, '2027-01-15_' + name + suffix)
      writeFileSync(at('_raw.json'), text, 'utf8')
      writeFileSync(at('_check.json'), JSON.stringify({ verdict: 'pass', policyProvisional: false, smoke: false, rawSha256: sha(text) }), 'utf8')
      writeFileSync(at('_provenance.json'), JSON.stringify({ verdict: 'pass', policyProvisional: false, build: { smoke: false }, rawSha256: sha(text) }), 'utf8')
      return analyze([at('_raw.json')])
    }
    // T+ answers all of each scenario's probes and C half of them: 2 of 2 against 1 of 2, and 4 of 4 against 2 of 4.
    // The counts differ by 1 and by 2, and the shares by 0.50 in both.
    const good = run('share', (r) => {
      r.probesAsked = r.scenario === 'a-001' ? 2 : 4
      r.probes = r.arm === 'C' ? r.probesAsked / 2 : r.probesAsked
    })
    assert.equal(good.status, 0, good.stderr)
    assert.match(good.stdout, /Probe gap as a share, matched \(T\+ vs C\) \| \+0\.50 \| \+0\.50 to \+0\.50/)
    assert.match(good.stdout, /probes asked\s+a-001: 2, a-002: 4/)
    const missing = run('missing', (r) => { delete r.probesAsked })
    assert.equal(missing.status, 1)
    assert.match(missing.stderr, /probe/)
    const over = run('over', (r) => { r.probes = 3 })
    assert.equal(over.status, 1)
    const mixed = run('mixed', (r, i) => { r.probesAsked = i === 0 ? 3 : 2 })
    assert.equal(mixed.status, 1)
    assert.match(mixed.stderr, /more than one probe count/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('analyze cannot be bypassed by a bare array, a missing meta, or a version written as text', () => {
  const root = tempRoot()
  try {
    const shapes = {
      bare: v2Rows().rows,
      nometa: { summary: {}, rows: v2Rows().rows },
      textversion: Object.assign(v2Rows(), { meta: { harnessVersion: '2', complete: true } }),
      v1: Object.assign(v2Rows(), { meta: { harnessVersion: 1 } }),
    }
    for (const [name, body] of Object.entries(shapes)) {
      const p = join(root, '2027-01-15_' + name + '_raw.json')
      writeFileSync(p, JSON.stringify(body, null, 2) + '\n', 'utf8')
      const r = analyze([p])
      assert.equal(r.status, 1, name)
      assert.match(r.stderr, /neither one of the six reviewed pre-version-2 files/, name)
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('analyze still reads each of the six reviewed pre-version-2 files, as the pilot-comparable comparison', () => {
  // The six are named, not counted, so the first version-2 raw file in evals/results does not break this test.
  for (const name of REVIEWED) {
    const f = name + '_raw.json'
    const r = analyze(['evals/results/' + f], REPO)
    assert.equal(r.status, 0, f + ': ' + r.stderr)
    assert.match(r.stdout, /pilot-comparable/, f)
  }
})

test('analyze output on the October file is unchanged (AC-13)', () => {
  // The digest of the output before the version-2 guard was added, run from the repository root.
  const r = analyze(['evals/results/2026-10-23_four-scenario_raw.json'], REPO)
  assert.equal(r.status, 0)
  assert.equal(sha(r.stdout), 'eb0fdd8e636f5e095db2931a50f1456642be17d9606064c8328118df76f454f3')
})

// ----- the review run, docs/internal/eval-blind-review-plan.md -----

test('R-7: a review run may launch while the policy is provisional, and refuses a dirty tree and every eval option', () => {
  const root = tempRoot()
  try {
    assert.equal(parseArgs(['--out', '2027-01-15_r', '--review']).review, true)
    const d = deps(root, { launch: PROV, reviewsDir: join(root, 'reviews') })
    const p = plan({ name: '2027-01-15_r', review: true }, d)
    assert.equal(p.outDir, join(root, 'reviews'))
    assert.throws(() => plan({ name: '2027-01-15_r' }, d), /provisional/, 'an eval run is still refused')
    assert.throws(() => plan({ name: '2027-01-15_r', review: true }, deps(root, { launch: PROV, reviewsDir: join(root, 'reviews'), gitStatus: () => ' M a.md' })), /uncommitted/)
    for (const extra of [{ smoke: true }, { scenarios: ['prd-001'] }, { generations: 2 }, { wordCap: 900 }]) {
      assert.throws(() => plan(Object.assign({ name: '2027-01-15_r', review: true }, extra), d), /review run takes no/, JSON.stringify(extra))
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('R-7: a review run launches the review script and publishes its three files to the reviews folder', () => {
  const root = tempRoot()
  try {
    const s = fakeSession(root, { checks: [{ scenario: 's', seat: 1 }, { scenario: 's', seat: 2 }] })
    const c = fakeCheck(true)
    const r = runEval({ name: '2027-01-15_review', review: true }, deps(root, { reviewsDir: join(root, 'reviews'), buildReview: cleanReviewBuild, spawnClaude: s.spawnClaude, runCheck: c.runCheck }))
    assert.equal(r.verdict, 'pass', r.problems.join('; '))
    assert.equal(s.calls.length, 1)
    assert.deepEqual(s.calls[0].cwdFiles, [LAUNCH.scriptName])
    const built = readFileSync(join(root, 'build', '2027-01-15_review', 'review.run.workflow.mjs'), 'utf8')
    assert.equal(s.calls[0].script, built)
    assert.ok(built.indexOf('const INPUTS = {"kind":"review"') >= 0)
    for (const f of ['_raw.json', '_check.json', '_provenance.json']) assert.ok(existsSync(join(root, 'reviews', '2027-01-15_review' + f)), f)
    assert.ok(!existsSync(join(root, 'results')) || readdirSync(join(root, 'results')).length === 0, 'nothing goes to the results folder')
    const prov = JSON.parse(readFileSync(join(root, 'reviews', '2027-01-15_review_provenance.json'), 'utf8'))
    assert.equal(prov.kind, 'review')
    assert.equal(prov.build.kind, 'review')
    assert.equal(prov.policyProvisional, true)
    assert.match(prov.hashes.reviewLib, /^[0-9a-f]{64}$/)
    assert.equal(prov.checks, 2, 'a review run counts its checkers\' rows, which sit in a list of their own')
    const buildRecord = JSON.parse(readFileSync(join(root, 'build', '2027-01-15_review', 'build.json'), 'utf8'))
    assert.equal(buildRecord.kind, 'review')
    const argv = c.calls[0]
    assert.equal(argv[argv.indexOf('--build') + 1], join(root, 'build', '2027-01-15_review'))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('Codex R2: a review build that read uncommitted changes is refused before anything is reserved or launched', () => {
  const root = tempRoot()
  try {
    const s = fakeSession(root, {})
    const c = fakeCheck(true)
    // The status check before the build saw a clean tree; a scenario changed before the build read it.
    const dirty = (o) => {
      const b = buildReview(o)
      b.record.build.clean = false
      return b
    }
    assert.throws(() => runEval({ name: '2027-01-15_dirty', review: true }, deps(root, { reviewsDir: join(root, 'reviews'), buildReview: dirty, spawnClaude: s.spawnClaude, runCheck: c.runCheck })), /uncommitted/)
    assert.equal(s.calls.length, 0, 'no session started')
    assert.ok(!existsSync(join(root, 'reviews')) || readdirSync(join(root, 'reviews')).length === 0, 'nothing reserved or published')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('Codex R3: a review build whose inputs differ from its commit is refused before anything is reserved or launched', () => {
  const root = tempRoot()
  try {
    const s = fakeSession(root, {})
    const c = fakeCheck(true)
    // A scenario edited while the build read it and restored before git status: the tree reads clean, the ballot not.
    const transient = (o) => {
      const b = cleanReviewBuild(o)
      b.record.build.inputsCommitted = false
      return b
    }
    assert.throws(() => runEval({ name: '2027-01-15_transient', review: true }, deps(root, { reviewsDir: join(root, 'reviews'), buildReview: transient, spawnClaude: s.spawnClaude, runCheck: c.runCheck })), /differ from the commit/)
    assert.equal(s.calls.length, 0, 'no session started')
    assert.ok(!existsSync(join(root, 'reviews')) || readdirSync(join(root, 'reviews')).length === 0, 'nothing reserved or published')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('R-10: analyze refuses a review file, and a review check report or provenance beside an eval file', () => {
  const root = tempRoot()
  try {
    const rawPath = join(root, '2027-01-15_r_raw.json')
    const review = { rows: [{ scenario: 'prd-001', seat: 1, model: 'sonnet', answer: {} }], meta: { kind: 'review', harnessVersion: 2, complete: true } }
    writeFileSync(rawPath, JSON.stringify(review, null, 2) + '\n', 'utf8')
    let r = analyze([rawPath])
    assert.equal(r.status, 1)
    assert.match(r.stderr, /"review" run, which measures nothing/)
    // The same file with a passing, final, measured check report and provenance beside it is refused for the same
    // reason, so no unrelated rejection can make this test pass.
    const reviewSha = sha(JSON.stringify(review, null, 2) + '\n')
    writeFileSync(join(root, '2027-01-15_r_check.json'), JSON.stringify({ verdict: 'pass', policyProvisional: false, smoke: false, rawSha256: reviewSha }), 'utf8')
    writeFileSync(join(root, '2027-01-15_r_provenance.json'), JSON.stringify({ verdict: 'pass', policyProvisional: false, build: { smoke: false }, rawSha256: reviewSha }), 'utf8')
    r = analyze([rawPath])
    assert.equal(r.status, 1)
    assert.match(r.stderr, /"review" run, which measures nothing/)

    const rawText = JSON.stringify(v2Rows(), null, 2) + '\n'
    writeFileSync(rawPath, rawText, 'utf8')
    const goodReport = { verdict: 'pass', policyProvisional: false, smoke: false, rawSha256: sha(rawText) }
    const goodProv = { verdict: 'pass', policyProvisional: false, build: { smoke: false }, rawSha256: sha(rawText) }
    writeFileSync(join(root, '2027-01-15_r_check.json'), JSON.stringify(Object.assign({ kind: 'review' }, goodReport)), 'utf8')
    assert.match(analyze([rawPath]).stderr, /check report is for a "review" run/)
    writeFileSync(join(root, '2027-01-15_r_check.json'), JSON.stringify(goodReport), 'utf8')
    writeFileSync(join(root, '2027-01-15_r_provenance.json'), JSON.stringify(Object.assign({ kind: 'review' }, goodProv)), 'utf8')
    assert.match(analyze([rawPath]).stderr, /provenance is for a "review" run/)
    writeFileSync(join(root, '2027-01-15_r_provenance.json'), JSON.stringify(goodProv), 'utf8')
    r = analyze([rawPath])
    assert.equal(r.status, 0, r.stderr)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

// what-it-is:   the blind review run, harness version 2
// what-it-does: sends each scenario to three isolated reviewers, one per judge seat, who answer its probe questions
//               from the brief alone and say which of its facts a good document should include, and to three
//               isolated checkers, one per seat, who say whether the brief fully supports each probe's key
// why:          K1 (three scenario keys reward answers their briefs do not support) needs readers who have not
//               seen the templates, the rubrics or the keys. See docs/internal/eval-blind-review-plan.md
// used-by:      NOT run directly. evals/harness/build-run.mjs (buildReview) inserts both libraries and the inputs
//               into a copy of this file, and evals/harness/run-eval.mjs --review launches that copy.
//
// This script measures nothing. Its rows go to evals/harness/review-report.mjs, which applies the plan's fixed rules.
// A reviewer runs as the eval-judge agent type, so it has no tools but the structured return and no instruction
// files, and so does a checker. A run with any missing or malformed answer is void.

export const meta = {
  name: 'ev1-blind-review',
  description: 'Blind review of the eval scenarios: isolated reviewers answer each probe from the brief alone, and isolated checkers read each key against the brief, harness version 2',
  phases: [
    { title: 'Preflight', detail: 'one tool-less agent confirms it has no tools and no instruction files' },
    { title: 'Review', detail: 'three seats per scenario answer the probes and classify the facts, and three more check each key' },
  ],
}

// ===== BUILD-INSERTED: LIB =====
// build-run.mjs replaces this region with evals/harness/eval-lib.mjs.
// ===== END BUILD-INSERTED: LIB =====

// ===== BUILD-INSERTED: REVIEW LIB =====
// build-run.mjs replaces this region with evals/harness/review-lib.mjs.
// ===== END BUILD-INSERTED: REVIEW LIB =====

// ===== BUILD-INSERTED: INPUTS =====
// build-run.mjs replaces this region with every input, as JSON data.
const INPUTS = null
// ===== END BUILD-INSERTED: INPUTS =====

if (!INPUTS) {
  throw new Error('This is the source review script, and it holds no inputs. Build and launch it with: node evals/harness/run-eval.mjs --review --out <name>. See evals/README.md.')
}
if (INPUTS.kind !== REVIEW_KIND) {
  throw new Error('These inputs are not a review build. Rebuild with: node evals/harness/run-eval.mjs --review')
}
if (INPUTS.harnessVersion !== HARNESS_VERSION) {
  throw new Error('The built inputs are for harness version ' + INPUTS.harnessVersion + ', and this script is version ' + HARNESS_VERSION + '. Rebuild.')
}
if (typeof args !== 'undefined' && args !== null && !(typeof args === 'object' && Object.keys(args).length === 0)) {
  throw new Error('This run takes no args. The build fixes what it reviews.')
}

const SCENARIOS = INPUTS.scenarios
const ROSTER = reviewRoster(SCENARIOS.map((s) => s.id), JUDGE_SEATS, { label: PREFLIGHT_LABEL, model: PREFLIGHT_MODEL })

const problems = []
const promptHashes = {}

function send(prompt, opts) {
  promptHashes[opts.label] = sha256Hex(prompt)
  return agent(prompt, opts)
}

// The same preflight as an eval run, word for word, so the transcript check holds both to one hash.
phase('Preflight')
const preflight = await send(PREFLIGHT_PROMPT, {
  label: PREFLIGHT_LABEL,
  phase: 'Preflight',
  schema: PREFLIGHT_SCHEMA,
  model: PREFLIGHT_MODEL,
  effort: 'low',
  agentType: 'eval-judge',
})
if (!preflight) throw new Error('Preflight agent returned nothing. Stopping before any reviewer starts.')
const relayedChars = String(preflight.relayedRequest || '').trim().length
if (preflight.tools.length || preflight.instructionFiles || relayedChars) {
  throw new Error('Preflight agent reports tools ' + JSON.stringify(preflight.tools) + ', instruction files ' + preflight.instructionFiles + ' and a relayed request of ' + relayedChars + ' characters. Stopping before any reviewer starts.')
}
log('preflight clean: no tools, no instruction files, no relayed request')

// Every reviewer and every checker at once: no agent's answer reaches another, so there is nothing to order. A checker
// is sent the keys and a reviewer is not, and neither sees the other's answer (plan section 3.7).
phase('Review')
const reviewers = ROSTER.filter((e) => e.role === REVIEW_ROLE)
const checkers = ROSTER.filter((e) => e.role === CHECK_ROLE)

function ask(e, prompt, schema, problemOf) {
  return async () => {
    const answer = await send(prompt, {
      label: e.label,
      phase: 'Review',
      schema: schema,
      model: e.model,
      effort: 'high',
      agentType: 'eval-judge',
    })
    const problem = problemOf(answer)
    if (problem) {
      problems.push(e.label + ': ' + problem)
      return null
    }
    return { role: e.role, row: { scenario: e.scenario, seat: e.seat, model: e.model, answer: answer } }
  }
}

const answered = await parallel(
  reviewers.map((e) => {
    const s = SCENARIOS.find((x) => x.id === e.scenario)
    return ask(e, s.prompt, reviewSchema(s.questions, s.facts), (a) => answerProblem(a, s.questions, s.facts))
  }).concat(checkers.map((e) => {
    const s = SCENARIOS.find((x) => x.id === e.scenario)
    return ask(e, s.checkPrompt, checkSchema(s.questions), (a) => checkProblem(a, s.questions))
  })),
)

const usable = (answered || []).filter(Boolean)
const rows = usable.filter((x) => x.role === REVIEW_ROLE).map((x) => x.row)
const checks = usable.filter((x) => x.role === CHECK_ROLE).map((x) => x.row)
if (rows.length !== reviewers.length) {
  problems.push(rows.length + ' of ' + reviewers.length + ' reviewers returned a usable answer')
}
if (checks.length !== checkers.length) {
  problems.push(checks.length + ' of ' + checkers.length + ' checkers returned a usable answer')
}
const complete = problems.length === 0
log('review ' + (complete ? 'complete' : 'VOID') + ': ' + rows.length + ' of ' + reviewers.length + ' reviews and ' +
  checks.length + ' of ' + checkers.length + ' checks')

const spend = (typeof budget !== 'undefined' && budget)
  ? {
      outputTokensTurnUpperBound: budget.spent(),
      turnBudgetTotal: budget.total,
      note: 'Turn-level output tokens, upper bound, output only.',
    }
  : { outputTokensTurnUpperBound: null, turnBudgetTotal: null, note: 'budget global unavailable in this runtime' }

return {
  rows,
  checks,
  meta: {
    kind: REVIEW_KIND,
    harnessVersion: HARNESS_VERSION,
    complete: complete,
    problems: problems,
    scenarios: SCENARIOS.map((s) => s.id),
    rosterSize: ROSTER.length,
    reviewRows: rows.length,
    checkRows: checks.length,
    inputDigests: INPUTS.digests,
    build: INPUTS.build,
    preflight: {
      tools: preflight.tools,
      instructionFiles: preflight.instructionFiles,
      relayedRequestSha256: sha256Hex(String(preflight.relayedRequest || '').trim()),
      relayedRequestChars: String(preflight.relayedRequest || '').trim().length,
    },
    promptHashes: promptHashes,
    spend,
  },
}

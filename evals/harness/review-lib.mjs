// what-it-is:   the shared functions of the blind review run, harness version 2
// what-it-does: assembles each reviewer's prompt from the catalog, the writer brief and the probe questions; fixes
//               the roster, the answer schema and the row keys; and applies the rules that turn reviews into key
//               changes
// why:          K1 (three scenario keys reward unsupported answers) needs reviewers who have not read the templates,
//               and the author of this code has. So every reviewer input is assembled here by code, from files, and
//               the rules are fixed before any run. See docs/internal/eval-blind-review-plan.md
// used-by:      evals/harness/build-run.mjs (buildReview), the review script, which inlines this file after
//               eval-lib.mjs, evals/harness/review-report.mjs and the tests. Because it is inlined, it holds no
//               import and no backtick, and it takes what it needs from eval-lib.mjs as arguments.

export const REVIEW_KIND = 'review'
export const REVIEW_SCRIPT = 'review.run.workflow.mjs'
export const REVIEW_ROLE = 'reviewer'

// The files a review ballot reads: the catalog and every scenario in the bank. The build digests exactly these, and
// the report admits a run only when its raw rows hold a digest for each.
export const CATALOG_PATH = 'docs/internal/catalog.md'

export function reviewInputPaths(bank) {
  return [CATALOG_PATH].concat(bank.map((s) => 'evals/scenarios/' + s.id + '.md')).sort()
}

// The catalog's canonical name for each document type in the scenario bank. A type missing here stops the build.
export const CATALOG_NAMES = {
  prd: 'Product Requirements Document',
  'acceptance-criteria': 'Acceptance Criteria',
  'incident-postmortem': 'Incident Postmortem',
}

export const CATALOG_SCHEMA_PREFIX = 'Schema per item: '

// The frame every reviewer receives, word for word as docs/internal/eval-blind-review-plan.md section 3.2 fixes it.
// A test holds the two equal. Nothing in it describes a scenario, a key or a dispute.
export const REVIEW_FRAME = [
  'You are reviewing one scenario used to evaluate documents. A scenario is a situation in which someone is',
  'asked to write a document of one type. You receive a catalog entry describing that type, the brief a writer',
  "receives, some questions, and the brief's facts as a numbered list.",
  '',
  '# The document type',
  '',
  'The catalog describes each type in one line, with these fields:',
  '{TYPE_SCHEMA}',
  '',
  '{TYPE_ENTRY}',
  '',
  '# The brief',
  '',
  '{BRIEF}',
  '',
  '# Questions',
  '',
  "For each question, give the answer the brief's facts support, and list the numbers of the facts the answer",
  'cannot be given without. An answer can be that something is not yet known or not yet decided: when the facts',
  'say so, that answer is settled. If the facts do not settle the answer, mark it as not settled and say what is',
  'missing. Do not answer from what documents of this type usually contain.',
  '',
  '{QUESTIONS}',
  '',
  '# Facts',
  '',
  'For each numbered fact, say whether a good finished document of this type should include it: include, exclude',
  'or either. Give a reason of one sentence. Judge each fact on its own.',
  '',
  '{FACTS}',
  '',
  'Return your answers with the structured return, one entry per question and one per fact, in the order given.',
].join('\n')

const SLOTS = ['{TYPE_SCHEMA}', '{TYPE_ENTRY}', '{BRIEF}', '{QUESTIONS}', '{FACTS}']

function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// The catalog's schema line and the one-line entry for a document type, both verbatim. The entry keeps its number
// and every field, typical_sections included (plan decision D2).
export function catalogEntry(catalogText, type) {
  const name = CATALOG_NAMES[type]
  if (!name) throw new Error('no catalog name for document type ' + type)
  const lines = String(catalogText).split('\n')
  const schema = lines.filter((l) => l.indexOf(CATALOG_SCHEMA_PREFIX) === 0)
  if (schema.length !== 1) throw new Error('the catalog holds ' + schema.length + ' schema lines, not one')
  const re = new RegExp('^\\d+\\. \\*\\*' + escapeRegExp(name) + '\\*\\* \\| ')
  const entries = lines.filter((l) => re.test(l))
  if (entries.length !== 1) throw new Error('the catalog holds ' + entries.length + ' catalog lines for ' + name + ', not one')
  return { schema: schema[0], entry: entries[0] }
}

// The bullets under "What you know", verbatim and in order. Every non-empty line must be a bullet, because a
// wrapped bullet would split one fact into two numbers.
export function briefFacts(parsed) {
  const lines = String(parsed['What you know'] || '').split('\n').filter((l) => l.trim() !== '')
  if (!lines.length) throw new Error('the brief gives no facts')
  for (const l of lines) {
    if (l.indexOf('- ') !== 0) throw new Error('a line under "What you know" is not a bullet')
  }
  return lines.map((l) => l.slice(2))
}

function numbered(items) {
  return items.map((t, i) => (i + 1) + '. ' + t).join('\n')
}

// One reviewer's prompt: the frame with its slots filled, and nothing else. A slot marker inside an input would be
// filled twice or read as part of the frame, so the build refuses it.
export function reviewPrompt(ctx) {
  if (!ctx.questions || !ctx.questions.length) throw new Error('a review needs questions, and this one has no questions')
  if (!ctx.facts || !ctx.facts.length) throw new Error('a review needs facts, and this one has none')
  const values = {
    '{TYPE_SCHEMA}': ctx.schema,
    '{TYPE_ENTRY}': ctx.entry,
    '{BRIEF}': ctx.brief,
    '{QUESTIONS}': numbered(ctx.questions),
    '{FACTS}': numbered(ctx.facts),
  }
  for (const slot of SLOTS) {
    for (const other of SLOTS) {
      if (String(values[slot]).indexOf(other) >= 0) throw new Error('an input holds the slot marker ' + other)
    }
  }
  let out = REVIEW_FRAME
  for (const slot of SLOTS) {
    const i = out.indexOf(slot)
    out = out.slice(0, i) + values[slot] + out.slice(i + slot.length)
  }
  return out
}

export function reviewLabel(seat, scenarioId) {
  return 'review' + seat.id + '/' + seat.model + ':' + scenarioId
}

// The preflight, then one reviewer per seat per scenario. The seats are the judge seats, passed in.
export function reviewRoster(scenarioIds, seats, preflight) {
  const roster = [{ label: preflight.label, role: 'preflight', model: preflight.model }]
  for (const id of scenarioIds) {
    for (const seat of seats) {
      roster.push({ label: reviewLabel(seat, id), role: REVIEW_ROLE, seat: seat.id, scenario: id, model: seat.model })
    }
  }
  return roster
}

export function reviewRowKey(row) {
  return row.scenario + '|' + row.seat
}

// The structured return a reviewer must make: one entry per question and one per fact, numbered in order.
export function reviewSchema(nQ, nF) {
  return {
    type: 'object',
    additionalProperties: false,
    required: ['questions', 'facts', 'missing'],
    properties: {
      questions: {
        type: 'array',
        minItems: nQ,
        maxItems: nQ,
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['n', 'settled', 'answer', 'cites'],
          properties: {
            n: { type: 'integer', minimum: 1, maximum: nQ },
            settled: { type: 'boolean', description: 'true when the brief\'s facts settle the answer, including an answer that something is not yet known or decided' },
            answer: { type: 'string', minLength: 1, description: 'the answer the facts support, or what is missing' },
            cites: { type: 'array', items: { type: 'integer', minimum: 1, maximum: nF }, description: 'the numbers of the facts the answer cannot be given without' },
          },
        },
      },
      facts: {
        type: 'array',
        minItems: nF,
        maxItems: nF,
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['n', 'verdict', 'reason'],
          properties: {
            n: { type: 'integer', minimum: 1, maximum: nF },
            verdict: { type: 'string', enum: ['include', 'exclude', 'either'] },
            reason: { type: 'string', minLength: 1 },
          },
        },
      },
      missing: { type: 'string', description: 'what the material did not give you, or an empty string' },
    },
  }
}

function isInt(v) {
  return typeof v === 'number' && Number.isInteger(v)
}

// Text a reader cannot see: whitespace, separators, and format or control characters such as a zero-width space.
// trim() keeps a zero-width space, so an answer of one would pass as text.
export function isBlank(s) {
  return /^[\s\p{Z}\p{Cf}\p{Cc}]*$/u.test(s)
}

// What is wrong with one answer, or null. The schema is enforced at the tool call too; this holds the run to it
// even if the runtime let something through, because a malformed answer must void the run, not reach the rules.
export function answerProblem(answer, nQ, nF) {
  if (!answer || typeof answer !== 'object' || Array.isArray(answer)) return 'the answer is not an object'
  const keys = Object.keys(answer).sort().join(',')
  if (keys !== 'facts,missing,questions') return 'the answer carries other top-level fields'
  if (typeof answer.missing !== 'string') return 'missing is not a string'
  const qs = answer.questions
  const fs = answer.facts
  if (!Array.isArray(qs) || qs.length !== nQ) return 'the answer gives ' + (Array.isArray(qs) ? qs.length : 'no') + ' question entries, not ' + nQ
  if (!Array.isArray(fs) || fs.length !== nF) return 'the answer gives ' + (Array.isArray(fs) ? fs.length : 'no') + ' fact entries, not ' + nF
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i]
    if (!q || typeof q !== 'object' || Array.isArray(q)) return 'question entry ' + (i + 1) + ' is not an object'
    if (Object.keys(q).sort().join(',') !== 'answer,cites,n,settled') return 'question entry ' + (i + 1) + ' carries other keys'
    if (q.n !== i + 1) return 'question entry ' + (i + 1) + ' is numbered out of order'
    if (typeof q.settled !== 'boolean') return 'question ' + (i + 1) + ' has no settled flag'
    if (typeof q.answer !== 'string') return 'question ' + (i + 1) + ' has no answer text'
    // The schema's minimum length makes the runtime ask again for an empty string, but not for one of spaces, which
    // would void the run here. A blank answer says neither what the facts support nor what is missing.
    if (isBlank(q.answer)) return 'question ' + (i + 1) + ' has blank answer text'
    if (!Array.isArray(q.cites)) return 'question ' + (i + 1) + ' cites no list'
    for (const c of q.cites) {
      if (!isInt(c) || c < 1 || c > nF) return 'question ' + (i + 1) + ' cites a fact out of range'
    }
  }
  for (let i = 0; i < fs.length; i++) {
    const f = fs[i]
    if (!f || typeof f !== 'object' || Array.isArray(f)) return 'fact entry ' + (i + 1) + ' is not an object'
    if (Object.keys(f).sort().join(',') !== 'n,reason,verdict') return 'fact entry ' + (i + 1) + ' carries other keys'
    if (f.n !== i + 1) return 'fact entry ' + (i + 1) + ' is numbered out of order'
    // A problem names the entry and the field, never the value: rule R6 says a void run's answers are not read.
    if (f.verdict !== 'include' && f.verdict !== 'exclude' && f.verdict !== 'either') return 'fact ' + (i + 1) + ' has a verdict outside the three'
    if (typeof f.reason !== 'string') return 'fact ' + (i + 1) + ' has no reason'
    if (isBlank(f.reason)) return 'fact ' + (i + 1) + ' has a blank reason'
  }
  return null
}

// ---------------------------------------------------------------------------------------------------------------
// The rules, docs/internal/eval-blind-review-plan.md section 5. Nothing here is a judgment: each outcome is a count.

export const REVIEW_VOTES = 3
export const MAJORITY = 2

function norm(s) {
  return String(s).trim().replace(/[.\s]+$/, '').toLowerCase()
}

// Where each listed distractor sits among the numbered facts: a whole fact, part of one fact, or no fact at all.
// Only a whole fact gets a vote. "Unmatched" does not mean writers were not told it: a distractor can sit in the ask,
// which every writer receives, or paraphrase a fact. Rule R7 keeps every distractor that has no vote.
// Where each listed distractor sits in the brief: the facts that hold it, whole or in part. A distractor held by one
// fact is that whole fact or part of it. One held by two or more is shared: a vote on one fact cannot settle it, and
// section 5's rules do not say what one would mean, so the review build refuses a scenario that has one.
export function distractorMap(parsed) {
  const facts = briefFacts(parsed)
  const lines = String(parsed['Distractors'] || '').split('\n').filter((l) => l.indexOf('- ') === 0).map((l) => l.slice(2).trim())
  return lines.map((text) => {
    const holders = facts.map((f, i) => (norm(f).indexOf(norm(text)) >= 0 ? i + 1 : 0)).filter(Boolean)
    if (holders.length > 1) return { text: text, place: 'shared', fact: null, holders: holders }
    if (holders.length === 0) return { text: text, place: 'unmatched', fact: null, holders: holders }
    return { text: text, place: norm(facts[holders[0] - 1]) === norm(text) ? 'whole' : 'part', fact: holders[0], holders: holders }
  })
}

// Apply R1, R2, R3, R5 and R7 to one scenario's three reviews. questions: the probe questions, in order, which the
// caller reads with eval-lib's probeRows. Returns what the rules call for; it changes no file. A probe no rule removes
// stands as it is and is marked not adjudicated (R4): nobody compares its key with the reviewers' answers.
export function applyRules(parsed, rows, questions) {
  const facts = briefFacts(parsed)
  const nQ = questions.length
  const nF = facts.length
  if (!Array.isArray(rows) || rows.length !== REVIEW_VOTES) throw new Error('the rules need ' + REVIEW_VOTES + ' reviews, one per seat, and got ' + (Array.isArray(rows) ? rows.length : 0))
  const seats = new Set(rows.map((r) => r.seat))
  if (seats.size !== REVIEW_VOTES) throw new Error('the rules need ' + REVIEW_VOTES + ' reviews from distinct seats')
  for (const r of rows) {
    const problem = answerProblem(r.answer, nQ, nF)
    if (problem) throw new Error('a review is malformed: ' + problem)
  }
  const dmap = distractorMap(parsed)
  if (dmap.some((d) => d.place === 'shared')) throw new Error('a distractor is held by more than one fact, which the review build refuses')

  // R2 and R7 first, because R3 reads the distractor list as R2 leaves it. Only a whole-fact distractor has a vote.
  // A part-of-fact vote is about the whole bullet, not the fragment, so it cannot settle the fragment (R7).
  const distractors = dmap.map((d) => {
    if (d.place !== 'whole') return Object.assign({}, d, { includeVotes: null, removed: null, noVote: 'R7' })
    const includeVotes = rows.filter((r) => r.answer.facts[d.fact - 1].verdict === 'include').length
    return Object.assign({}, d, { includeVotes: includeVotes, removed: includeVotes >= MAJORITY ? 'R2' : null, noVote: null })
  })
  // The facts that stay distractors whole, after R2.
  const kept = new Set(distractors.filter((d) => d.place === 'whole' && !d.removed).map((d) => d.fact))

  const probes = questions.map((q, i) => {
    const entries = rows.map((r) => r.answer.questions[i])
    const notSettled = entries.filter((e) => !e.settled).length
    // R3: a reviewer cites only the facts its answer cannot be given without. When two settled reviewers each name a
    // surviving distractor among those, a document cannot answer the probe without the distractor.
    const needsDistractor = entries.filter((e) => e.settled && e.cites.some((c) => kept.has(c))).length
    let removed = null
    if (notSettled >= MAJORITY) removed = 'R1'
    else if (needsDistractor >= MAJORITY) removed = 'R3'
    return {
      n: i + 1,
      question: q,
      notSettledVotes: notSettled,
      needsDistractorVotes: needsDistractor,
      removed: removed,
      stands: removed === null,
      answers: entries.map((e) => ({ settled: e.settled, answer: e.answer, cites: e.cites })),
    }
  })

  // R5: facts at least two reviewers would exclude that hold no listed distractor, whole or in part. Reported, never
  // added.
  const listed = new Set(distractors.flatMap((d) => d.holders))
  const unlistedExcludes = []
  for (let n = 1; n <= nF; n++) {
    if (listed.has(n)) continue
    const votes = rows.filter((r) => r.answer.facts[n - 1].verdict === 'exclude').length
    if (votes >= MAJORITY) unlistedExcludes.push({ fact: n, text: facts[n - 1], excludeVotes: votes })
  }
  return { probes: probes, distractors: distractors, unlistedExcludes: unlistedExcludes }
}

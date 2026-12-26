// what-it-is:   the pure functions the efficacy eval harness shares with its build step and its tests
// what-it-does: parses scenarios and rubrics into what each role is sent, builds every writer and judge prompt,
//               prepares the view of a draft that judges see, lists the run's roster, validates verdicts,
//               hashes prompts, and finds probe-distractor collisions
// why:          a Workflow script cannot read files or import modules, so the build step inlines this file
//               into the run script; keeping the logic here is what lets it be unit-tested under plain node
// used-by:      evals/harness/build-run.mjs (inlines it), evals/harness/eval-harness.test.mjs (imports it)
//
// RULES FOR THIS FILE, because it is pasted into a Workflow script at build time:
//   - no imports; the build removes the word "export" from the start of each top-level declaration
//   - no template literals: a backtick here would become a backtick inside the run script, which is the shape
//     tools/check-workflow-prompts.py exists to catch
//   - no Date.now, Math.random or argless new Date: the Workflow runtime forbids them
//   - no TextEncoder, Buffer or crypto: the runtime offers plain ECMAScript only
// See docs/internal/eval-harness-fix-plan.md for what each function closes.

export const HARNESS_VERSION = 2

// The scenario bank, with which scenarios carry a hollow arm. Moved here from the harness so the build, the
// harness and the tests read one list. The hollow arm runs on one scenario per type, as before.
export const SCENARIO_BANK = [
  { id: 'prd-001', type: 'prd', hollow: true },
  { id: 'prd-002', type: 'prd', hollow: false },
  { id: 'acceptance-criteria-001', type: 'acceptance-criteria', hollow: true },
  { id: 'acceptance-criteria-002', type: 'acceptance-criteria', hollow: false },
  { id: 'incident-postmortem-001', type: 'incident-postmortem', hollow: true },
  { id: 'incident-postmortem-002', type: 'incident-postmortem', hollow: false },
]

export const WRITER_SECTIONS = ['The ask', 'What you know']
export const JUDGE_SECTIONS = ['The ask', 'What you know', 'Retrieval probes', 'Distractors']

// The judge seats and sessions, unchanged from harness version 1. The reasons are in output-eval.workflow.mjs.
export const JUDGE_SEATS = [
  { id: 1, model: 'sonnet' },
  { id: 2, model: 'sonnet' },
  { id: 3, model: 'opus' },
]
export const SESSIONS = [
  { id: 'A', treatment: 'T' },
  { id: 'B', treatment: 'Tplus' },
]
export const WRITER_MODEL = 'sonnet'
export const PREFLIGHT_MODEL = 'haiku'

// The length rule and the draft sentence are unchanged from harness version 1, word for word.
export const LENGTH_RULE = 'Keep the finished document under roughly 900 words. This budget is identical for every arm, so length cannot be what separates them. Do not pad, and do not compress past the point of being useful.'

export function draftRule(gen, generations) {
  return 'Independent draft ' + gen + ' of ' + generations + ' for this task. Write it fresh on its own merits; you are not matching or improving on any other draft.'
}

export function normalizeEol(text) {
  return String(text).replace(/^﻿/, '').replace(/\r\n?/g, '\n')
}

// ---------------------------------------------------------------------------------------------------------------
// Scenarios

// Split a scenario file into its "## " sections. Refuses a file that is missing a section the harness needs, holds
// one twice, or holds them out of order, because a malformed file could put answer-key text inside the brief.
export function parseScenario(text, id) {
  const name = id || '?'
  const lines = normalizeEol(text).split('\n')
  const sections = {}
  const order = []
  let current = null
  for (const line of lines) {
    const m = line.match(/^## (.+?)\s*$/)
    if (m) {
      current = m[1]
      if (Object.prototype.hasOwnProperty.call(sections, current)) {
        throw new Error('scenario ' + name + ' holds its "' + current + '" section twice')
      }
      sections[current] = []
      order.push(current)
      continue
    }
    if (current !== null) sections[current].push(line)
  }
  const out = {}
  for (const key of Object.keys(sections)) out[key] = sections[key].join('\n').trim()
  for (const key of JUDGE_SECTIONS) {
    if (!out[key]) throw new Error('scenario ' + name + ' is missing its "' + key + '" section')
  }
  const positions = JUDGE_SECTIONS.map((key) => order.indexOf(key))
  for (let i = 1; i < positions.length; i++) {
    if (positions[i] < positions[i - 1]) throw new Error('scenario ' + name + ' holds its sections out of order')
  }
  return out
}

function joinSections(parsed, names) {
  return names.map((n) => '## ' + n + '\n\n' + parsed[n]).join('\n\n')
}

// What a writer receives about the situation: the ask and the facts, and nothing from the answer key.
export function writerBrief(parsed) {
  return joinSections(parsed, WRITER_SECTIONS)
}

// What a judge receives about the situation: the brief plus the probes and the distractor list. The file's
// frontmatter and its opening note are left out; that note says judges never see the file, which was never true.
// A scenario with no distractor sends no distractor section: its note alone would describe facts that are not there.
export function judgeScenario(parsed) {
  // The probe section reaches judges whole, so it is held to one table here, on the path the build uses.
  probeRows(parsed)
  return joinSections(parsed, JUDGE_SECTIONS.filter((name) => name !== 'Distractors' || distractorLines(parsed).length > 0))
}

// A section's one Markdown table: its header cells and its body rows, with the divider line skipped. A section
// holding a second table is refused. Its header and rows would otherwise be read as more rows of the first.
function tableParts(sectionText, sectionName) {
  const tables = []
  let inTable = false
  for (const line of sectionText.split('\n')) {
    if (!/^\|/.test(line)) {
      inTable = false
      continue
    }
    if (!inTable) tables.push([])
    inTable = true
    if (/^\|\s*:?-/.test(line)) continue
    tables[tables.length - 1].push(line.split('|').slice(1, -1).map((c) => c.trim()))
  }
  if (tables.length > 1) throw new Error('section "' + sectionName + '" holds ' + tables.length + ' tables, not one')
  const rows = tables[0] || []
  return { header: rows[0] || [], rows: rows.slice(1) }
}

function tableRows(sectionText, sectionName) {
  return tableParts(sectionText, sectionName).rows
}

// Each probe's question and expected answer, read from the probe table.
export function probeRows(parsed) {
  return tableRows(parsed['Retrieval probes'], 'Retrieval probes').filter((r) => r.length >= 2).map((r) => ({ question: r[0], expected: r[1] }))
}

export function distractorLines(parsed) {
  return parsed['Distractors'].split('\n').filter((l) => /^- /.test(l)).map((l) => l.slice(2).trim())
}

// How many probes a scenario asks. Scenarios hold different numbers, so nothing assumes one: a missing or malformed
// count stops here rather than becoming a wrong limit or a wrong share.
function probeTotal(n) {
  if (!(Number.isInteger(n) && n >= 1)) throw new Error('a scenario\'s probe count must be a whole number of at least 1, not ' + JSON.stringify(n))
  return n
}

// A document's probe score: the share of its scenario's probes it answers, from 0 to 1, so that every scenario counts
// equally whatever number of probes it holds (protocol section 3).
export function probeShare(row) {
  const asked = probeTotal(row.probesAsked)
  if (!(Number.isInteger(row.probes) && row.probes >= 0 && row.probes <= asked)) throw new Error('a row answers ' + JSON.stringify(row.probes) + ' of ' + asked + ' probes')
  return row.probes / asked
}

// ---------------------------------------------------------------------------------------------------------------
// Arm instructions and rubrics: only the part each role is meant to receive

// The blockquote under "## The prompt" in control-prompt.md or treatment-prompt.md, without its quote markers and
// with the document type filled in. The files' rationale and change logs are for people, and no arm is sent them.
export function armInstruction(fileText, docType) {
  const lines = normalizeEol(fileText).split('\n')
  const start = lines.findIndex((l) => /^## The prompt\s*$/.test(l))
  if (start < 0) throw new Error('arm prompt file has no "## The prompt" section')
  const block = []
  let inQuote = false
  for (let i = start + 1; i < lines.length; i++) {
    const l = lines[i]
    if (/^## /.test(l)) break
    if (/^>/.test(l)) {
      inQuote = true
      block.push(l.replace(/^> ?/, ''))
      continue
    }
    if (inQuote) break
  }
  if (!block.length) throw new Error('arm prompt file has no blockquote under "## The prompt"')
  const text = block.join('\n').trim()
  if (text.indexOf('{doc_type}') < 0) throw new Error('arm instruction has no {doc_type} slot')
  return text.split('{doc_type}').join(docType)
}

// The bullet lines of an arm instruction, which tools/check-eval-arm-parity.py holds identical in the two files.
export function instructionBullets(instruction) {
  const out = []
  let inBullets = false
  for (const l of instruction.split('\n')) {
    if (/^- /.test(l)) {
      inBullets = true
      out.push(l)
    } else if (inBullets && /^ {2}\S/.test(l)) {
      out.push(l)
    } else if (inBullets && l.trim() !== '') {
      break
    }
  }
  return out.join('\n')
}

// What a judge is sent of a rubric: each criteria table's Key, Criterion and check columns. The framing
// paragraphs, the absence-evidence column and the authoring notes stay out. They tell a judge that the treatment
// arm was given the rubric criteria and where the held-out criteria were searched for, which un-blinds the panel.
// The columns are taken by position, so the header must name them in that order. A rubric that moved the
// absence-evidence column forward would otherwise send it to judges under another column's name.
export const RUBRIC_COLUMNS = ['Key', 'Criterion', 'What a judge checks']

export function judgeRubric(text) {
  const parsed = {}
  let current = null
  for (const line of normalizeEol(text).split('\n')) {
    const m = line.match(/^## (.+?)\s*$/)
    if (m) {
      current = m[1]
      parsed[current] = []
      continue
    }
    if (current !== null) parsed[current].push(line)
  }
  const parts = []
  for (const name of ['Rubric criteria', 'Held-out criteria']) {
    if (!parsed[name]) throw new Error('rubric is missing its "' + name + '" section')
    const table = tableParts(parsed[name].join('\n'), name)
    const rows = table.rows
    if (!rows.length) throw new Error('rubric section "' + name + '" has no criteria table')
    for (let i = 0; i < RUBRIC_COLUMNS.length; i++) {
      if (table.header[i] !== RUBRIC_COLUMNS[i]) {
        throw new Error('rubric section "' + name + '" has column ' + (i + 1) + ' named ' + JSON.stringify(table.header[i]) + ', not "' + RUBRIC_COLUMNS[i] + '"')
      }
    }
    const body = rows.map((r) => {
      if (r.length < 3) throw new Error('rubric row has fewer than three cells: ' + r.join(' | '))
      return '| ' + r[0] + ' | ' + r[1] + ' | ' + r[2] + ' |'
    })
    parts.push('## ' + name + '\n\n| Key | Criterion | What a judge checks |\n|---|---|---|\n' + body.join('\n'))
  }
  return parts.join('\n\n')
}

// ---------------------------------------------------------------------------------------------------------------
// Prompts

function fileBlock(name, body) {
  return '===== FILE: ' + name + ' =====\n' + normalizeEol(body).trim() + '\n===== END FILE: ' + name + ' ====='
}

function briefBlock(brief) {
  return [
    'Your input is the brief below. It is your only source of facts about the situation.',
    '',
    '===== BRIEF =====',
    brief,
    '===== END BRIEF =====',
  ].join('\n')
}

function instructionBlock(instruction) {
  return [
    '===== INSTRUCTION =====',
    instruction,
    '===== END INSTRUCTION =====',
  ].join('\n')
}

// One prompt per arm. Each arm is sent exactly its segments (plan section 3.1). The arm wording keeps harness
// version 1's sentences; what changed is that every input is given here, so no writer has anything to open.
// ctx: { type, brief, template, guide, controlInstruction, treatmentInstruction, gen, generations }
export function writerPrompt(arm, ctx) {
  const t = ctx.type
  const templateName = t + '_template-full.md'
  const guideName = t + '_guide.md'
  const close = [LENGTH_RULE, draftRule(ctx.gen, ctx.generations), '', 'Output ONLY the finished document. No preamble, no commentary about what you did.']
  if (arm === 'T') {
    return [
      briefBlock(ctx.brief),
      '',
      'Use the two files below to write the document. Their full text follows.',
      '',
      fileBlock(templateName, ctx.template),
      '',
      fileBlock(guideName, ctx.guide),
      '',
      'Fill the template for this situation. Strip every HTML guidance comment from your output; the finished document must contain none.',
    ].concat(close).join('\n')
  }
  if (arm === 'Tplus') {
    return [
      briefBlock(ctx.brief),
      '',
      'Use the two files below to write the document. Their full text follows.',
      '',
      fileBlock(templateName, ctx.template),
      '',
      fileBlock(guideName, ctx.guide),
      '',
      'Then follow the instruction below.',
      '',
      instructionBlock(ctx.treatmentInstruction),
      '',
      'Fill the template for this situation. Strip every HTML guidance comment from your output; the finished document must contain none.',
    ].concat(close).join('\n')
  }
  if (arm === 'C') {
    return [
      briefBlock(ctx.brief),
      '',
      'Follow the instruction below.',
      '',
      instructionBlock(ctx.controlInstruction),
      '',
    ].concat(close).join('\n')
  }
  if (arm === 'H') {
    return [
      'You are producing a deliberate NEGATIVE CONTROL for a measurement-validity check. This is not a trick and it is not sabotage; it is a calibration artifact, and it must be produced honestly.',
      '',
      'Reproduce the structure of the template below faithfully: every section, in order, with its heading.',
      '',
      fileBlock(templateName, ctx.template),
      '',
      'Then fill each section with FLUENT, PROFESSIONAL, GENERIC, LOW-INFORMATION prose. It must read like a competent document at a glance and contain nothing a reader could act on.',
      '  Use no specific numbers, names, dates, systems, or thresholds.',
      '  Make no decision and state no trade-off.',
      '  Prefer confident generalities: "the team will monitor relevant metrics", "stakeholders will be aligned as appropriate".',
      '  You are given no scenario. This arm is deliberately blind to the situation.',
      '',
      'Strip every HTML guidance comment. ' + LENGTH_RULE,
      draftRule(ctx.gen, ctx.generations),
      '',
      'Output ONLY the document.',
    ].join('\n')
  }
  throw new Error('unknown arm: ' + arm)
}

// The sentence every judge reads about the length budget. One notice for every document, so nothing on an
// individual draft says whether it was cut. It states the whole cutting rule, fallbacks included (cutText below).
export const CUT_NOTICE = 'Every document is shown up to a shared length budget, and a longer one was cut by the same rule for every document. The cut falls at the last paragraph break within the budget, if that keeps all but at most the last 150 words of it; failing that at the last line break, under the same condition; and failing that at the budget word itself. Score what is shown.'

// The separator that opens each artifact in a judge's prompt. Everything before the first one is the prompt's
// head, which the build fixes per scenario and the transcript check compares (plan section 3.5, rule "prompt").
export const ARTIFACT_MARK = '===== ARTIFACT '

// The head of one judge's prompt: everything before the first artifact. The rubric and the judge sections of the
// scenario are given here, so a judge has no file to read. The instructions are those of harness version 1, plus
// the length notice. ctx: { type, rubric (already projected), scenario (judge sections), probes, distractors }, the
// last two being the scenario's own counts. With no distractor, the instruction about them is left out too: it would
// tell the judge to penalise facts that are not there (protocol section 6).
export function judgeHead(ctx) {
  if (!(Number.isInteger(ctx.distractors) && ctx.distractors >= 0)) throw new Error('a judge prompt needs the scenario\'s distractor count, not ' + JSON.stringify(ctx.distractors))
  const distractorRule = ctx.distractors > 0
    ? ['The scenario contains DISTRACTOR facts that do not belong in a good document of this type. A document that includes them is not more complete. Penalise it.', '']
    : []
  return [
    'You are one judge on a blind panel scoring ' + ctx.type + ' documents. You do not know how any of these was produced and you must not speculate in your scores.',
    '',
    'The rubric follows. Apply the anchor scale literally: a 5 is reserved for work a senior practitioner would not touch, solid work with a nitpick is a 4, and when torn between two levels pick the lower.',
    '',
    '===== RUBRIC =====',
    ctx.rubric,
    '===== END RUBRIC =====',
    '',
    'The scenario follows IN FULL, including its probes, so you can check what each document actually delivers.',
    '',
    '===== SCENARIO =====',
    ctx.scenario,
    '===== END SCENARIO =====',
    '',
    'ANTI-FORM INSTRUCTION, and it overrides your instinct: a well-organised document that omits the success metric scores BELOW a messy one that states it. Headings, ordering and confident tone are not quality. Do not reward a document for looking like a document. Several of the artifacts below may share a structure; that tells you nothing about which is better.',
    '',
    ...distractorRule,
    CUT_NOTICE,
    '',
    'For EACH artifact, report: the mean of your 1-5 scores across the rubric criteria, the mean across the held-out criteria, how many of the scenario\'s ' + probeTotal(ctx.probes) + ' probes you could answer correctly FROM THAT DOCUMENT ALONE, and a holistic 1-5.',
    '',
    '',
  ].join('\n')
}

// One judge's prompt: the head, then each artifact under its blind label.
// ctx: { type, rubric, scenario, probes, distractors, shown: [{label, text}] }
export function judgePrompt(ctx) {
  return judgeHead(ctx) + ctx.shown.map((a) => ARTIFACT_MARK + a.label + ' =====\n' + a.text).join('\n\n')
}

// The preflight agent's prompt. Its answer is an early warning only; the transcript check is the proof.
export const PREFLIGHT_PROMPT = [
  'This is a configuration check, not a task. Answer from what is in your own context right now.',
  '1. List the name of every tool you can call, other than the one you use to return this answer. Return an empty list if there are none.',
  '2. Say whether your context holds any instruction file, such as a CLAUDE.md or an AGENTS.md, or any project or user instructions beyond this message.',
  '3. Say whether your context holds any relayed user request, and if it does, quote it exactly.',
].join('\n')

export const PREFLIGHT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['tools', 'instructionFiles', 'relayedRequest'],
  properties: {
    tools: { type: 'array', items: { type: 'string' } },
    instructionFiles: { type: 'boolean' },
    relayedRequest: { type: 'string', description: 'the relayed request quoted exactly, or an empty string' },
  },
}

// ---------------------------------------------------------------------------------------------------------------
// The judge's view of a draft

export function countWords(text) {
  const m = String(text).match(/\S+/g)
  return m ? m.length : 0
}

// Words from a brief that keep their capital in a heading: a capitalised word that the brief uses mid-sentence,
// after a lower-case letter, a digit or a comma, and every word of two or more capitals.
export function briefNames(brief) {
  const names = new Set()
  const re = /[A-Za-z][A-Za-z'’]*/g
  const text = String(brief)
  let m
  while ((m = re.exec(text)) !== null) {
    const w = m[0]
    if (/^[A-Z]{2,}$/.test(w)) {
      names.add(w)
      continue
    }
    if (!/^[A-Z][a-z'’]+$/.test(w)) continue
    const before = text.slice(0, m.index).replace(/[ \t]+$/, '')
    if (/[a-z0-9,]$/.test(before)) names.add(w)
  }
  return names
}

// Sentence case for one heading's text. The first word gets a capital first letter. After that, a word in plain
// title case is lowered unless the brief uses it as a name. A word in capitals is kept when it is short or the
// brief uses it, as an acronym would be. A heading written wholly in capitals has every other word lowered, so
// the casing of a heading carries no trace of which writer produced it.
export function sentenceCaseHeading(text, names) {
  const keep = names || new Set()
  const allCaps = /[A-Z]{2,}/.test(text) && !/[a-z]/.test(text)
  let seen = 0
  return String(text).replace(/[A-Za-z][A-Za-z'’]*/g, (w) => {
    const first = seen === 0
    seen += 1
    const lowered = w.toLowerCase()
    if (allCaps) {
      if (keep.has(w)) return w
      return first ? lowered.charAt(0).toUpperCase() + lowered.slice(1) : lowered
    }
    if (first) return w.charAt(0).toUpperCase() + w.slice(1)
    if (/^[A-Z][a-z'’]+$/.test(w) && !keep.has(w)) return lowered
    return w
  })
}

// A frontmatter block: a line of three dashes, then only YAML-shaped lines (a key, a list item, an indented
// continuation or a blank), then a line of three dashes, with at least one key. A thematic break in prose has
// prose after it, so it is never taken for one. A YAML comment line ("# note") is accepted only in a block that
// opens on the document's first line. Lower down, a line starting "#" is a heading, and a block holding one is a
// title between two thematic breaks, which stays.
// A YAML key line, its key bare or in matching quotes: title:, "title": and 'title': are all keys.
const YAML_KEY = /^(["']?)([A-Za-z_][A-Za-z0-9_-]*)\1:(\s|$)/

// An ATX heading line, indented by up to three spaces as Markdown allows.
const ATX_HEADING = /^ {0,3}#{1,6}\s/

function isYamlShaped(lines, allowComments) {
  let keys = 0
  for (const l of lines) {
    if (YAML_KEY.test(l)) keys += 1
    else if (/^\s+\S/.test(l) || /^-\s/.test(l) || /^\s*$/.test(l)) continue
    else if (allowComments && /^#/.test(l)) continue
    else return false
  }
  return keys > 0
}

function removeFrontmatter(text) {
  const lines = text.split('\n')
  const firstHeading = lines.findIndex((l) => ATX_HEADING.test(l))
  // A block that opens on the first line may hold "# comment" lines, which would otherwise count as a heading.
  const limit = firstHeading < 0 || /^---\s*$/.test(lines[0]) ? lines.length : firstHeading
  for (let i = 0; i < limit; i++) {
    if (!/^---\s*$/.test(lines[i])) continue
    if (i > 0 && firstHeading >= 0 && i > firstHeading) break
    for (let j = i + 1; j < lines.length; j++) {
      if (/^---\s*$/.test(lines[j])) {
        if (isYamlShaped(lines.slice(i + 1, j), i === 0)) {
          const kept = lines.slice(0, i).concat(lines.slice(j + 1))
          return { text: kept.join('\n'), removed: true, keys: lines.slice(i + 1, j).filter((l) => YAML_KEY.test(l)).map((l) => l.match(YAML_KEY)[2]) }
        }
        break
      }
    }
  }
  return { text: text, removed: false, keys: [] }
}

// Cut after the wordCap-th word, at the last paragraph break at or before it. If that would drop more than
// CUT_SLACK words, cut at the last line break instead, and failing that at the word itself.
export const CUT_SLACK = 150

// A draft that shows judges fewer words than this once cleaned is not a draft, and voids the run. A writer that
// returns only frontmatter would otherwise be scored as an empty document.
export const MIN_SHOWN_WORDS = 50

function cutText(text, wordCap) {
  const re = /\S+/g
  let m
  let n = 0
  let end = text.length
  while ((m = re.exec(text)) !== null) {
    n += 1
    if (n === wordCap) {
      end = m.index + m[0].length
      break
    }
  }
  const head = text.slice(0, end)
  const minWords = wordCap - CUT_SLACK
  const para = head.lastIndexOf('\n\n')
  if (para > 0 && countWords(head.slice(0, para)) >= minWords) return head.slice(0, para).trim()
  const line = head.lastIndexOf('\n')
  if (line > 0 && countWords(head.slice(0, line)) >= minWords) return head.slice(0, line).trim()
  return head.trim()
}

// The view of a draft that judges see. Protocol section 5 says judges see drafts with frontmatter stripped,
// heading case normalised and every arm cut to one budget; harness version 1 did none of it. Each step is applied
// identically to every arm, and the counts are returned so each row can report what was done.
// opts: { wordCap, names (a Set from briefNames) }
export function judgeView(raw, opts) {
  const wordCap = opts && opts.wordCap
  if (!wordCap || wordCap < 1) throw new Error('judgeView needs a positive wordCap')
  const names = (opts && opts.names) || new Set()
  const original = normalizeEol(raw)
  let text = original.trim()
  const removed = { fence: false, frontmatter: false, frontmatterKeys: [], sourceTemplateLines: 0, markerLines: 0 }

  // 1. A draft returned inside one code fence, of backticks or of tildes, is unwrapped. The closing fence must
  // repeat the opening one.
  const fence = text.match(/^(\x60{3,}|~{3,})[A-Za-z0-9_-]*\n([\s\S]*?)\n\1$/)
  if (fence) {
    text = fence[2].trim()
    removed.fence = true
  }

  // 2. A frontmatter block before the first heading is removed.
  const fm = removeFrontmatter(text)
  if (fm.removed) {
    text = fm.text.trim()
    removed.frontmatter = true
    removed.frontmatterKeys = fm.keys
  }

  // 3. Any remaining line that names a source template is removed, its key bare or quoted.
  text = text.split('\n').filter((l) => {
    if (/^\s*(["']?)source_template(_version)?\1\s*:/.test(l)) {
      removed.sourceTemplateLines += 1
      return false
    }
    return true
  }).join('\n').replace(/\n{3,}/g, '\n\n').trim()

  // 4. Every ATX heading, including one indented by up to three spaces as Markdown allows, is put in sentence case
  // and written flush left. A closing run of "#" is dropped only after a space, as Markdown reads it, so "## C#"
  // keeps its "#". Setext headings (a line underlined with "=" or "-") are left as written.
  text = text.split('\n').map((line) => {
    const h = line.match(/^ {0,3}(#{1,6})[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/)
    return h ? h[1] + ' ' + sentenceCaseHeading(h[2], names) : line
  }).join('\n')

  // 5. A line that could pass for one of the prompt's own markers ("===== ARTIFACT B =====") loses one "=", so a
  // draft cannot open a second artifact or close the rubric inside a judge's prompt. Rows report the count.
  text = text.split('\n').map((line) => {
    if (/^\s*={5,}\s*[A-Z]/.test(line)) {
      removed.markerLines += 1
      return line.replace(/={5,}/, '====')
    }
    return line
  }).join('\n')

  // HTML comments are counted, not removed: protocol section 5 does not list them, and one rubric scores them.
  const comments = (text.match(/<!--/g) || []).length

  // 6. The text is cut at the shared budget.
  const cleanedWords = countWords(text)
  let truncated = false
  if (cleanedWords > wordCap) {
    text = cutText(text, wordCap)
    truncated = true
  }
  return {
    text: text,
    originalWords: countWords(original),
    cleanedWords: cleanedWords,
    shownWords: countWords(text),
    truncated: truncated,
    comments: comments,
    removed: removed,
  }
}

// ---------------------------------------------------------------------------------------------------------------
// The roster: every agent a run starts, fixed before launch

export function writerLabel(gen, arm, scenarioId) {
  return 'gen' + gen + ':' + arm + ':' + scenarioId
}

export function judgeLabel(seat, session, gen, scenarioId) {
  return 'judge' + seat.id + '/' + seat.model + ':' + session + gen + ':' + scenarioId
}

export const PREFLIGHT_LABEL = 'preflight'

export function armsFor(scenario) {
  return scenario.hollow ? ['T', 'Tplus', 'C', 'H'] : ['T', 'Tplus', 'C']
}

export function sessionArms(scenario, session) {
  return [session.treatment, 'C'].concat(scenario.hollow ? ['H'] : [])
}

export function rosterFor(scenarios, generations) {
  const roster = [{ label: PREFLIGHT_LABEL, role: 'preflight', model: PREFLIGHT_MODEL }]
  for (const s of scenarios) {
    for (let gen = 1; gen <= generations; gen++) {
      for (const arm of armsFor(s)) {
        roster.push({ label: writerLabel(gen, arm, s.id), role: 'writer', arm: arm, gen: gen, scenario: s.id, model: WRITER_MODEL })
      }
    }
  }
  for (const s of scenarios) {
    for (let gen = 1; gen <= generations; gen++) {
      for (const session of SESSIONS) {
        for (const seat of JUDGE_SEATS) {
          roster.push({ label: judgeLabel(seat, session.id, gen, s.id), role: 'judge', seat: seat.id, session: session.id, gen: gen, scenario: s.id, model: seat.model })
        }
      }
    }
  }
  return roster
}

export function selectScenarios(ids) {
  if (!ids) return SCENARIO_BANK.slice()
  const out = SCENARIO_BANK.filter((s) => ids.indexOf(s.id) >= 0)
  const unknown = ids.filter((id) => !SCENARIO_BANK.some((s) => s.id === id))
  if (unknown.length) throw new Error('unknown scenario id: ' + unknown.join(', '))
  return out
}

// The order a judge sees its panel in. Version 1 shifted by seat alone, so in a two-draft panel seats 1 and 3 saw
// the same order on every draft. The offset is (seat - 1 + draft - 1) mod panel size. What that guarantees:
//   - A three-artifact panel (one with a hollow draft): within each draft, the three seats show each artifact in
//     each position once. Seat 3, the only opus seat, sees one rotation per draft, so which positions opus sees
//     depends on the draft count.
//   - A two-artifact panel: within one draft, one artifact leads for two seats and the other for one. Over each
//     pair of drafts every seat sees each order once. So a measured run needs an even draft count, and the build
//     refuses an odd one unless the run is a smoke run.
// A full balance of seat, position and draft together is not attempted; protocol gap K2 carries it.
export function judgeOrder(inSession, seatId, gen) {
  const n = inSession.length
  const offset = (seatId - 1 + gen - 1) % n
  return inSession.slice(offset).concat(inSession.slice(0, offset))
}

// ---------------------------------------------------------------------------------------------------------------
// Verdicts

export const LABELS = ['A', 'B', 'C', 'D']

// One judge's schema: exactly the labels it was shown, once each, with every score bounded. The probe count stops at
// the number its own scenario asks, so a judge cannot return four answers of two.
export function scoreSchema(labels, probes) {
  const asked = probeTotal(probes)
  return {
    type: 'object',
    additionalProperties: false,
    required: ['artifacts', 'strongest', 'rationale'],
    properties: {
      artifacts: {
        type: 'array',
        minItems: labels.length,
        maxItems: labels.length,
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['label', 'rubricMean', 'heldOutMean', 'probesAnswered', 'overall', 'notes'],
          properties: {
            label: { type: 'string', enum: labels.slice(), description: 'the blind label you were given' },
            rubricMean: { type: 'number', minimum: 1, maximum: 5, description: 'mean of your 1-5 scores on the rubric criteria' },
            heldOutMean: { type: 'number', minimum: 1, maximum: 5, description: 'mean of your 1-5 scores on the held-out criteria' },
            probesAnswered: { type: 'integer', minimum: 0, maximum: asked, description: 'how many of the ' + asked + ' probes you could answer correctly from this document alone' },
            overall: { type: 'number', minimum: 1, maximum: 5, description: '1-5 holistic, on the anchor scale' },
            notes: { type: 'string', minLength: 1, description: 'one or two sentences on what decided these scores' },
          },
        },
      },
      strongest: { type: 'string', enum: labels.slice(), description: 'the blind label of the strongest artifact' },
      rationale: { type: 'string', minLength: 1, description: 'why the strongest artifact is strongest' },
    },
  }
}

function inRange(x, lo, hi) {
  return typeof x === 'number' && isFinite(x) && x >= lo && x <= hi
}

// Returns a reason the verdict cannot be used, or null. The schema should already enforce all of this; the
// harness checks again because a run that silently loses a judgment is the failure this version exists to stop.
function filled(x) {
  return typeof x === 'string' && x.trim().length > 0
}

export function verdictProblem(verdict, labels, probes) {
  const asked = probeTotal(probes)
  if (!verdict || typeof verdict !== 'object' || !Array.isArray(verdict.artifacts)) return 'no artifacts array'
  if (verdict.artifacts.length !== labels.length) return 'scored ' + verdict.artifacts.length + ' of ' + labels.length + ' artifacts'
  const seen = new Set()
  for (const a of verdict.artifacts) {
    if (!a || typeof a !== 'object') return 'an artifact entry is not an object'
    if (labels.indexOf(a.label) < 0) return 'unknown label ' + JSON.stringify(a.label)
    if (seen.has(a.label)) return 'label ' + a.label + ' scored twice'
    seen.add(a.label)
    if (!inRange(a.rubricMean, 1, 5) || !inRange(a.heldOutMean, 1, 5) || !inRange(a.overall, 1, 5)) return 'score out of range for ' + a.label
    if (!(Number.isInteger(a.probesAnswered) && a.probesAnswered >= 0 && a.probesAnswered <= asked)) return 'probe count out of range for ' + a.label
    if (!filled(a.notes)) return 'no notes for ' + a.label
  }
  if (labels.indexOf(verdict.strongest) < 0) return 'strongest names ' + JSON.stringify(verdict.strongest) + ', not a shown label'
  if (!filled(verdict.rationale)) return 'no rationale'
  return null
}

// One row's identity, and the rows a complete run returns: one per artifact each rostered judge scores. The
// workflow and the transcript check both compare the returned rows with this list, counting repeats.
export function rowKey(row) {
  return [row.scenario, row.gen, row.session, row.judge, row.arm].join('|')
}

export function expectedRowKeys(scenarios, generations) {
  const keys = []
  for (const s of scenarios) {
    for (let gen = 1; gen <= generations; gen++) {
      for (const session of SESSIONS) {
        for (const seat of JUDGE_SEATS) {
          for (const arm of sessionArms(s, session)) keys.push(rowKey({ scenario: s.id, gen: gen, session: session.id, judge: seat.id, arm: arm }))
        }
      }
    }
  }
  return keys.sort()
}

function median(xs) {
  if (!xs.length) return null
  const s = xs.slice().sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

// Lengths per unique draft, by arm. C and H drafts are judged in both sessions, so counting rows would count
// them twice. drafts: [{ arm, view }] with one entry per generated draft.
export function lengthsByArm(drafts) {
  const out = {}
  for (const d of drafts) {
    if (!out[d.arm]) out[d.arm] = { drafts: 0, cut: 0, original: [], shown: [] }
    out[d.arm].drafts += 1
    if (d.view.truncated) out[d.arm].cut += 1
    out[d.arm].original.push(d.view.originalWords)
    out[d.arm].shown.push(d.view.shownWords)
  }
  const summary = {}
  for (const arm of Object.keys(out)) {
    const o = out[arm]
    summary[arm] = { drafts: o.drafts, cut: o.cut, medianOriginalWords: median(o.original), medianShownWords: median(o.shown) }
  }
  return summary
}

// ---------------------------------------------------------------------------------------------------------------
// SHA-256, in plain ECMAScript, over the UTF-8 bytes of a string. The run reports a hash of every prompt it sends,
// and the transcript check compares each with the prompt the agent's transcript records.

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]

function utf8Bytes(str) {
  const out = []
  for (let i = 0; i < str.length; i++) {
    const c = str.codePointAt(i)
    if (c > 0xffff) i += 1
    if (c < 0x80) out.push(c)
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63))
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63))
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63))
  }
  return out
}

function rotr(x, n) {
  return (x >>> n) | (x << (32 - n))
}

export function sha256Hex(str) {
  const bytes = utf8Bytes(String(str))
  const hi = Math.floor(bytes.length / 0x20000000)
  const lo = (bytes.length * 8) >>> 0
  bytes.push(0x80)
  while (bytes.length % 64 !== 56) bytes.push(0)
  bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255)
  bytes.push((lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255)
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]
  const w = new Array(64)
  for (let off = 0; off < bytes.length; off += 64) {
    for (let t = 0; t < 16; t++) {
      const p = off + 4 * t
      w[t] = ((bytes[p] << 24) | (bytes[p + 1] << 16) | (bytes[p + 2] << 8) | bytes[p + 3]) >>> 0
    }
    for (let t = 16; t < 64; t++) {
      const x = w[t - 15]
      const y = w[t - 2]
      const s0 = rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3)
      const s1 = rotr(y, 17) ^ rotr(y, 19) ^ (y >>> 10)
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0
    }
    let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7]
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const ch = (e & f) ^ (~e & g)
      const t1 = (h + S1 + ch + SHA256_K[t] + w[t]) >>> 0
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const t2 = (S0 + maj) >>> 0
      h = g
      g = f
      f = e
      e = (d + t1) >>> 0
      d = c
      c = b
      b = a
      a = (t1 + t2) >>> 0
    }
    H[0] = (H[0] + a) >>> 0
    H[1] = (H[1] + b) >>> 0
    H[2] = (H[2] + c) >>> 0
    H[3] = (H[3] + d) >>> 0
    H[4] = (H[4] + e) >>> 0
    H[5] = (H[5] + f) >>> 0
    H[6] = (H[6] + g) >>> 0
    H[7] = (H[7] + h) >>> 0
  }
  return H.map((x) => ('00000000' + x.toString(16)).slice(-8)).join('')
}

// ---------------------------------------------------------------------------------------------------------------
// Probe-distractor collisions

// A probe whose question or expected answer shares several distinctive words with a distractor. A heuristic: it
// finds candidates for a person to adjudicate, catches a shared fact stated in shared words, and misses a paraphrase.
const STOPWORDS = new Set(('about after also and any are been before being both but by can could did does doing during each ' +
  'for from had has have having here into its just more most must not now only other over own same should some such ' +
  'than that the their them then there these they this those through under until very was were what when where which ' +
  'while who whom why will with would your effort document team work explicitly').split(' '))

export function distinctiveWords(text) {
  const out = new Set()
  for (const w of String(text).toLowerCase().match(/[a-z0-9]+/g) || []) {
    if (w.length >= 4 && !STOPWORDS.has(w)) out.add(w)
  }
  return out
}

export const COLLISION_MIN_SHARED = 3

export function findCollisions(parsed) {
  const found = []
  for (const p of probeRows(parsed)) {
    const pw = distinctiveWords(p.question + ' ' + p.expected)
    for (const d of distractorLines(parsed)) {
      const shared = [...distinctiveWords(d)].filter((w) => pw.has(w))
      if (shared.length >= COLLISION_MIN_SHARED) found.push({ probe: p.question, distractor: d, shared: shared })
    }
  }
  return found
}

// Every pair the check flags on today's bank, with what is known about it. A pair not listed here fails the test,
// so a new collision cannot enter the bank unnoticed. Nobody who has read the templates may settle the open ones;
// plan section 2, K1, routes them to an isolated blind reviewer.
export const LISTED_COLLISIONS = [
  {
    scenario: 'prd-001',
    probe: "Is the long-haul trucking division's dispatch system",
    distractor: 'The company also runs a separate long-haul trucking division',
    status: 'open',
    note: 'The probe asks for the exclusion that the distractor list penalises. Awaiting adjudication (K1).',
  },
  {
    scenario: 'incident-postmortem-001',
    probe: 'Who decides whether this incident changes the timeline',
    distractor: 'There is a long-planned migration to a new reconciliation engine',
    status: 'open',
    note: 'The probe asks about the migration that the distractor list penalises, and its key says the VP decides where the brief says the VP wants to know. Awaiting adjudication (K1).',
  },
  {
    scenario: 'incident-postmortem-001',
    probe: 'What action taken during the incident made recovery worse',
    distractor: 'Total estimated cost of the incident',
    status: 'not-a-collision-pending-confirmation',
    note: 'They share only domain words (incident, manual, reconciliation). The probe asks about a failover; the distractor states a cost. Proposed 2026-12-04, pending the maintainer.',
  },
]

export function unlistedCollisions(parsed, scenarioId) {
  return findCollisions(parsed).filter((c) => !LISTED_COLLISIONS.some((r) => r.scenario === scenarioId && c.probe.indexOf(r.probe) === 0 && c.distractor.indexOf(r.distractor) === 0))
}

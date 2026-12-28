# Plan: the eval harness gives every agent exactly its inputs, and each run proves it

Status: **proposed 2026-12-04, revised after five adversarial reviews and two completed smoke runs, the second of
which passed on 2026-12-05. It awaits the maintainer's read. On 2026-12-05 the maintainer kept the launch policy
provisional until K1 to K4 are fixed (section 8).** It implements the second half of rank 2 in the 2026-11-24 research synthesis: repair the eval harness before
any sixth run. The decisions are recorded in
[ADR 0096 (the eval harness controls every agent's inputs)](decisions/0096-the-eval-harness-controls-every-agents-inputs.md),
which stays proposed until the maintainer accepts it. Section 8 lists the choices that are the maintainer's, and
section 9 records the review.

**The short version.** The efficacy eval asks LLM writers to draft documents and LLM judges to score them. Nine
things reached those agents, or happened to their output, that the [protocol](eval-protocol.md) does not provide
for. This plan puts every input inside the agent's prompt and removes every tool. It switches the extras off at
launch and cleans drafts before judging. A new check reads each run's transcripts and fails the run if anything else
got through. Four further problems are recorded and not fixed here, and each one blocks a sixth run until it is
settled.

---

## 1. What is wrong, measured

Every count below was measured on 2026-12-03 or 2026-12-04 from the run transcripts and raw rows. The September run
is the 2026-09-03 two-scenario run, with 38 agents. The October run is the 2026-10-23 four-scenario run, with 76.

| # | Problem | Evidence | Who it reached |
|---|---|---|---|
| P1 | **Judges could consult an advisor model while scoring.** The maintainer's settings turn on an advisor (`advisorModel`), and every subagent inherits it | September: 12 of 24 judges received advice. October: 7 of 48 received advice, and all 76 agents carry the advisor attachment | Judges, both runs |
| P2 | **The session's own context reached every agent.** The global instruction files, this repository's `AGENTS.md`, the auto-memory index, the skill list, MCP server instructions, the account identity, the permission-mode text and a working directory inside this repository were all injected | October: all 76 agents, all 8 control writers among them. September's runtime recorded only the tool and skill listings, which reached all 38 agents; the record is silent on the rest | Every arm |
| P3 | **The launch message reached every agent.** The runtime relays the message that started the run to each agent, under a header saying it outranks the task | October: all 76 agents received a message about an unrelated research crawl. September: none recorded | Every arm, October |
| P4 | **Writers were kept from the answer key by instruction only.** Each T, T+ and C writer was told to read the scenario file and skip its probes and distractors, which sit in the same file. Hollow writers were told not to read it | 36 of the 42 writers across both runs: 12 of 14 in September and 24 of 28 in October. The other six were hollow writers | Writers |
| P5 | **Judges saw drafts as written.** Protocol section 5 says frontmatter is stripped, heading case normalised and both arms truncated to one budget. The harness did none of it | September: 18 of 24 judges were shown a draft whose frontmatter names its template, all 12 matched-session judges among them. October: 9 of 48. Treatment drafts also ran longer (below) | Judges |
| P6 | **Judges read the whole rubric file.** It tells them the treatment arm "has effectively been told" the rubric criteria and that a gap there is expected. Its held-out table cites template files and searches of them | 24 of 24 September judges and 48 of 48 October judges opened their rubric file | Judges |
| P7 | **Two arms read whole prompt files that coach them differently.** The control's file explains that a weak control fakes efficacy. The matched treatment's file names the independent variable and says the scenario has an answer key | Every C and T+ writer was pointed at its whole file; the parity check compares only the shared bullet block | C and T+ writers |
| P8 | **An incomplete panel passes silently.** The harness drops a short generation, judges any two surviving drafts, and drops a verdict it cannot un-blind. The score schema has no bounds | Read from the code; not observed in a published run | The summary |
| P9 | **Judge order repeats in two-draft panels.** The rotation shifts by seat number, so seats 1 and 3 see the same order. Protocol section 5 says order is randomised per session | Read from the code. In every panel without a hollow draft, the treatment is shown first to two of three judges | Judges |

**Length was not matched either**, and the missing truncation in P5 is why it reached judges. Every treatment draft in
September exceeded the 900-word instruction (median 986 words for T and 1,065 for T+), against 1 of 4 control drafts
(median 863). In October, 7 of 8 T+ drafts exceeded it (median 993), against 4 of 8 control drafts (median 888).

**No draft in either run left a guidance comment in.** All 42 drafts, 14 in September and 28 in October, were
checked for `<!--`, and none had one.

### What was tested on 2026-12-04, and what it rules out

Four mechanisms were tested before this design was chosen, because two of them looked like the obvious fix and are
not.

| Mechanism | Test | Result |
|---|---|---|
| An agent definition with a `tools` allowlist | The existing `blind-probe-author` agent (WebSearch and WebFetch only) was asked to call the advisor | **It had the advisor and called it.** Its transcript holds an advisor result |
| An empty `tools` list, or `disallowedTools: advisor` | Three test agents in a fresh headless session | **All three had the advisor and called it.** No agent-definition field removes it |
| The environment variable `CLAUDE_CODE_DISABLE_ADVISOR_TOOL=1` | The same test, with the variable set at launch | **No advisor in the session or its subagent.** Their transcripts carry no `advisorModel` field at all |
| The agent field `omitClaudeMd: true` | Two test agents, one with the field and one without | **The field kept every instruction file out.** The other agent's transcript holds the global rules |

So the advisor is switched off where the session starts, and the instruction files are switched off in the agent
definition. Both are then checked in the transcripts, because a switch that someone forgets is the failure this plan
exists to catch.

**The transcripts can carry that proof.** The October runtime records each injected item as a typed attachment
(`instructions`, `advisor_tool`, `skill_listing` and thirteen more), and it records each agent's system prompt. So
the check can hold each role to an allowlist of attachment types, instead of searching the text for a header. The
September runtime recorded only two types, so for that run several rules can only report "not recorded".

---

## 2. Goal and non-goals

**Goal.** Every writer and every judge receives exactly the inputs the protocol names, and nothing else. Each run
leaves evidence of that, and a script checks the evidence before any number from the run is used.

**Known, and not fixed here.** Each of these is a protocol or instrument decision, not a harness defect. Each is
recorded in the protocol by this work, and **each blocks a sixth run** until it is settled:

| # | Problem | Why it is not fixed here |
|---|---|---|
| K1 | **Three scenario keys reward answers their briefs do not support.** In `prd-001`, a probe asks about the long-haul dispatch exclusion that the distractor list also penalises. In `incident-postmortem-001`, the key says the VP of Payments Ops *decides* the migration timeline within 48 hours, but the brief says the VP *wants to know* within 48 hours, and the migration is also a distractor. In `acceptance-criteria-002`, two probes key one answer to decisions the brief leaves open | Changing what earns credit or a penalty changes the scoring instrument. Protocol section 6 gives that to a blind author, and the author must not be anyone who has read the templates and rubrics, which this plan's author has. October judges also treated the migration both ways. *(2026-12-07: the blind review run gave each dispute an outcome under a fixed rule, recorded in [the blind review plan](eval-blind-review-plan.md), section 10. K1 stays open until a later pull request changes the keys.)* *(2026-12-26: **fixed**. The removals are applied to the scenario files, after a scoring amendment the maintainer approved.)* |
| K2 | **Three gate calculations differ from the protocol.** Hollow separation sets T+ over every scenario against H over hollow scenarios only. The agreement gate pools different drafts, so judges who agree on every draft can still fail it. Protocol section 4's absolute bar and criterion floors cannot be checked, because rows keep only means | Gate definitions are protocol decisions, and decision B in the synthesis (split the discrimination gate) belongs with them |
| K3 | **A probe can be credited from the wrong document.** One judge sees the expected answers and every draft in the panel, then reports only a count per draft | Separating the reader from the grader changes what the probe measure is |
| K4 | **The blind author is not isolated either.** The 2026-12-04 test showed `blind-probe-author` has the advisor. Its definition has no `omitClaudeMd`, so by the same test it receives the instruction files (inferred, not measured) | It is fixed by running the author through this plan's launcher, which K1's adjudication needs first. *(2026-12-05: [the blind review plan](eval-blind-review-plan.md) fixes the part K1 needs, with tool-less reviewers started through this launcher, and prepares the K1 review run without launching it. The web-enabled author stays open as K4b, and until it is fixed that agent must not author or change any scoring instrument.)* *(2026-12-06: the maintainer accepted the plan's five defaults. They add a key check, in which isolated checkers test each key against its brief, and the run launches only on the maintainer's go, after one more Codex review.)* *(2026-12-07: the review run `2026-12-07_k1-review` ran once and was admitted. Its rules remove 10 of the 30 probes and 4 distractors, and each K1 dispute reaches an outcome; [the blind review plan](eval-blind-review-plan.md), section 10, records them. K4b is unchanged.)* |

**Also not in this plan:** a lean arm beside the full one, new scenarios, a redraw of the held-out criteria
(protocol section 4, Fix 2), and the sixth run itself.

---

## 3. Design

### 3.1 Every input goes into the prompt, through a build step

Workflow scripts cannot read files, so today's harness tells agents to read them. That is how writers could reach
the answer key and judges the rubric's notes. A new build script, `evals/harness/build-run.mjs`, reads every input
once and writes a self-contained run script that holds exactly what each role is sent:

| Input | Taken from | Sent to |
|---|---|---|
| The brief: "The ask" and "What you know" | each scenario | T, T+ and C writers |
| The judge scenario: the brief plus "Retrieval probes" and "Distractors", without the file's frontmatter or opening note | each scenario | judges |
| The template, full size, and the guide | each type's bundle | T and T+ writers; H gets the template only |
| The arm instruction: the blockquote under "The prompt", with the document type filled in | `control-prompt.md` and `treatment-prompt.md` | C gets the control's, T+ the treatment's |
| The judge rubric: the anchor sentence, then the Key, Criterion and check columns of both criteria tables | each type's rubric | judges |

Everything else in those files stays out: the arm files' rationale and change logs, and the rubric's framing
paragraphs, absence evidence and authoring notes. A unit test compares the bullet block actually rendered for C and
for T+, so the parity rule now covers what is sent, not only the files.

The source harness, `output-eval.workflow.mjs`, stays the one place the run logic lives. The build copies it,
inserts the inputs as JSON data and the shared functions as code, and writes the result to the gitignored folder
`evals/harness/build/`. Running the source unbuilt fails with an instruction to build first. The build normalises
every input to LF, records a SHA-256 of each one, and asserts that the built bytes are UTF-8 with LF endings and no
byte-order mark. Building twice from the same tree gives identical bytes, which a test proves.

The build also writes the run's **roster**: every agent the run should start, by label, role, arm or seat, and
requested model. It is fixed before launch, so the check compares what ran against it.

### 3.2 Writers and judges have no tools and no instruction files

A definitions file, `evals/harness/eval-agents.json`, declares two agent types:

| Agent type | Used for | Tools | Instruction files | System prompt |
|---|---|---|---|---|
| `eval-writer` | All four arms | none | omitted (`omitClaudeMd: true`) | "Do the task in the message, and return only what it asks for." |
| `eval-judge` | All judge seats, and the preflight check | none | omitted | the same sentence |

The sentence is identical for every arm and asks for nothing about quality, so it cannot pull against the hollow
arm's instruction. The file is passed to the run session with `--agents`. It is not placed in `.claude/agents/`, so
it never appears in the maintainer's other sessions.

A writer with no tools cannot open the scenario file, the templates or the rubric. Whether a schema-bound judge with
no tools can still return its structured answer was unproven until the smoke run (section 6). It can: under the
shipped definition, the runtime offered each judge one tool, the structured return. What another definition would
be offered was not tested. The check pins that offer in code and requires exactly one accepted return. "No tools"
for a judge therefore means none but that one.

### 3.3 One command launches a run with the extras switched off

A launcher, `evals/harness/run-eval.mjs`, replaces the hand-typed Workflow call:

1. It refuses a malformed or already-used output name. It refuses a working tree with uncommitted changes, except
   for a smoke run. Unless `launch.json` says `"provisional": false` in so many words, it refuses every run except a
   smoke run *(and, from 2026-12-05, a review run, judged as final: see
   [the blind review plan](eval-blind-review-plan.md), decision D1)*. It refuses a number option that is not a whole number, or that is too large to be held exactly, and a
   timeout outside 1 to 480 minutes. A smoke run refuses any draft count but one and any scenario but its own,
   rather than overriding them. For a measured run it also refuses an odd draft count and any word cap but 900, the
   length every writer is told (section 3.4).
2. It runs the build in memory, resolving every path from its own folder rather than from a fixed checkout. A bad
   option therefore stops the launch before anything is written. It then reserves the run's name by creating the
   local ids file exclusively, so a second launch under the same name stops there. Only then does it write the build
   into a folder named for the run.
3. It makes a new, empty folder in the system's temporary directory and copies the built script into it as
   `run.workflow.mjs`. That folder is the session's working directory, so nothing the session sees names the
   library. If the temporary directory lies inside the checkout, the launch stops before any session starts. The
   paths are compared as written and again with links resolved, so a junction into the checkout counts as inside.
   Before the fifth review only the written form was compared, and a junction passed.
4. It starts a headless session in that folder. Each switch closes a channel that reached agents in an earlier run:

   | Switch | What it closes |
   |---|---|
   | `CLAUDE_CODE_DISABLE_ADVISOR_TOOL=1` | The advisor, which no agent-definition field removes (section 1) |
   | `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1` and `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` | The maintainer's user-level CLAUDE.md, its rule files and the auto-memory section of the system prompt. The first smoke attempt showed the launching session loads all three despite `--setting-sources project` (section 6). Both names come from the installed CLI, not from its documentation |
   | Removing every inherited variable whose name starts with `CLAUDE` or `MCP_`, and the `ANTHROPIC_` variables that set an endpoint, extra headers or a model (`ANTHROPIC_BASE_URL`, `ANTHROPIC_CUSTOM_HEADERS`, `ANTHROPIC_MODEL`, `ANTHROPIC_SMALL_FAST_MODEL` and every `ANTHROPIC_DEFAULT_*`), in any letter case | A launch from inside a working session would otherwise pass on that session's account, id, proxy and model choices. `CLAUDE_CONFIG_DIR` stays, because the sign-in lives there. Only the names removed are recorded |
   | `--setting-sources project`, in a folder with no project settings | The maintainer's user settings, hooks and default model |
   | `--strict-mcp-config`, with no MCP configuration | MCP servers and their instructions |
   | `--disable-slash-commands` | Skills and the skill listing |
   | `--agents` with the definitions file | The two eval agent types, with no tools and no instruction files |
   | `--tools Workflow,Read` | Every other built-in tool. Read has to exist, because the Workflow tool refuses a script path in a session that cannot call Read; the first smoke attempt failed on exactly that. The launching session never needs to call it, and the transcript check fails it if it calls anything but Workflow |
   | `--allowedTools Workflow` | A permission prompt for Workflow. This flag only pre-approves a tool; `--tools` decides which tools exist |
   | `--model sonnet` | The launching session's model, which no agent inherits, because every agent names its own |
   | `--session-id` with a new id, and `--system-prompt-snapshot on` | Finding the session without parsing output, and a recorded system prompt for the check |

   No switch removes the account's email address. The CLI attaches it to the launching session as session context
   whenever the sign-in carries one. An API-key sign-in, which `--bare` requires, probably avoids it; that is read
   from the CLI's code, not tested. The smoke run showed that it does not reach Workflow agents: each agent carried a
   session context whose context was empty. The check therefore admits an agent's session context only when its
   context is exactly an empty mapping and its `rendered` field is missing, null, an empty list or an empty string
   (section 3.5). The check does not require an agent to carry a session context at all.

   The launch sentence goes to standard input, which is then closed. It asks for the script to be run with no args
   and waited for, and for each agent to complete its task exactly as written. The session gets eight hours by
   default, and `--timeout-minutes` can set a shorter limit. A session that runs longer is stopped and the run is
   void.
5. It finds the session's folder by its id. Exactly one folder must hold it. A session whose folder holds anything
   but one workflow record, whose record cannot be read or is not a JSON object, or whose record has no result, is
   void. So is a session that prints no readable result, an empty output included, and one whose output does not
   report the subtype `success` with its error flag false. A zero exit status is not taken as a finished run,
   because the Workflow tool returns before its agents do. When no folder holds the session, there is nothing to
   check, so the transcript check does not run. The launcher then says whether the session left a transcript
   without a workflow or agent folder, which is how the first smoke attempt read, and the provenance record names
   the reason. When the folder is found, the check runs even if the record has no result.
6. It writes the raw rows to a staging file beside the local ids and runs the transcript check (section 3.5) on
   that file. The rows are published only when the check passes, the launch had no problem, and the rows hold none
   of this machine's strings; otherwise they stay in staging. The strings are the session and workflow ids, every
   agent id the check found, the session's folders, the home and configuration folders, the checkout's own path,
   and the value of any variable with `EMAIL` in its name that the launcher removed, when that value holds an `@`.
   Each is searched for as written, with forward slashes, with escaped backslashes and escaped as a JSON string, in
   any letter case, both in the rows' text and in every string the rows parse to. A string shorter than four
   characters is not searched for, and an email address the launcher did not remove is outside the scan. A local
   check report whose agent ids cannot be read keeps the rows in staging, because the scan would lack them. Once
   the name is reserved, the provenance record is written, even on a void run, a timeout or a launcher error, and
   so are the local ids, so the reason is on record and the transcripts can be found. A bad option or a failed
   build stops the launch before the reservation, and then nothing is written. The check report is written
   whenever the check is started: an error the check did not expect fails every rule and is still reported.

A measured run writes its check report and provenance record into `evals/results/`, and its raw rows beside them
once they are published. A smoke run writes the same files into `_local/eval-runs/`, because it tests the launcher
and measures nothing. The provenance record names the git commit, whether the tree was clean, the CLI's version
number when it opens what `--version` prints (otherwise nothing), the launch flags and sentence, the hash of the built script, the definitions file, the launch file, the
check and every input, and the hash of the raw file. It names each variable removed when the name is a plain
upper-case name, and counts the others, so a name cannot carry an address into the record. It records how the
session says it ended: its result subtype, from the CLI's own list, `unrecognised` when off it, or nothing when absent, its error flag, its turn
count, and the number of refused tools, each named only when it is Workflow or Read. The session's own text stays
out, because it can quote a local path. It holds a SHA-256 of the session and workflow ids, not the ids. It records
a launcher error by its code, never by its message, because a message can hold a path on this machine. The ids go into a gitignored file under `_local/eval-runs/`, because they
are handles to this machine's transcripts and mean nothing in the repository. The check's local report goes beside
them (section 3.5).

### 3.4 What changes inside the harness

- **A preflight agent runs first.** It is an `eval-judge` agent on Haiku that reports its tools, whether any
  instruction file is in its context, and any request relayed to it. The run stops before any writer starts if any
  answer is wrong, and the stop does not quote a relayed request. A relayed request is read after trimming, so a
  report of whitespace alone counts as none. The stop does quote the tools list the agent reported, which section 9
  records as a limit. It stops by
  throwing, so the run returns no result and no gates, and the launcher records it as void. Its output goes into no
  scored context. It is an early warning; the transcript check is the proof.
- **Each arm's prompt carries its inputs inline**, per the table in section 3.1. The sentences that told writers what
  not to read are gone, because there is nothing left to read. The length rule and the draft-number sentence are
  unchanged.
- **Judges see each draft through one shared function**, applied identically to every arm:
  1. unwrap a draft that arrives inside one code fence, of backticks or of tildes, closed by the same fence;
  2. remove a frontmatter block, which must sit before the first heading and hold only YAML-shaped lines, so a
     thematic break in prose is never taken for one. A key may be bare or in matching quotes. A block that opens on
     the draft's first line may also hold YAML comment lines. One October draft put a title line above its block;
  3. remove any remaining `source_template` line, its key bare or quoted;
  4. put each ATX heading in sentence case and write it flush left, including one indented by up to three spaces.
     In a heading with lower-case letters, a word stays capitalised when it is written in capitals, carries an
     inner capital, or appears capitalised mid-sentence in the scenario's brief, which keeps names like Oak Park. A
     heading written wholly in capitals keeps only the words the brief uses, so `## API SLA` becomes `## Api sla`
     unless the brief names them. A closing run of `#` marks is removed only after a space, so a heading such as
     `## C#` keeps its name;
  5. shorten any line that starts with five or more `=` signs and then a capital letter to four `=` signs, so no
     draft can imitate the line that separates one artifact from the next in a judge's panel. The row counts each
     line changed;
  6. cut the draft after the cap's word, at the last paragraph break before it, if that keeps all but at most the
     last 150 words. Failing that, cut at the last line break, under the same 150-word condition, and failing that
     at the cap's word itself.

  Three shapes are left as limits, each pinned by a test so a change to it must change this list too. A Setext
  heading, a line underlined with `=` or `-`, is left as written. A line shaped like a YAML key between two
  thematic breaks before any heading, such as `Decision: defer`, is read as frontmatter and removed. The all-capitals
  rule above lowers acronyms the brief does not use.
- **HTML comments are counted, not removed.** Protocol section 5 does not list them, one rubric scores whether they
  remain, and no draft in either run left one.
- **No marker is placed on a cut draft.** The judge prompt tells every judge, in the same words, that any document
  may have been cut at the shared budget, and by the three-step rule above, 150-word condition included. Section 8
  records the alternative.
- **A rubric or probe section must hold exactly one table.** A second table would otherwise be read as more rows of
  the first, and its columns would reach judges under the first table's names, so the build refuses it. The table
  reader counts only lines that open with a pipe. Since the fifth review the build also refuses a probe section
  that gives no probe row, or that holds other than one divider row, a line of pipes, colons, dashes and spaces.
  That catches a second table written without outer pipes, which otherwise reached judges unread. A rubric section
  has no such divider count.
- **The judge order shifts by draft number as well as by seat.** In a three-draft panel, each draft is shown once
  in each position across the three seats. In a two-draft panel, each seat sees each order once over each pair of
  drafts, so the build refuses an odd draft count for a measured run. The same schedule repeats across scenarios
  and sessions, which protocol section 5's "randomised per judging session" does not describe. A counterbalanced
  schedule stays with K2. Each row records the position its draft was shown in.
- **The run is complete or it is void.** Every rostered agent must return. A writer result under 200 characters
  fails the run rather than vanishing from it, and so does a draft that shows judges fewer than 50 words once
  cleaned. Each judge's schema lists exactly the labels it was shown, bounds every score, and requires a non-empty
  note per label and a rationale. A verdict with a missing note, a "strongest" label it was not shown, or no
  rationale fails the run, and so does a verdict that cannot be un-blinded. The rows must then match, key for key
  and with no duplicates, the set the build expects. An incomplete run reports `VOID, incomplete run` in every gate.
- **Every row records the draft's original, cleaned and shown word counts, whether it was cut, and its comment
  count.** The summary reports lengths per unique draft by arm, because C and H drafts are judged in both sessions
  and would otherwise count twice. On a void run, the summary counts only the drafts that reached a judging panel.
- **The returned `meta` names the harness version, the input hashes, the word cap, and a SHA-256 of every prompt
  sent**, keyed by agent label. The preflight's report of what reached it is kept as a digest and a length, never
  as text.
- **The build computes the prompts on its own.** From the inputs alone, it records each writer's prompt hash, each
  scenario's judge-prompt head (everything before the first artifact), the preflight prompt, and the full set of
  rows the run must return. The check compares the transcripts with those, so a wiring mistake that the run
  reports faithfully still fails.

Nothing else moves: the four arms, the two judging sessions, the three seats and their models, the gate
definitions (K2), and `analyze.mjs` on any earlier file.

### 3.5 A transcript check proves each run

A new script, `tools/check-eval-run.py`, reads one run's workflow record, its journal, its agent transcripts, the
launching session's transcript and the build record. It fails the run on any of these 14 rules:

| Rule | Fails when |
|---|---|
| Records | The session holds any workflow record besides the one being checked, that record has no journal, or a journal line cannot be read. A check that cannot read the record stops, and fails every rule it did not reach |
| Parent | The launching session received any message but the launch sentence, the one result of its Workflow call, the run's completion notice and the runtime's reminders of tools used; received a tool result for any other call; carried an attachment with no type, of a type no role's allowlist holds or the policy never allows, such as instruction files, or with a key its type does not list; called any tool but Workflow; or called Workflow other than once, on the run script, with no args. The notice must arrive after the Workflow call's result, be closed, and name this run's task id, read from the Workflow call's result, the Workflow call itself and a completed status. Each required value must appear in it once, and the opening and closing tag of the frame and of each required field must each appear once, whitespace inside a tag allowed. Fields the policy does not name are not checked, and tag-shaped text inside a field is counted as a tag. A reminder must be a whole record, marked as meta by the runtime, arriving after the Workflow call's result. It must be exactly the policy's frame around one or more distinct tool names, each offered to a role the policy defines. The check records how many reminders it saw, and the parent's attachment types |
| Result | The run does not report harness version 2, does not report itself complete, or returns rows that differ from the set the build expects |
| Roster | An agent in the roster did not run, ran twice, or did not return; an agent ran that the roster does not hold; one agent id was started twice; a result names no agent, names an agent the journal never started, sits under a key other than the one that started its agent, or appears twice; an agent's returned answer is not the one its transcript shows, which is a writer's last text block and the input of a judge's accepted structured return; the transcripts read are not the roster; or an agent transcript has no journal start, or sits outside the workflow's folder |
| Args and script | The run had any args, its script differs from the built script by one byte, or the build was made under a different launch policy |
| Launch message | An agent is relayed a request a number of times other than the policy's count, or a relayed request is anything other than the launch sentence in a well-formed frame. The count is none for a headless launch, as the smoke run showed, and was once for the interactive October run. A policy whose count is not 0 or 1 is malformed: every rule fails, and this one names the problem. The launcher refuses any count but 0, because it always launches headless, so a typo of 1 cannot pass a launched run. Leading and trailing whitespace is ignored in the comparison |
| Prompt | The computed task an agent received differs from the prompt the build computed for it, or from the one the run reports, or its frame is malformed. For a judge, the build computes only the head of the task, everything before the first artifact, because the drafts are not known until the run; the run's hash of the whole task covers the rest |
| Extra messages | An agent received any further message, any content block other than text or a tool result, a text block whose text is not a string, content that is neither a string nor a list of blocks, a record of a type the policy does not list, or a line that is not a JSON object. Content written as one string is read as one text message and checked like any other |
| Attachments | An attachment has no type, a type outside its role's allowlist, or a key outside the keys its type is known to carry. `instructions`, `advisor_tool` and `skill_listing` are never allowed, and the check pins those three in code. A `session_context` is allowed only when its context is exactly an empty mapping and its `rendered` field is missing, null, an empty list or an empty string, so any content in it fails, an email address included. A malformed attachment policy fails every rule, and this one names it: a section other than the four the policy defines, an allowlist for a role other than the three, a list that is not of distinct non-empty strings, a never-allowed list that omits a pinned type or shares a type with an allowlist, an allowed type with no key list, a `mustBeEmpty` entry naming a field its type does not carry, or a `session_context` admitted with no `mustBeEmpty` entry or with a key list other than its type and that field. A deferred tool listing fails when any of its fields offers a tool outside the role's offer, holds an entry with no readable name, or points at an announcement the transcript does not hold |
| Agent type | An agent did not run as its role's agent type, or on the model the roster requested, or its record names no requested model |
| System prompt | Any recorded system prompt, from the snapshot or from the request sent on the wire, lacks its role's sentence from the definitions file or holds forbidden text; a request on the wire records no system prompt, or records it as anything but a string or a list whose every member holds exactly a type of `text` and a string text; a snapshot's system prompt cannot be read; or agents of one role on one model ran with different sets of distinct system prompts |
| Advisor | Any record carries `advisorModel`, an advisor call or an advisor result, including a failed one, or a request offers the advisor |
| Tools | A writer is offered a tool, calls one, or receives a tool result. A judge or the preflight is offered anything but the structured return, is not offered it on every request, calls anything else, or does not end with exactly one accepted structured return. The runtime must record that answer once, after the call, naming it and holding exactly its input. A call or result whose id is not a non-empty string, or a tool result that answers no call, fails. Agents of one role must be offered identical tool definitions, the advisor's aside. The offers are pinned in code, writers none and the other two roles the structured return alone, so a policy that differs is malformed: every rule fails, and this one names it |
| Models | A response's model is not shaped like a Claude model id, is outside its role's family, one role mixes model versions, the agent's answer names no model, or the agent was requested on a model with no family. The three families are pinned in code |

A rule that reads per-agent transcripts fails when no transcript was read, so an empty run cannot pass. A frame must
start with the exact header the policy records, and every non-empty line of its body must be indented by two
spaces, so a frame line inside the body would be forged. An empty body line needs no indent, because it holds
nothing to forge. A message whose frame prefix itself differs from the policy is not
recognised as a frame at all, so it fails as an extra message even while the policy is provisional. A judge whose
first structured return the runtime rejected may try again. The check reads only the rejection's error flag, not
its text, because only one rejection has been sampled; section 6 lists that path. In October, each role on each
model ran with exactly one system prompt, so the system-prompt condition on sets does not fire on a real run's
normal variation. A request recorded twice is the same evidence twice and does not count as a second prompt.

The policy lives in `evals/harness/launch.json`, with one top-level flag, `provisional`. It covers what the smoke run
must confirm on the current CLI: the frame headers, the record types, the keys each attachment type carries, the
tools each role is offered, the task id in the Workflow call's result, the shape of the completion notice, and the
text that acknowledges an accepted structured return. They were taken from the October transcripts, written by CLI
2.1.307 in an interactive session, not a headless one. While the flag is anything but `false`, a difference in a
frame header, the task id, the notice or the acknowledgement is recorded in the report rather than failed, and the
launcher refuses every run except a smoke run (or, from 2026-12-05, a review run, which the check judges as final
whatever the flag says). A policy that omits the flag counts as provisional. The build
records the policy's hash, and the check fails a run built under a different policy. The smoke run's review sets
the policy and clears the flag. A record the check cannot read is a failure, not a pass, and an error the check did
not expect fails every rule. Some content is admitted without being judged: a notice field the policy does not
name, the rendered text of an attachment type a role's allowlist admits, on an agent or on the launching session,
and the launching session's own system prompt and offers (section 9).

Three values came from the 2026-12-04 smoke run itself, launched headless on CLI 2.1.329: `relayedRequests`, the
number of relayed launch sentences each agent gets; `attachments.mustBeEmpty`, which names the one field of
`session_context` that must be an empty mapping; and `parent.toolsReminder`, the frame of the runtime's reminder to
the launching session. The reminder's separator, a comma and a space, is inferred from the runtime's own format, not
observed: the smoke run's one reminder named one tool. Section 8 records why each was set. The check validates the
whole policy before it reads any record, because the build and the check read the same file, and a typo both agree
on would otherwise pass unseen. A malformed policy fails every rule: the rule that owns each problem names it, and
every other rule reports "not checked". Before the fifth review the check read the launching session first and
failed only the owning rule. Under five of eight malformed policies that review tried, a leaking run passed, and
the other three crashed the check.

It prints the models by role and requested model, so the two Sonnet judge seats form one group. It also prints
digests of any relayed text, and each rule's count of failing agents. A failure that belongs to a group, such as
two system prompts within one role, is charged to every agent in the group. A failure of the policy itself is
charged to the run, not to any agent, and no agent is read under it. For a version-2 run, its public JSON report holds no message text and no
agent id in the fields that name agents. A runtime-supplied name reaches it only when shaped like the plain name it
should be: a label on the roster, a Claude model id, a built-in tool name or a type name. That test is a shape, not
a list, so a word-shaped value in a type field, such as an agent id written where a record type belongs, would
still appear as written. Anything else appears as a digest, and the tool names a deferred listing offered appear only in the local report. A second, local
report beside the ids holds the ids and text, for diagnosis. A legacy check has no roster, so it shows a recorded
label only when it has the harness's own label shape, and names an unlabelled agent by a digest of its id. Its
reports still stay on this machine, because they describe runs this change does not publish.

`analyze.mjs` reads the six earlier raw files, recognised by their reviewed digests, exactly as before. Any other
file must report harness version 2 as a number and be named `NAME_raw.json`. Beside it must sit a check report and a
provenance record that both passed, under a final policy, for a measured run, and that both name that file's hash.
The hash is a SHA-256 of the file's bytes with line endings made LF, so a CRLF checkout of the same file still
matches. It reads the file's bytes once, then hashes and parses that one copy. For version-2 files it labels session
A's comparison "session A, unmatched treatment" instead of "pilot-comparable".

**What the check defends against.** It defends against runtime leakage, where the runtime gives an agent something
the design excludes, and against operator error, such as a run launched by hand or wired to the wrong inputs. It
does not defend against a forged transcript folder. Every record it reads is written on this machine, so someone
who can write there could write a folder that passes. The check also does not prove how a run was launched: a hand
launch with the exact sentence and call passes the parent rule, and it is `analyze.mjs` that refuses such a run,
because it has no launcher provenance record.

A fixture-based self-test fails each of its single defects on exactly its rule, and holds its special-case
assertions; `python tools/test-check-eval-run.py` prints the count. *(Corrected 2026-12-05: this sentence gave the
counts, 105 defects and 84 assertions, which the blind review plan's review fixture made stale. The fixture
described next is the eval fixture.)* Its fixture
takes the smoke run's headless shape: no relayed sentence, an empty session context first, one tools reminder after
the Workflow result, and the launching session's own attachments, its session context holding a placeholder email
among them. Each policy typo the fourth and fifth reviews named is a special case under which every rule must fail
and the owning rule must name the problem. A one-off mutation test after the fifth review loosened 68 guards and
three pairs; 65 of the 71 failed a case, and section 9 explains the six that did not. A mutant that survives shows
a case the tests do not distinguish, so this is evidence about the tests, not proof of the guards. Run against
September and October, the check must fail both, and the table below records which rules fire and which report
"not recorded" for each run (AC-11).

**What the check finds on the two earlier runs, 2026-12-04.** The check ran in its legacy mode, which has no roster or
build to compare against. September's runtime recorded no agent labels and did not frame its messages, so the check
infers each agent's role from the first words of its task. Several rules hold the earlier design to the new
standard: a writer that reads files was the design then, and it fails the tools rule now. A failure here marks a
difference from version 2, and only the launch message, the attachments and the advisor rows mark contamination.

| Rule | September: 38 agents, 14 writers and 24 judges | October: 76 agents, 28 writers and 48 judges |
|---|---|---|
| Records | Fails. Its session holds 4 workflow records | Fails. Its session holds 17 workflow records |
| Parent | Not recorded. The run was launched from a working session, so a legacy check does not read it | Not recorded, the same way |
| Result | Fails. It reports no harness version and no completeness, and no build record exists to reconcile its rows | Fails, the same way |
| Roster | Not recorded. No roster existed | Not recorded, the same way |
| Args and script | Fails. The run took a scenario list as args, and no build record exists | Fails, the same way |
| Launch message | Not recorded. The messages are unframed, so a relayed request cannot be told apart from the task | **Fails on 76 of 76.** Every agent was relayed the maintainer's unrelated request about a crawl. Under the headless policy, the relay itself now fails as well |
| Prompt | Not recorded. The run reported no prompt hashes | Not recorded, the same way. A replay of the recorded script did reproduce all 76 prompts |
| Extra messages | Passes | Passes |
| Attachments | **Fails on 38 of 38.** Every agent carries a skill listing and a tool listing that names tools | **Fails on 76 of 76.** Every agent carries instruction files, a session context that is not empty, the advisor, auto mode, MCP instructions and a skill listing |
| Agent type | Fails on 38 of 38. Every agent ran as the default workflow subagent | Fails on 76 of 76, the same way |
| System prompt | Not recorded. The runtime kept no system prompt | Fails on 76 of 76. Neither the snapshot nor the request on the wire holds a role sentence, which did not exist then |
| Advisor | **Fails on 38 of 38.** Every agent had the advisor. 15 judges called it: 12 received advice, and 3 calls failed | **Fails on 76 of 76.** Every request offered it. 22 judges called it: 7 received advice, and 15 calls failed |
| Tools | Fails on 38 of 38. No request was recorded on the wire, so what each agent was offered is unknown. Writers read files, ran commands and wrote files, as designed. All 24 judges read files | Fails on 76 of 76. Every agent was offered Bash, Edit and other tools. All 28 writers and all 48 judges read files, as designed |
| Models | Passes. Writers and Sonnet judges ran on `claude-sonnet-5`, Opus judges on `claude-opus-5` | Passes. Writers and Sonnet judges ran on `claude-sonnet-5`, Opus judges on `claude-opus-5-5` |

The advisor counts differ from section 1 only in what they count. Section 1 counts judges that received advice. The
check counts calls and callers and does not tell advice from a failed call; the split in this table comes from a
separate count of the advisor results. No writer in either run called the advisor. Each session also holds agent
transcripts from other work in it: 16 in September's and 60 in October's. A legacy check records them, and a
version-2 check fails on any such transcript.

Rerun after the third review's fixes, and again after the fourth's, both runs keep every status in the table. The stricter roster rule found
nothing new in either: every writer's journal return equals its last text block, and every judge's equals its
accepted structured return, in all 38 September and all 76 October agents. September's runtime wrote no record of
a structured answer, so that check reports "not recorded" there, inside a tools rule that already fails.

### 3.6 The scenario bank is guarded, not edited

The scenario files do not change in this work (K1). A collision check joins the harness tests. It compares each probe
and its expected answer with each distractor by shared distinctive words, and flags a pair at three or more. It is a
heuristic, so it finds candidates for a person to adjudicate, and it says so wherever it is described:

- the two known collisions in K1 are listed as **open, awaiting adjudication**;
- one flagged pair in `incident-postmortem-001`, the failover probe against the cost distractor, shares only domain
  words. It is listed as **flagged, not a collision, pending the maintainer's confirmation**;
- any other flagged pair fails the test.

### 3.7 The protocol and the run documentation follow the code

- **Protocol section 5** gains a dated note on what judges are now shown and how, and that a run whose transcript
  check fails is void.
- **Protocol section 6** records that writers receive the brief by construction, and records K1 and K4.
- **Protocol section 4** records K2, and **section 3** records K3.
- **Protocol section 7** adds the transcript check's report and the provenance record to what a write-up publishes.
- **`evals/README.md`** replaces the Workflow line with the launcher command and the smoke run.
- **Both earlier write-ups** gain a dated pointer from their known-limitations sections to this fix.

---

## 4. Acceptance criteria

| AC | Criterion | How it is shown |
|---|---|---|
| AC-1 | Each arm's prompt holds exactly its segments from section 3.1. No writer prompt holds a probe question, an expected answer, either answer-key heading or the file's opening note | Unit tests on each arm's draft-one prompt for every scenario, on every writer prompt a built measured run sends, both drafts included, and on a synthetic scenario whose key holds a unique marker string |
| AC-2 | The C prompt holds no template, guide or rubric text. The H prompt holds the template and no brief, guide or rubric text | Unit test |
| AC-3 | Every judge prompt holds the projected rubric and all four judge sections, and none of the rubric's framing, absence evidence or authoring notes. A rubric or probe section with a second table is refused | Unit tests on the rendered prompt and on a second-table rubric |
| AC-4 | The C and T+ instructions, extracted and filled in for each type, share a byte-identical bullet block, and neither holds the files' rationale. Every C and T+ prompt a measured run sends holds its instruction verbatim | Unit tests on the extracted instructions and on the sent prompts |
| AC-5 | The cleaning function handles a wrapping fence of backticks or tildes, leading frontmatter with bare or quoted keys and with or without comment lines, the October title-line shape, a thematic break, malformed metadata, comments, all-capital headings, acronyms, brief names, indented headings, headings that end in `#`, and lines that imitate an artifact marker. It cuts at a paragraph break, or by the two fallbacks the judge notice describes, and the notice states the 150-word condition. The three limits in section 3.4 hold as described | Unit tests with fixtures for each shape |
| AC-6 | A scenario missing a section, or with a duplicated or misplaced one, fails the build | Unit test |
| AC-7 | The build is deterministic, its output parses as the runtime wraps it, and its bytes are UTF-8 and LF with no byte-order mark | Unit test, by running the built script against stubbed runtime functions |
| AC-8 | Running the source harness unbuilt fails with the build instruction | Unit test |
| AC-9 | The dry run returns exactly the rows the build expects, with the length and position fields, and sends each agent the prompt the build computed on its own, for a smoke build and a measured one. A missing or malformed verdict, a verdict with an empty note, and a draft that shows too few words, frontmatter with quoted keys included, each void the run, and every gate then reads void | Unit tests of the built script with stubbed agents |
| AC-10 | The transcript check fails each single-defect fixture on exactly its rule, passes the clean one, and holds its special cases | `tools/test-check-eval-run.py` in CI |
| AC-11 | The check fails September and October, and a table records which rules fire and which cannot be observed for each | Run locally once; the transcripts are machine-local |
| AC-12 | The collision check flags exactly the three listed pairs on today's bank, each matched once, and fails on a new one | Unit test in CI |
| AC-13 | `analyze.mjs` gives byte-identical output on all six earlier raw files before and after this change. It refuses every other file unless a passing, final, measured check report and provenance record sit beside it, both naming the file's LF-normalised SHA-256 | Run locally on all six, a digest test on October, and unit tests of each refusal |
| AC-14 | A smoke run through the launcher passes the transcript check | Ran on 2026-12-04 with the maintainer's go. Void on three expectations that describe a clean headless run (section 6). The section 8 policy changes are made, and the maintainer approved one second smoke run under them. **Passed on 2026-12-05**: `2026-12-05_smoke-3` passed all 14 rules and recorded no policy difference (section 6) |
| AC-15 | The protocol, the eval README, the CHANGELOG and both write-ups describe the new procedure and K1 to K4, and every gated count is current | The local gate, then a read against this plan |

---

## 5. Tasks, in order

1. Add the shared functions module, `evals/harness/eval-lib.mjs`, with its unit tests (AC-1 to AC-6, AC-12).
2. Add the build script, the roster and the agent definitions file (AC-7).
3. Rework the source harness: built inputs, agent types, preflight, cleaning, completeness, order and the new row
   fields (AC-8, AC-9).
4. Add the transcript check and its self-test (AC-10), then run it against September and October (AC-11).
5. Add the launcher and the `analyze.mjs` guard (AC-13).
6. Add one CI step, "Eval harness self-tests", running the Node tests and the check's self-test.
7. Update the protocol, the eval README, the CHANGELOG, the two write-ups, ADR 0096, the ADR index and the gated
   counts (AC-15).
8. Run the second adversarial review over the code and this plan together, and apply its findings.
9. Run the local gate, then open the pull request, held for the smoke run and the maintainer's read.
10. Run a third review, focused on whether each finding marked fixed in section 9 is fixed, and record it there.
11. Reproduce each of the third review's counterexamples as a failing fixture before fixing it, then fix, retest and
    record the result in section 9.

---

## 6. Verification, and what only a real run can prove

The unit tests, the launcher tests and the check's self-test prove the prompts, the cleaning, the launcher's
arguments and the bookkeeping without running any agent. The launcher tests use a fake session that writes the files
a real one would. Fifteen things they cannot prove, because each depends on the runtime:

- that an `--agents` definition with no tools and `omitClaudeMd` takes effect for **Workflow** agents, as it did
  for Agent-tool subagents in the 2026-12-04 tests;
- that a judge with no tools can still return its structured answer;
- that the environment variable reaches Workflow agents;
- that the built script loads in the Workflow runtime, and that the record keeps it byte for byte;
- which attachment types a clean agent still carries, which sets the allowlist in the launch policy;
- that a headless session waits for its workflow to finish before it exits;
- that the session still signs in once the parent session's variables are removed;
- that the switches in section 3.3 remove the session context, the skill listing and the MCP instructions;
- whether a headless session relays the launch sentence to its agents at all. If it does not, the launch-message rule
  needs its expected count changed from one to none, and the plan records that;
- that `--tools Workflow,Read` is accepted beside `-p`, and still lets Workflow agents make their structured return;
- that the installed CLI, 2.1.329, writes the request records on the wire that the tools and system-prompt rules
  read. The check fails a run that has none;
- that the frame headers recorded from CLI 2.1.307 still hold. A difference is recorded while the policy is
  provisional;
- whether a clean Workflow agent is still offered a placeholder for deferred tools, which the policy does not allow;
- that the launching session's first message is exactly the launch sentence, and that each later message is a
  completion notice. The smoke run below found a runtime reminder among them too, which the check now admits;
- that a headless session's Workflow result names its task id as `Task ID:`, that its one completion notice has the
  shape the policy records, and that the runtime acknowledges an accepted structured return with the text the
  policy records. The October values come from an interactive session, and a difference is recorded while the
  policy is provisional.

**The first smoke attempt, 2026-12-04.** It started no agent. The launching session called the Workflow tool once,
and the tool refused the script path, because a session without Read cannot load one. The session cost about
USD 0.08 and wrote no workflow folder, so the launcher reported only that no session folder was found. Its
transcript still answered four of the fifteen:

- The session signs in after the parent session's variables are removed.
- Its first message is exactly the launch sentence.
- `--tools Workflow` is accepted beside `-p`, but it stops the Workflow tool from loading the script. The launcher
  now names Read as well (section 3.3).
- The switches did not remove the session context. The launching session carried the user-level CLAUDE.md, five rule
  files, the auto-memory section of its system prompt, and the account's email address. The skill listing and MCP
  instructions were gone.

A probe session with the two switches added in section 3.3, asked only to reply OK, carried no instruction files
and no memory section. Its system prompt fell from 7,539 to 5,071 characters. The email address remained, as
section 3.3 explains.

The CLAUDE.md switch also changes the first question. With it set, no Workflow agent can receive instruction files
whatever its definition says. So the smoke run shows that `omitClaudeMd` and the switch together keep instruction
files out, and no longer shows `omitClaudeMd` alone. The configuration tested is the one that ships.

**The second smoke attempt, `2026-12-04_smoke-2`, the smoke run itself.** It ran on commit `ad8ae886` from a clean
tree. All eleven agents ran, and the run returned the eighteen expected rows. The agents' records span 43 seconds,
and the session reported USD 0.49, which may not include the agents. The transcript check voided it on three rules and passed the other eleven. What it showed:

- Each agent ran as its eval type, on the model the roster asked for. Writers were offered no tool and called none.
  Judges and the preflight were offered only the structured return and used it once, and the runtime recorded each
  answer. No record carries the advisor. No agent carried instruction files or a deferred-tool placeholder.
- The built script loaded and the record kept it byte for byte. Every computed task matched the build, inside a
  frame header that matched the one recorded from CLI 2.1.307.
- The CLI writes the request records the tools and system-prompt rules read. Each role on each model got one
  system prompt. Read in full, each holds the role sentence and the runtime's generic workflow notes, and nothing
  that names the library, a template or an arm.
- The headless session waited for the workflow, got its task id as `Task ID:`, and got one completion notice of the
  shape the policy records. The structured-return acknowledgement matched the policy text. No policy difference was
  recorded.
- **Fail, launch-message:** no agent received the launch sentence. A headless session does not relay it. This
  removes a channel rather than opening one, and this section said in advance that the expected count would then
  change from one to none.
- **Fail, attachments:** every agent carried a `session_context` attachment, and in every one its context was empty.
  The account's email address stayed in the launching session: a byte search of the eleven agent transcripts, the
  journal and the staged rows finds it nowhere.
- **Fail, parent:** the launching session received one more message before the notice. It is a runtime reminder,
  marked as meta, that holds only the name of the tool its agents used, `StructuredOutput`.
- Clean agents carried `credential_org`, `date`, `environment`, `model`, `prompt_snapshot` and, for judges,
  `structured_output`. None carried `deferred_tools_delta`, `deferred_tools_record` or `total_tokens_reminder`,
  which the provisional allowlist admits. The environment names only the empty temporary folder, the platform and
  the shell.
- Three of the four drafts ran past 900 words and were cut: the control at 1,035 words, the treatment at 1,067 and
  the matched treatment at 1,185, cleaned. Only the hollow draft, at 522, was not cut. One draft per arm says
  nothing general, but the cut is not rare, and here it fell on the control as well.

None of the three failures shows an input reaching an agent that the design excludes. Each is a place where the
provisional policy, or the check's fixed expectation, did not yet describe a clean headless run. Section 8 records
the changes they called for, which the maintainer approved and which are now made. The run stays void, because it
was built under the earlier policy. The rejected-return path was not sampled, and neither was the relay frame's
header, because no agent was relayed anything.

**The second smoke run, `2026-12-05_smoke-3`, passed.** It ran on commit `c80a92cd` from a clean tree, under the
policy with the section 8 changes and the code with the pass-4 fixes. It ran the same scenario with the same
eleven agents, and returned the eighteen expected rows. The session reported USD 0.56, which, as for the first
smoke run, may not include the agents. What it showed:

- The transcript check passed all 14 rules, and the launcher published the raw rows into `_local/eval-runs/`, as a
  smoke run does.
- The check recorded no policy difference and no frame header that differs from the policy. Every format the run
  encountered therefore held on CLI 2.1.329 as the policy describes it: the task id, the completion notice, the
  structured-return acknowledgement and the task frame. The run encountered no relay frame, no rejected return and
  no reminder naming two tools, so it says nothing about the relay header, the rejection text or the separator.
- The launching session got one tools reminder. Its attachment types were `credential_org`, `date`, `environment`,
  `model`, `prompt_snapshot` and `session_context`, the same six as the first smoke run, with no instruction files.
- Each role on each model got one system prompt, once in the snapshot and once on the wire. All four texts are
  byte-identical to the first smoke run's, which were read in full and hold nothing that names the library, a
  template or an arm. The wire form adds only the SDK's one-line identity sentence and blank lines.
- A byte search finds the account's email address in the launching session's transcript only. It is absent from the
  eleven agent transcripts, the journal, the raw rows, the check report and the provenance record.
- No judge's structured return was rejected, so that path is still unsampled.
- Three of the four drafts were cut again: the control at 1,066 words, the treatment at 1,090 and the matched
  treatment at 1,193, each cleaned. The hollow draft, at 513, was not cut.

This passes AC-14. On 2026-12-05 the maintainer kept the policy provisional until K1 to K4 are fixed (section 8).

**What the smoke run was built to settle.** It runs `acceptance-criteria-001`, the smallest bundle's scenario with a hollow
arm, with one draft per arm. That is one preflight agent, four writers and six judges: eleven agents and eighteen
judge rows. It needs the maintainer's go, because it runs a workflow. Its review sets the policy in `launch.json`
from what a clean run carries and clears the provisional flag. It also reads each recorded system prompt in full,
because the check finds a missing role sentence but not a sentence added to every prompt alike. The second smoke
run, above, passed, so writers are now cut off from files in a run as well as by construction in the code.

**One path barely sampled.** A judge whose structured return the schema rejects tries again. September had one such
judge, whose rejection began "Output does not match required schema" and named the property it lacked; October had
none. One sample on an older CLI is too few to fix the text in the policy. The check therefore trusts the runtime's
error flag on a rejection and does not compare its text with anything. A smoke run is unlikely to sample the path
either, so it stays a stated limit until more runs show it.

---

## 7. Comparability

**The first run on this harness is a new baseline, comparable with no earlier run on any axis.** Judges now see
cleaned and capped drafts and a projected rubric. Writers receive one computed task, which holds the scenario's
brief, their arm's instruction, the length and output rules every arm shares and, on the treatment arms, the
template and guide inline. They receive no relayed launch sentence, and at most an empty session context. Each of
those can move scores without any template changing. Any report that sets
a new number beside an old one must say so.

---

## 8. Choices that are the maintainer's

Each has a default, chosen so the work can proceed, and each is recorded as open in ADR 0096.

| Choice | Default | Why, and the alternative |
|---|---|---|
| The word cap | **900 words**, cut at the last paragraph break before it, or by the two fallbacks in section 3.4 | It is the number every arm was told. By raw word count it would have cut drafts in every arm: in October, 4 of 8 C, 5 of 8 T and 7 of 8 T+. A 1,000-word cap cut only treatment drafts in October (4 of 8 T+, no C), so a cut would point at the treatment. The smoke run's one control draft ran 1,035 words, so it would have been cut too. Protocol section 5 says tokens; a Workflow script cannot count tokens, so words stand in |
| A marker on a cut draft | **None.** Every judge is told that any document may have been cut | A marker would sit mostly on treatment drafts and identify them. Without one, a cut draft ends at a paragraph break, which is harder to spot |
| Frontmatter | **Removed whole**, as protocol section 5 says | A postmortem's block can hold facts such as its incident id and dates. The alternative keeps those fields as neutral prose lines, which changes the protocol |
| A failed transcript check | **The run is void** | A run that fails the check did not measure what the protocol describes. The alternative publishes it with the failure attached |
| The K1 scenario keys | **Adjudicated by an isolated blind reviewer before any sixth run**, launched through this plan's launcher | The reviewer gets the catalog entry and the brief, and no templates, rubrics, results or proposed answer |
| The flagged cost-distractor pair | **Not a collision** | It shares only domain words with the failover probe, which asks about a different fact |

**The launch policy, after the smoke run.** Section 6 records three failures that describe a clean headless run
rather than a leak. On 2026-12-04 the maintainer approved the first three changes below and one second smoke run.
Each needed a check change as well as a policy edit, because the check fixes each expectation in code, and each is
now made. A re-check of the same smoke transcripts passes the three rules. It cannot pass the run, because the build
recorded the policy's hash, so the args-and-script rule fails by construction. AC-14 therefore rests on the second
smoke run.

| Change | Decision | Why, and the alternative |
|---|---|---|
| The relayed launch sentence | **Made: expect none.** The policy's `relayedRequests` is 0, and the check accepts only 0 or 1 there | A headless session relayed it to no agent, so the only task text an agent receives is its computed task. A schema-bound agent also receives the runtime's tool result for its structured return. The alternative keeps expecting one, which voids every headless run. A policy with no count, a boolean or any other number is malformed, so every rule fails and the launch-message rule names it, and the launcher refuses any count but 0 |
| `session_context` on an agent | **Made: allow it only when its context is empty.** The policy's `mustBeEmpty` names the field, which must be exactly an empty mapping | Every agent carried one, always empty; the email stayed in the launching session. An empty record names nothing. Allowing it with any content would let the email through if the runtime changes, so any content fails, and so do a missing field, an empty list and any rendered text. The fourth review added the rendered text and the check of the policy's own shape. The fifth admitted a rendered field that is an empty list or an empty string, which carries no text and had voided a clean run |
| The launching session's tools reminder | **Made: allow meta reminders that name only tools the roles are offered.** Each must be a whole record after the Workflow call's result, and the policy's exact frame around distinct names. The check records how many it saw and sets no limit | It holds only the word `StructuredOutput`, and it reaches no agent. One run is too few to say how many reminders a longer run gets, so the count is recorded, not bounded. The alternative is a `--bare` launch with an API key, untested here |
| Attachment types no clean agent carried | **Dropped from this batch.** The policy keeps both deferred-tool types and `total_tokens_reminder` | No pass needs the change, and it rests on the same single run. The check already fails a deferred listing that offers any tool outside a role's offer |
| The provisional flag | **Kept provisional until K1 to K4 are fixed**, by the maintainer's decision on 2026-12-05. The default had been to clear it once the second smoke run passed the check with no recorded policy difference | Clearing it is itself a policy edit: four format checks that are now only recorded become failures. So the second run had to record no difference first, and `2026-12-05_smoke-3` met that condition. The fifth review recommended keeping it, and its fixes have had no review of their own. A provisional policy refuses only measured runs, and K1 to K4 block a measured run anyway, so keeping it gives up nothing now. *(Corrected 2026-12-05: the launcher refused every run but a smoke run, so it also refused the review run K1 needs before the flag can clear. [The blind review plan](eval-blind-review-plan.md) asks the maintainer, as its decision D1, whether a review run may launch under a provisional policy, judged as if the policy were final.)* *(2026-12-06: the maintainer answered yes.)* |

---

## 9. Review log

The plan and then the code each get an adversarial review by Codex, briefed with the files and what to attack,
never with the verdict. Every finding is raw-checked against its source before it changes anything here.

### Pass 1, on the first draft of this plan, 2026-12-04

Codex returned 19 findings, 12 rated high. Each was checked against the file it cites. All 19 held up on the facts.
The disposition differs from Codex's prescribed fix where the fix was a protocol decision.

| Finding | Verdict | What changed |
|---|---|---|
| 1. The transcript rules admit false passes | Accepted | Section 3.5 now compares exact prompts by hash, holds each role to an attachment allowlist, and fails on anything unreadable |
| 2. Matching the script to the build can authenticate the wrong run | Accepted | The provenance record, the one-record rule, the args rule, and the `analyze.mjs` guard |
| 3. An incomplete panel passes silently | Accepted, as P8 | Section 3.4: complete or void, bounded per-judge schemas |
| 4. AC-1 and AC-2 reject the intended experiment | Accepted | Distractor facts appear in briefs by design, and H needs the template. The criteria now name each arm's segments |
| 5. Whole arm-prompt files coach unequally | Accepted, as P7 | Only the blockquote is sent, and the rendered blocks are tested |
| 6. The two collisions have different answers | Accepted; the deletion is withdrawn | Raw-checked: the brief says the VP "wants to know", and October judges treated the migration both ways. Now K1 |
| 7. Deletion does not escape the blind-author rule | Accepted | Protocol section 6 has no exemption, and the scenarios predate the scoped author. Now K1 and K4 |
| 8. The cut marker is an arm clue | Accepted | No marker, a shared sentence, a 900-word default, and lengths per unique draft |
| 9. The cleaner removes graded defects | Accepted for comments, not for frontmatter | Comments are counted, not removed. Frontmatter removal is what protocol section 5 says, so changing it is the maintainer's choice |
| 10. The heading rule keeps a fingerprint and loses names | Accepted | All-capital headings are lowered, and names from the brief are kept |
| 11. The whole rubric leaks the design to judges | Accepted, as P6 | Found independently and measured at 72 of 72 judges. Judges now get the projected rubric |
| 12. A probe can be credited from the wrong document | Recorded, not fixed | K3: a change to the probe measure |
| 13. The collision heuristic misses invalid probes | Accepted in part | The check now flags candidates for review. The `acceptance-criteria-002` keys join K1 |
| 14. The smoke run skips the hollow arm | Accepted | The smoke run moves to `acceptance-criteria-001`. The role sentence is fixed in the plan |
| 15. Judge order confounds position with seat | Accepted in part, as P9 | The rotation now shifts by draft too, and rows record position. A counterbalanced schedule stays with K2 |
| 16. The launcher lacks a byte and invocation contract | Accepted | Sections 3.1 and 3.3 |
| 17. Several acceptance checks can pass without testing their claims | Accepted | The tests parse the built script themselves, use single-defect fixtures, and AC-11 records observability |
| 18. The gates differ from the protocol | Recorded, not fixed | K2: gate definitions are protocol decisions |
| 19. The output still advertises comparability | Accepted | The version-2 label in `analyze.mjs`, and section 7 |

Two problems were found while checking the review, by neither pass. One October draft put a title line above its
frontmatter, which the first cleaning function would have passed through with its template label. And the September
runtime recorded too little to prove that no instruction files reached its agents. Both corrections also went into
the write-ups' measured notes.

### Pass 2, on the code and this revision, 2026-12-04

Codex returned 20 findings, 11 rated high, and marked each one verified. Each was raw-checked against the code it
cites, and all 20 held up. Codex could not run every test in its sandbox, so the fixes were tested outside it: 49
Node tests, and 57 single defects plus 8 special cases in the check's self-test.

**Corrected after pass 3.** The paragraph above first said each fix was proven by those tests. They proved the
cases they held, not the fixes. Pass 3 found 12 of the 20 fixes only partly closed, and its first table gives each
verdict. The "Accepted" column below records the decision made at pass 2, not that the fix held.

| Finding | Verdict | What changed |
|---|---|---|
| 1. A writer can receive a tool result it never asked for, and a judge can make two structured returns | Accepted | Writers fail on any tool result. Judges and the preflight need exactly one accepted structured return, as the last call, matching the answer the runtime recorded |
| 2. A system prompt with the same added sentence in every agent passes, and only the last snapshot is read | Accepted in part | Every snapshot and every request on the wire is now read. Text added to every prompt alike still passes; section 6 gives that to the smoke run's review |
| 3. The roster does not prove which agents ran | Accepted | Results are matched to their agent, an unreadable journal line fails, and a transcript with no journal start, or outside the workflow, fails |
| 4. A frame header can carry an extra instruction, and other content blocks pass unread | Accepted | Each frame must start with its exact header and indent every body line. Any block other than text or a tool result fails |
| 5. An allowed attachment type can carry new content | Accepted in part | Each type is held to the keys it is known to carry, and an attachment or record with no known type fails. The values are still only searched for forbidden text |
| 6. A prompt hash certifies whatever was sent, and the clean fixture certified zero rows | Accepted | The build computes every expected prompt on its own, and both the run and the check reconcile the rows against the build's set |
| 7. A bare array or a missing version bypasses the analysis guard | Accepted | `analyze.mjs` recognises the six earlier files by digest, and holds every other file to the version-2 contract |
| 8. A run the launcher voided can still be analysed, and the file is read twice | Accepted | `analyze.mjs` needs the provenance record's pass as well as the check's, for a measured run under a final policy. It reads the bytes once |
| 9. The launching session keeps every built-in tool and some inherited configuration | Accepted in part | `--tools Workflow`, a wider variable scrub in any letter case, and a parent rule. `CLAUDE_CONFIG_DIR` stays for the sign-in. Not closed until the smoke run |
| 10. The public files can hold the private text that failed a run | Accepted | Relayed text is kept as a digest, ids and text move to a local report, errors are kept as codes, and a failing run's files are tested |
| 11. An empty draft can be scored, and a verdict missing its notes passes | Accepted | A draft under 50 shown words voids the run. Notes, the strongest label and a rationale are required, and rows are reconciled key for key |
| 12. One response with a model can cover an answer with none | Accepted | The agent's answer itself must name a model, and a requested model must be recorded |
| 13. Two launches under one name can overwrite each other | Accepted | The launcher reserves the name with an exclusive file create before it writes or launches anything |
| 14. A stalled or crashed launch leaves no report | Accepted | The session has a timeout, the ids are written first, exactly one session folder must exist, and provenance is written for every launch that reserved its name |
| 15. The policy can become final by omission | Accepted | One top-level flag, read as provisional unless it is exactly `false`. Tests inject both states. The build records the policy's hash |
| 16. The projection tests can miss a leak, and the rubric is projected by column position | Accepted | Rubric columns are checked by name, and a test compares what the run sends with what the build computed on its own |
| 17. The cleaner leaves commented frontmatter, breaks `C#`, misstates its cut rule, and passes a forged artifact marker | Accepted | Each case is fixed and tested, and the judge notice now states the cut rule with its two fallbacks |
| 18. The order guarantee holds only at some levels | Accepted in part | Section 3.4 states the guarantee exactly, and a measured run needs an even draft count. A counterbalanced schedule stays with K2 |
| 19. Invalid number options silently change the run | Accepted | A supplied number must be a whole number. A measured run must use 900 words and an even draft count |
| 20. The history mixes its populations | Accepted | Section 1 counts 42 drafts and 36 instructed writers, and the write-ups now say the fix is built, pending the smoke run |

Codex also found that the "voids every gate" test checked only one gate. It now checks all four.

**Limits that remain after pass 2.** None of these lets a known channel through, but each is a place where the check
trusts the runtime or a later review:

- Text added alike to every system prompt of a role passes; the smoke run's review reads the prompts in full.
- An allowed attachment's values are only searched for forbidden text, not compared with a reviewed shape.
- The request bodies the CLI stores on the wire are not compared with the transcript.
- The check compares a judge's prompt head with the build, but not the drafts in its panel with the writers'
  returns. The run reports a hash of the whole prompt, and the check compares that too.
- A draft that opens with `---`, then a `# Title` line, then key-value lines and a closing `---`, loses its title
  with the block, because the title reads as a YAML comment. No draft in either run had that shape.
- A counterbalanced judge order is left with K2.
- Finding 9 stays open until the smoke run shows what the launching session and its agents receive.

### Pass 3, on the fixes, 2026-12-04

Codex re-checked each of pass 2's twenty findings against the code, then searched for new defects and for sentences
the code contradicts. It found 8 findings closed (5, 6, 7, 8, 13, 15, 18 and 20) and 12 partly closed. It added 12
new defects, 5 rated high, and 12 places where a document says more than the code does. Its sandbox started 39 of
the 49 Node tests; the other ten could not create temporary folders there.

**How the findings were checked.** Each counterexample was first written as a test fixture and run against the code
as it stood before any fix. All 19 counterexamples against the transcript check passed that check or crashed it, so
none was refuted. Two went red at first only because the fixture placed them on one writer, where a difference
between writers already failed the run. Placed on every writer, they passed the old check, and the fixtures now use
that form. Each launcher and cleaner counterexample has a test that fails on the code before its fix and passes
after it, checked by running the new tests against the earlier commit. One cleaner test passed on the earlier code
at first, because the cleaner trims the whole draft before reading its first line, so the test now places its
indented heading lower down.

| Pass-2 finding | What pass 3 found still open | What changed |
|---|---|---|
| 1. Tool results and structured returns | A judge with no runtime record of its structured answer passed | The record is now required: once, after the accepted call, naming that call, and holding exactly its input |
| 2. System prompts on the wire | An empty request on the wire counted as a request | A request with no system prompt fails, and a request recorded twice no longer counts as a second prompt |
| 3. Roster identity | Two roster labels could share one agent id and one transcript | An agent id may start once. A result must name its agent and appear once. Each agent's return must be the answer its transcript shows, and the transcripts read must be the roster |
| 4. Unread content | Content that is one block rather than a list was read as nothing | It fails as an extra message. A transcript line that parses to anything but an object fails too, where it used to crash the check |
| 9. The launching session | Every tool result was discarded, and any text opening with the notice tag passed | Exactly one tool result, answering the Workflow call. The notice must close and name this run's task id, the call and a completed status; a difference is recorded while the policy is provisional |
| 10. Privacy of public files | An unexpected label and the model strings reached the public report. Judge notes reached the public raw rows before the check ran | A runtime-supplied name appears only when shaped as expected, otherwise as a digest. Raw rows are staged, and published only after a passing check and a scan for this machine's strings |
| 11. Empty drafts | Frontmatter with a quoted key survived cleaning, so 60 words of metadata cleared both thresholds | Quoted keys are keys now, so such a draft shows no words and voids the run |
| 12. The model on the answer | A writer's draft could sit in an unnamed response, followed by a named one saying "Done." | The journal's return must equal the last text block, and that block's response must name its model |
| 14. Stalls and crashes | A zero timeout disabled it, and a session printing `null` stopped the provenance record | The timeout must be 1 to 480 minutes. Output that is not an object is a recorded problem, and provenance is still written |
| 16. Rubric projection | A second table in a rubric section reached judges as rows of the first | A rubric or probe section with a second table is refused |
| 17. The cleaner and the notice | A quoted `source_template` key survived, and the notice omitted the 150-word condition | Both fixed. The notice states the condition for both fallbacks |
| 19. Number options | A smoke run silently replaced a zero draft count, a zero timeout passed, and a very large number rounded before it was checked | Each is refused before anything is written |

| New defect | Rating | What changed |
|---|---|---|
| 1. One transcript can certify two writers | High | As finding 3 above |
| 2. A structured return passes with no runtime record and any acknowledgement text, and the retry fixture's record predates its call | High | The record is required, as finding 1 above. The acknowledgement text joins the policy, recorded while provisional. The fixture now records the answer after its own call |
| 3. The launching session accepts a tool result for an unknown call, and a notice that is only its opening tag | High | As finding 9 above |
| 4. Public files can leak an unknown label, a model string or a judge's note, and the privacy test missed JSON-escaped paths | High | As finding 10 above. The tests check every path as written, with forward slashes and with escaped backslashes |
| 5. A request recorded twice changes the system-prompt signature, which voids a clean run | High | The signature is the set of distinct prompts an agent saw |
| 6. A deferred tool record's entries and announcements are not read | Medium | Accepted in part. Entries, lines and definitions are now read for tool names. The announcements in October are the record ids of earlier listings in the same transcript, not tool names, so each must point at a listing the transcript holds |
| 7. Clearing the provisional flag breaks the tests | Medium | The tests set the flag themselves, and the clean fixture passes under both states |
| 8. A seventh raw file breaks the legacy test | Medium | The test reads the six reviewed names |
| 9. A session printing `null` blocks the provenance record | Medium | As finding 14 above |
| 10. The timeout and number checks accept zero, large and overridden values | Medium | As findings 14 and 19 above |
| 11. The clean fixture of the transcript check is unrealistic | Medium | Its returns equal its answers, its structured answers carry data, and its acknowledgement and task id take the October shapes |
| 12. A check that stops early leaves rules passing, and a `null` line crashes it | Low | Every rule not reached fails, and the line fails as unreadable |

The twelve document mismatches are corrected in section 3.3 to section 3.5, section 4, section 6, ADR 0096, protocol
section 5, `evals/README.md` and the CHANGELOG. Three led to code changes too: a session folder inside the checkout
now stops the launch, the measured build's sent prompts are now compared with the build, and AC-1, AC-4 and AC-9
gained tests on what a measured run actually sends.

One more defect surfaced while verifying these fixes, not in the review. Two paths printed a runtime-supplied name
as written. A legacy check, which has no roster, named an unlabelled agent by its raw id and showed any recorded
label. In any run, an agent that left no transcript was named by its journal label, even a label off the roster.
Both paths now follow one rule. A label the roster holds appears as itself, and so does one of the harness's own
shape when there is no roster. Anything else appears as a digest. Three special cases pin this, and each fails on
the code before the fix.

The tests after pass 3: 61 Node tests, and 74 single defects plus 19 special cases in the check's self-test. The
legacy check on September and October gives the same statuses as before, as section 3.5 records.

**Limits that remain after pass 3.** Each is stated where its rule is described:

- The check does not defend against a forged transcript folder, and does not prove how a run was launched; section
  3.5 states the threat model.
- A rejection of a structured return is read by its error flag alone; section 6 explains why.
- A Setext heading, a key-shaped line between two breaks before any heading, and the all-capitals rule are left as
  section 3.4 describes, each pinned by a test.
- A frame whose prefix differs from the policy fails as an extra message even while the policy is provisional.
- On a void run, the length summary counts only drafts that reached a judging panel.
- Every limit listed after pass 2 still stands.

### After the smoke run, 2026-12-04

The smoke run in section 6 voided itself on three expectations, and section 8 records the three policy changes the
maintainer approved. Each needed code as well as policy:

- **The launch-message rule** reads its expected count from the policy's `relayedRequests`, not from code. Only 0 or
  1 is a count. A missing value, a boolean or any other number fails the rule for every agent, so a typo in the
  policy cannot silently admit relays or demand them.
- **The attachments rule** admits `session_context` only when its context is exactly an empty mapping. Content,
  an extra key, a missing field and an empty list each fail.
- **The parent rule** skips the runtime's tools reminders. A reminder must be marked as meta, start and end with the
  policy's exact frame, and name one or more distinct tools that some role is offered. The count is recorded, not
  bounded.
- **The launcher** now says when a session left a transcript but started no workflow, instead of only reporting no
  session folder, which is how the first attempt read. Its provenance record adds how the session says it ended:
  the result subtype, the error flag, the turn count and the count and names of refused tools, each kept to a
  closed vocabulary. The session's result text stays out, because it can quote a local path.

Each new defect test was run against the check as committed before these changes. Three of the four session-context
defects, the one holding an email address among them, passed the committed check's attachments rule. The reminder and
count tests guard against loosening, which the committed check could not show, so a mutation test loosened each new
guard in turn. Three of its nine mutants first survived, and each now has a case that kills it: a reminder whose
closing frame is other text of the same length, a count of `false` against no relay, and a count of 2 against two
relays.

The tests after these changes: 63 Node tests, and 84 single defects plus 29 special cases in the check's self-test.
The legacy check on September and October gives the same fourteen statuses as before. October's launch-message
details now add that each agent was relayed once where the headless policy expects none, and its non-empty session
context fails as not empty rather than as a forbidden type.

**Corrected after pass 4.** Three passages above said more than the code did:

- **The session-context paragraph was wrong.** The test behind it paired the committed check with the new policy.
  Under the committed policy, `session_context` was never allowed, so all four defects failed the committed check.
  They show what the new policy would have admitted without its new guard, not a gap in the committed check.
- An invalid count failed the rule for the run, not for every agent. A typo of 1 was a valid count, so it would have
  demanded relays rather than being caught. The launcher now refuses any count but 0.
- The launcher knew only that no workflow or agent folder existed, not that no workflow had started. Its subtype and
  tool fields took any string of a plain shape, which is not a closed vocabulary. Both are fixed, as pass 4 records.

### Pass 4, on the smoke-policy changes, 2026-12-04

Codex reviewed the six commits from the pass-3 baseline through `63195a5e`, which made the smoke-policy changes. It
attacked the three loosened rules and re-checked the pass-3 rows. It also read the launcher's new privacy surfaces
and compared the documents with the code. It recommended keeping the policy provisional. Its sandbox could not
create temporary folders, so it ran 50 of the 63 Node tests and none of the check's self-test. Its findings on the
check are therefore traces through the code, not runs.

**How the findings were checked.** Each counterexample against the check became a test case. The new test file was
then run against the check and policy committed in `63195a5e`. Fifteen counterexamples passed that check where each
should fail: six malformed policies and nine transcripts. One more, a string holding a Unicode line separator, made
it fail a clean run. One crashed it: a text block whose text is null. A seventh policy typo, a `mustBeEmpty` entry
naming a field its type does not carry, already failed closed on the committed check. No finding was refuted. The
commit that made these fixes says twenty cases passed. It counted output lines, and some cases print two. Each launcher
finding has a Node test that passes now. Those tests were not run against the earlier launcher, because they import
functions it did not yet have.

| Finding | Rating | What changed |
|---|---|---|
| An empty session context whose rendered text is not empty passes | High | The record's rendered text must be absent as well |
| A misspelled `mustBeEmpty` section, a null entry or a missing entry switches the emptiness check off | High | The check validates the policy's shape first (section 3.5). Each typo is a special case that must fail its rule alone on a clean run |
| The launching session can carry instruction files unseen, as the first smoke attempt's did | High | A parent attachment of a type the policy never allows fails the parent rule, and the parent's attachment types are recorded |
| Raw rows can publish an agent id, an email address, or a path in another letter case | High | The scan adds every agent id and the value of any removed variable with `EMAIL` in its name, and ignores letter case. No general email pattern is applied, as the limits below say |
| A reminder can arrive before the Workflow call, share a record with another reminder, or share one with the notice | Medium | A reminder must be a whole record, after the Workflow call's result |
| A policy entry for a role that does not exist adds names a reminder may use | Medium | Names come only from the roles the definitions hold. An offer or allowlist for any other role fails |
| A notice can hold a second, conflicting status or task id | Medium | Each required field and tag must appear once |
| The preflight reports a relayed request, and the run records its length and carries on | Medium | The preflight gate stops the run on any relayed request, without quoting it |
| The provenance record copies the session's subtype, refused tool names, variable names and whole version text | Medium | Each is now a value from a fixed list, a plain upper-case name or a version number |
| The public check report shows any word-shaped runtime name, such as an agent id written as a record type | Medium | Recorded as a limit, below |
| A policy count of 1 passes a headless launch that relays | Low | The launcher refuses any count but 0 |
| A string holding U+2028, U+2029 or U+0085 splits its transcript line in two, which voids a clean run | Not rated | Lines are split on newlines only. A special case holds a draft with all three characters |

Note added after pass 5, 2026-12-05: pass 5 found several rows in both tables only partly closed, among them the
rendered text, the system-prompt shape, the notice fields, the parent attachments and the raw-row scan. The pass-5
section below says what each still let through and what changed.

Of the twelve pass-2 findings that pass 3 reopened, pass 4 found eight still partly closed. Of the twelve rows from
pass 3's own ledger that it re-checked, it found four still partly closed. Where a row repeats a finding above, the
table says so:

| Pass-3 row | What pass 4 found still open | What changed |
|---|---|---|
| 1, and new defect 2. Structured returns | A call with no id matched the "no accepted call" marker, which skipped the required record | A call with no id, and a result that answers no call, fail the tools rule |
| 2. Wire system prompts | A system prompt written as one object was read as its printed form, role sentence included | Only a string or a list of text blocks counts. Anything else counts as no system prompt |
| 3. Roster identity | A second result for a started agent, under a key that never started it, passed | A result must sit under the key that started its agent |
| 4. Unread content | A text block whose text is null crashed the check | It fails as an extra message |
| 9, and new defect 3. The launching session | Parent attachments and conflicting notice fields | As the first table |
| 10, and new defect 4. Public-file privacy | Agent ids, email addresses, word-shaped names and provenance fields | As the first table |
| 11. Empty drafts | Frontmatter whose one key is a quoted phrase, with a long value, keeps its words and clears both thresholds | Recorded as a limit, below |
| 16. Probe projection | A second table in a probe section reached judges, because the build's judge scenario did not use the guarded parser | The judge scenario parses the probe section first, and a test covers the path the build uses |
| New defect 11. The clean fixture | The clean preflight and judge answers do not have the production shapes | Recorded as a limit, below |

The document mismatches it found are corrected in section 3.3, section 3.5, section 6, section 8, the passage above,
ADR 0096 (harness input controls), `evals/README.md` and the CHANGELOG. Two led to code changes: the check that a
temporary folder lies outside the checkout now tests the first path segment, so a folder named `..cache` inside it
counts as inside; and a session that prints nothing is now void, where it used to read as an empty result.

The tests after pass 4: 68 Node tests, and 93 single defects plus 45 special cases in the check's self-test. The
mutation test of section 3.5 now covers 26 guards. A re-check of the first smoke run under the new code passes 13
rules, records no policy difference, and fails only args and script, which it must, because the run was built under
the earlier policy. The legacy check on September and October gives the same fourteen statuses as before.

**Limits that remain after pass 4.** Each is a place where the check or the launcher trusts something it does not
test:

- The Workflow call's script path is compared by file name only. A script of the same bytes in another folder
  passes the path and hash checks.
- A word-shaped runtime name in a type field reaches the public check report as written.
- Frontmatter whose one key is a quoted phrase keeps its value's words, so it can clear the draft thresholds.
- The raw-row scan looks for this machine's known strings, not for any email address. A judge note holding an
  address no variable names would be published.
- The launching session's system prompt is not checked. The two switches in section 3.3 removed its memory section,
  and a parent attachment of a forbidden type fails, but a memory section that returned would not.
- The Workflow call's result is searched for the task id, and any other text in it is not read.
- For a judge, the build's comparison covers only the prompt's head; section 3.5 says why.
- The clean fixture's preflight and judge answers are not the production shapes.
- Every limit listed after pass 3 still stands.

The pass-4 fixes have had no review of their own. A fifth pass is the maintainer's call.

### Pass 5, on the pass-4 fixes, 2026-12-05

Codex reviewed the three commits from `63195a5e` to `f829f1ab`: the pass-4 fixes in `c80a92cd`, the second smoke
run's record and the corrected count. It built its own fixtures against the check, mutated the check and the
launcher, and probed the launcher and the build. It recommended keeping the policy provisional: under a final
policy, the check passed fixtures holding excluded text, a conflicting completion status and the wrong judge model,
and the launcher published an email value it knew to protect. Its sandbox needed a change to how temporary folders
were made before the tests would run; it then ran the whole self-test and all the Node tests.

**How the findings were checked.** Every probe was first run again on `f829f1ab`. The 38 check fixtures gave 22
passes, 12 failures and 4 crashes, and six check mutants and two launcher mutants survived, as Codex reported. An
acceptance table then predicted each probe's outcome after the fixes, before any code changed. Every outcome after
the fixes matches it. No finding was refuted. Codex also reproduced the corrected pass-4 count: fifteen
counterexamples passed the check committed in `63195a5e`, six malformed policies and nine transcripts.

| Finding | Rating | What changed |
|---|---|---|
| A policy typo switched a guard off: a misspelled `forbiddenText` key, a misspelled never-allowed type, or a renamed model family. A run carrying forbidden text, instruction files or a judge in the wrong family passed | High | The check validates the whole policy before it reads any record, and a malformed policy fails every rule (section 3.5). The never-allowed types, the model families and the role offers are pinned in code |
| A policy that offered writers `Read` passed a run whose writers were offered it | High | The offers are pinned in code: writers none, the other two roles the structured return alone |
| Some malformed policies, and a null text block inside a judge's acknowledgement, crashed the check before it gave a verdict | Medium | The validator catches the policies. The acknowledgement reader requires string text. An error the check did not expect now fails every rule, and the report is still written |
| The launching session could carry an attachment of an unknown type, or with no type, holding rendered text | High | A parent attachment needs a type that some role's allowlist holds, and only the keys its type lists. Rendered text on an allowed type is still not judged, a limit below |
| A wire system prompt mixing a text block with another member dropped that member before the comparison | High | Every member must be exactly a text block with string text, or the prompt cannot be read and fails. An unreadable snapshot fails too |
| A judge offered a tool definition with an added description passed | High | Agents of one role must be offered identical tool definitions, the advisor's aside |
| A notice with a second status written `<status >`, an extra closing tag, or arriving before the Workflow call's result passed | Medium | Tags are counted with whitespace allowed inside them, opening and closing tags once each, and the notice must follow the result |
| A call and result whose ids were empty strings, or a number and a string, reconciled | Medium | An id must be a non-empty string |
| An empty `rendered` list or string on an empty session context voided a clean run | Medium | Both count as no text |
| A known email written with quotes was published, because serializing escaped the quotes | High | The scan reads every string the rows parse to, and each private string's JSON-escaped form |
| A removed flag named like an email, holding `true`, voided a clean run | Medium | Only a value holding `@` is scanned for |
| A local check report the launcher could not read let the rows out without the agent-id scan | Medium | The rows stay in staging |
| A session that printed `{}` or an error subtype passed | Medium | A pass needs the subtype `success` and the error flag false |
| A workflow record of `null` threw before the check ran | Medium | It is recorded as a problem, and the check still runs |
| The provenance version could be read from a path | Low | The version must open what `--version` prints |
| A junction into the checkout read as outside it | Medium | Paths are compared again with links resolved |
| A probe section with no table sent judges no probes, and a second table without outer pipes reached judges unread | High | The build refuses both (section 3.4). The check sits in the build, not the inlined library, so the run script is unchanged |
| Six check mutants and two launcher mutants survived, and four new policy tests were already green on the old check | Medium | Each mutant now has a test that kills it, except one near-equivalent, below. The policy tests now require every rule to fail and the owning rule to name the problem |

Codex rated the 21 rows of the two pass-4 tables: eight closed, ten partly closed and three not closed. The three
not closed are word-shaped runtime names in the public check report, frontmatter whose key is a quoted phrase, and
the clean fixture's answer shapes. All three were already recorded as limits, and they remain limits below.

The document mismatches it found are corrected in sections 3.2, 3.3, 3.4, 3.5, 6, 7 and 8, ADR 0096 (harness input
controls), `evals/README.md` and the CHANGELOG. The most consequential was the claim that the policy was validated
before any transcript was read: the check had read the launching session and the journal first.

**Proof that the policy and the run script did not change.** No fix needed a policy edit, so `launch.json` is
byte-identical and smoke-3's recorded policy hash still matches. Re-checked with the new code, smoke-3 passes all
14 rules with no recorded difference, both under its own policy and under a final one, and its report is
byte-identical to the one before the fixes. The script built at the fix commit differs from smoke-3's only in the
commit field the build embeds. The legacy check on September and October gives byte-identical reports.

**Mutation testing.** A new one-off mutation test loosens 68 guards in the check, one at a time: the pass-4 guards,
ported to the rewritten code, Codex's check mutants, and one for each guard pass 5 added. It also loosens three
pairs of guards together. A pattern that is not found exactly once counts as skipped, never as killed, and none
was skipped. 65 of the 71 made the self-test fail. The six that survived are explained:

- The two guards on a call or result with no id cover each other's case: each survives alone, and loosening both
  fails.
- The guard on an untyped parent attachment survives alone, because the guard on a type no allowlist holds also
  fails such an attachment. Loosening both fails. The allowlist guard, loosened alone, fails a case.
- The guard on a never-allowed parent type survives alone, because the policy check refuses a type that is both
  allowed and never allowed, so the allowlist guard fails it too. Loosening both fails.
- Reading reminder names from every role in the offers equals reading them from the defined roles, because the
  offers are pinned to exactly those roles.
- Treating any falsy `rendered` value as empty differs only on `{}`, `0` and `false`, none of which carries text.

The launcher's mutants are run against its Node tests. Codex's two, which drop the email values from the scan and
drop a subtype from the list, now fail a test. So does each of eight mutants of the launcher's pass-5 guards. The
two raw-row scans, of the parsed strings and of the escaped form, each catch the quoted email alone, so loosening
both together is the mutant that fails. A ninth, which drops the build's probe-section call, fails the build test.

The tests after pass 5: 72 Node tests, and 105 single defects plus 84 special-case assertions in the check's
self-test.

**Limits that remain after pass 5.** Each is recorded, not fixed:

- Tag-shaped text inside a notice field, such as quoted markup in the result, is counted as a tag, so it voids the
  run. While the policy is provisional this is recorded as a difference.
- A notice field the policy does not name, such as an operator note, is not checked.
- A status written as `<status >completed` fails, because the policy pins the exact spelling.
- An attachment of a type a role's allowlist admits, such as `date`, is not checked for rendered text, on an agent
  or on the launching session. The parent guard added in this pass checks the type and the attachment's own keys,
  and `rendered` sits outside them.
- The launching session's own system prompt and wire offers are not checked.
- The preflight reads a relayed request after trimming, so whitespace alone counts as none, and its stop message
  quotes the tools list the agent reported. Changing either would change the run script.
- Frontmatter whose key is a quoted phrase keeps its words. The cleaner is part of the inlined library, so a fix
  would change the run script.
- A reminder holding a byte-order mark or CRLF inside it, and a reminder bundled with the notice in one record,
  fail closed.
- Every limit listed after pass 4 still stands, apart from the parts this pass closed. Of the pass-2 limits, equal
  additions to every prompt of a role, unchecked whole wire bodies and judge-panel content still apply.

The pass-5 fixes have had no review of their own. Codex recommended keeping the policy provisional, and on
2026-12-05 the maintainer kept it provisional until K1 to K4 are fixed (section 8).

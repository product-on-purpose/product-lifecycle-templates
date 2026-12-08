---
status: proposed
date: 2026-12-04
decision-makers: [jprisant]
consulted: [claude, codex]
---

# The eval harness controls every agent's inputs, and each run proves it

## TL;DR

- **Decision.** Writers and judges in the efficacy eval receive every input inside their prompt. Writers have no
  tools, and judges have none except the structured return that carries their verdict.
  Each role is sent only its own segments of the input files. The run session starts with the advisor switched off,
  and each agent is defined to load no instruction files. Judges see each draft through one cleaning function. A
  transcript check fails any run where anything else reached an agent, and a run that fails it is void.
- **Why.** Measured on 2026-12-03 and 2026-12-04: judges consulted an advisor model in both published runs. In
  October every agent, control writers included, received the maintainer's session context and an unrelated launch
  message. Writers could read the answer key. Every judge in both runs read a rubric file saying the treatment arm
  had been told the criteria, and 18 of 24 September judges saw a draft that named its template. The
  [plan](../eval-harness-fix-plan.md) section 1 holds the evidence.
- **Status.** Proposed. The protocol makes an instrument change a maintainer decision, so this record waits for the
  maintainer's read. Six choices inside it are open, and the section "Open choices" names each with its default.

## Context and problem statement

The [eval protocol](../eval-protocol.md) describes what each arm receives (section 2), what judges see (section 5),
and how scenarios stay blind (section 6). The harness that runs it did less than the protocol said, in the nine ways
the plan's section 1 measures. Three of the nine came from the session that launched the run, not from the harness
file, so no edit to that file alone could have closed them.

The obvious fixes were tested first, and two of them do not work. An agent definition's `tools` allowlist, an empty
tools list and `disallowedTools: advisor` all left the advisor in place. Only the environment variable
`CLAUDE_CODE_DISABLE_ADVISOR_TOOL=1`, set where the session starts, removed it. The agent field
`omitClaudeMd: true` did keep instruction files out.

Four further problems are not harness defects and are not decided here: three scenario keys that reward unsupported
answers, three gate calculations that differ from the protocol, a probe measure that can credit the wrong document,
and a blind author who is not isolated. The plan's section 2 records them as K1 to K4. Each blocks a sixth run.

## Decision drivers

- **Blinding by construction rather than by instruction**, the standard protocol section 6 already sets for the
  blind author: "An agent told not to look can look."
- **A switch someone can forget needs a check that cannot be skipped.** The advisor and the instruction files are
  both controlled at launch, so the proof has to come from the transcripts afterwards.
- **Send each role exactly its inputs.** A file that holds both an input and the reasoning behind the experiment is
  split, and only the input is sent.
- **Change no scoring decision without the blind author.** The scenario keys stay as they are until an isolated
  reviewer settles them.

## Considered options

1. **Keep the harness and add instructions** ("do not consult the advisor", "ignore the relayed message"). Rejected:
   it is the failure being fixed.
2. **Pass the inputs through the Workflow tool's `args`.** Rejected: the operator would have to paste about 130 KB of
   input into one tool call, by hand, for every run.
3. **Build a self-contained run script, launch it with the extras off, and check the transcripts.** Chosen.

## Decision outcome

Chosen option 3, as the plan's section 3 specifies:

- `evals/harness/build-run.mjs` embeds each role's inputs, normalised to LF and hashed, into a run script under the
  gitignored `evals/harness/build/`, with a roster of every agent the run should start.
- `evals/harness/eval-agents.json` defines `eval-writer` and `eval-judge`: no tools, `omitClaudeMd: true`, and one
  neutral system sentence shared by both. The runtime still offers each judge its structured return, and the check
  requires exactly one accepted return from each.
- `evals/harness/run-eval.mjs` launches the run from an empty folder in the system's temporary directory, and
  stops if that folder lies inside the checkout, as written or through a link. It sets `CLAUDE_CODE_DISABLE_ADVISOR_TOOL=1`, and switches off
  instruction files and auto-memory with two more variables. It removes the variables a parent session sets and
  those that choose an endpoint or a model, and loads no user settings, MCP servers or skills. The session has the
  Workflow tool, and Read only because Workflow will not load a script without it; any other call fails the check.
  It sends a fixed launch sentence. No switch removes the account's email address from the session's context. It reserves the run's
  name before launch and gives the session eight hours by default, or a shorter limit. It then runs the check on
  staged rows, and publishes the rows only when the session reports success, the check passes, and the rows hold
  none of the known strings the plan's section 3.3 lists, agent ids included. That scan covers known strings only,
  not every email address. Once the run's name is reserved, the provenance record is written, even when the launch
  fails, and the check report is written whenever the check runs. The provenance record names the session by hash,
  never by id.
- `tools/check-eval-run.py` applies 14 rules. It holds the launching session to the launch sentence, one Workflow
  call, its one result, the run's completion notice and the runtime's reminders of tools used, and fails it on any
  attachment the policy never allows. It holds every agent to its roster entry under its own id, the prompt the
  build computed for it, the policy's count of relayed requests, which is none for a headless launch, its role's
  attachment allowlist, its role's tools and its role's model
  family. Each agent's returned answer must be the one its transcript shows. A record it cannot read fails,
  including an agent that left no transcript, and an error it did not expect fails every rule. Some content is
  admitted without being judged, and the plan's section 9 lists it. Its public report holds no message text, and
  shows a runtime-supplied name only when it has the shape that name should have. A shape is not a list, so the
  plan's section 9 records the case that test misses. The check validates the whole policy before it reads any
  record, and a malformed policy fails every rule. The parts that define the experiment, the role offers, the model
  families and the never-allowed attachment types, are pinned in the check's code. It defends against runtime
  leakage and operator error, not against a forged transcript folder.
- Until a smoke run replaces the provisional launch policy, the launcher starts nothing but a smoke run. A policy
  counts as provisional unless it says otherwise in so many words. *(2026-12-05: the blind review plan, in
  [`eval-blind-review-plan.md`](../eval-blind-review-plan.md), adds a review run that may also launch under it,
  judged as if the policy were final. That exemption is its decision D1, held for the maintainer.)* *(2026-12-06:
  the maintainer accepted D1.)*
- Judges see each draft with any wrapping fence and frontmatter removed, ATX headings in sentence case, and any
  line that imitates an artifact marker defused. The text is cut at a paragraph break before the shared word cap,
  or by two fallbacks, and the judges are told the rule with its 150-word condition. Comments are counted, not
  removed. The plan's section 3.4 lists the three shapes the cleaner leaves as limits.
- A run with any missing agent, malformed verdict, unmapped label, near-empty draft or unexpected row is void.
- `analyze.mjs` reads the six earlier raw files, recognised by digest, as before. It refuses any other file unless
  a check report and a provenance record beside it both passed, under a final policy, for a measured run. Both must
  name that file's SHA-256, taken with its line endings made LF.

### Consequences

- **Good: what an agent receives is visible in the code and verified per run**, rather than asserted in prose.
- **Good: a run's inputs and prompts are named by hash**, so a result can be traced to the exact text it used.
- **Bad: the first run on this harness is a new baseline.** It is comparable with no earlier run on any axis.
- **Bad: a run now needs the launcher.** A run typed by hand into an interactive session can still pass the
  transcript check if it sends the exact sentence and call. `analyze.mjs` refuses it, because it has no launcher
  provenance record.
- **Bad: a sixth run waits for K1 to K4** as well as for this change.
- **Neutral: the cap cuts long drafts, and treatment drafts run longer.** The rows record every cut, so the effect
  is measured rather than assumed.

### Confirmation

The unit tests, the transcript check's self-test and the collision test run in CI. The check is run locally against
the September and October transcripts, which must fail. **The smoke run through the launcher must pass the check
before this record is accepted**, because only a real Workflow run shows that the agent definitions, the tool-less
judges and the environment variable behave as the 2026-12-04 tests suggest. The smoke run's review also sets the
launch policy, and the plan's section 6 lists the fifteen questions it settles.

The smoke run ran on 2026-12-04. All eleven agents ran as defined, and the check found no excluded input reaching
any of them. The check voided it on three expectations that describe a clean headless run: no relayed launch sentence, an
empty session context on every agent, and one runtime reminder to the launching session. The maintainer approved the
three matching policy changes, and the plan's section 8 records them. The check now expects no relayed sentence,
admits a session context only when it is empty, and admits only the runtime's reminders naming offered tools. A
fourth Codex review found ways to pass those three rules with content the design excludes, and a parent that could
carry instruction files unseen. Those findings were fixed with tests, and the plan's section 9 logs them with the
limits that remain. The second smoke run, on 2026-12-05 under the new policy and the fixed check, passed all 14
rules and recorded no policy difference. A fifth Codex review then found that several of those fixes were only
partly closed: a policy typo could switch a guard off, and the launcher could publish a quoted email value it knew.
The fixes it called for changed neither the policy nor the run script, so the second smoke run still passes under
the new check. The plan's section 9 logs them, and those fixes have had no review of their own. This record stays
proposed until the maintainer's read. On 2026-12-05 the maintainer kept the launch policy provisional until the
four known problems the plan names K1 to K4 are fixed, because a provisional policy refuses only measured runs and
those four block a measured run anyway. *(Corrected 2026-12-05: the launcher refused every run but a smoke run, so it
also refused the review run that K1 needs before the flag can clear.
[The blind review plan](../eval-blind-review-plan.md) proposes, as its decision D1, that a review run may launch
under a provisional policy, judged as if the policy were final.)* *(2026-12-06: the maintainer accepted D1.)*

## Open choices

Each has a default so the work could proceed. The maintainer accepts or changes each at the read.

| Choice | Default | Alternative |
|---|---|---|
| Word cap | 900 words, the number in the length rule, cut at a paragraph break or by the stated fallbacks | 1,000 words, which cuts only treatment drafts; or regenerate an over-long draft |
| Marker on a cut draft | None; every judge is told any document may be cut | A visible marker, which would sit mostly on treatment drafts |
| Frontmatter | Removed whole, as protocol section 5 says | Keep its fields as neutral prose lines |
| A run that fails the transcript check | Void | Published with the failure attached |
| The K1 scenario keys | Adjudicated by an isolated blind reviewer before any sixth run | Accepted as they stand, with the limitation published |
| The flagged cost-distractor pair | Not a collision | Sent to the same adjudication |

## More information

- [The plan](../eval-harness-fix-plan.md), with the measurements, the tests of 2026-12-04, the acceptance criteria
  and the review log.
- [The eval protocol](../eval-protocol.md), sections 2 to 7.
- The known-limitations sections of [the 2026-09-03 write-up](../../../evals/results/2026-09-03_two-scenario.md) and
  [the 2026-10-23 write-up](../../../evals/results/2026-10-23_four-scenario.md).

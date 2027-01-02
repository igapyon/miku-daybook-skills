---
name: igapyon-miku-daybook
description: Use for clear daybook use, record operations, URL-to-task lookup, Issue intake, notifications, or resuming daybook-managed work in any repository, or when current repository instructions direct use. During active use, consider existing daybook context when interpreting new topics and capture conversation progress, user-provided URLs, and operations in activities. A skill name mention or question, review, or edit of the skill alone does not initially activate record operations.
---

# igapyon-miku-daybook

Manage the Markdown records in a daybook repository or directory. The records are the source of truth; generated day-plans and GitHub notifications are derived views.

The bundled `.mjs` command-line tools run with Node.js and the files in this skill; they do not require `npm install` or `npm ci`.

The recording policy is informed by both the user's practical daybook experience and MIT OpenCourseWare's [Guidelines for Keeping a Laboratory Notebook](https://ocw.mit.edu/courses/7-16-experimental-molecular-biology-biotechnology-ii-spring-2005/b4c64ac11fc0a68466af7e025e29bf3e_lab_notebook.pdf), a course resource for *7.16 Experimental Molecular Biology: Biotechnology II* (Spring 2005). Use the material's guidance on prompt recording, observations and results, and review and next steps as supporting rationale for recording decisions. Activity capture, deferred todos, optional task/topic consolidation, and the day-based activity editing policy are daybook-specific judgments developed from that guidance and experience.

Choose the record by what it holds:
- **activity**: dated work, ideas, trials, observations, and reasons for decisions. Work can start, continue, and resume from activities alone.
- **todo**: one separately deferred action, linked to its originating activity. Complete it through activities or hand it over to a task. See [todos](references/bpmn/todo-bpmn/TodoDisposition.md).
- **task**: a particular job's purpose, completion conditions, progress, remaining work, and next actions.
- **topic**: maintained knowledge, specifications, and adopted decisions with source links. An activity can lead directly to a [topic](references/bpmn/operation-bpmn/TopicMaintenance.md). Link to topics from tasks to avoid duplicating detail.

See [record responsibilities](references/bpmn/startup-bpmn/DaybookRequest.md#task-and-activity-responsibilities) for editing rules.

When the user combines daybook with other documents or workflows, follow their chosen division of responsibilities and authoritative sources. Keep updates within the requested scope and avoid maintaining the same work state in multiple places by default.

Unless the user specifies another style, write narrative prose in daybook records in Japanese polite form (です・ます調). Bullet items may use concise plain-form sentences or noun phrases; do not force polite endings on every bullet.

## Terminology

Preserve daybook-specific terminology in user-facing displays, replies, headings, lists, notifications, and generated records, regardless of language. Use the untranslated lowercase forms `daybook`, `task`, `schedule`, `activity`, `todo`, `topic`, `day-plan`, `attachment`, `backlog`, `task-id`, `todo-id`, `daybook root`, `project root`, and `launch root`. Use `planned` for the corresponding planning state. Explain these terms in the surrounding language as needed.

- `project root` is the root for the project work.
- `daybook root` is the main root for daybook records.
- `launch root` is the Git or workspace root from which daybook was launched.

Use these English names in Japanese prose as well.

`task-id` (task ID) is a task's persistent identifier: its front matter `id` value in `task-YYYYMM-NNNNN` format, for example `task-202610-00014`. The same value forms the task filename's ID prefix and its attachment folder name. Use `task-id` when referring to this identifier; keep the YAML field name as `id`.

A `todo-id` identifies a deferred action in `todo-YYYYMM-NNNNN` format. A todo record has `type: todo`; a task's `status: todo` still means an unstarted task.

A `topic` record is a maintained thematic summary under `topics/`. A conversational topic or topic change does not by itself request such a file.

## Activation and boundaries

Initially activate only for a clear request to use daybook or perform a daybook operation, or a current repository instruction that explicitly directs use of this skill. A name mention, quoted or historical handoff text, general TODO/productivity discussion, Issue or URL reading, and questions, review, or edits about this skill alone do not initially activate record operations. Once active, continue daybook use across follow-up messages and topic changes without requiring another invocation. An explicit URL-to-task lookup, GitHub Issue import, or notification operation still requires its specific request; ordinary URL receipt follows the activity procedure below.

This skill manages daybook records, local documentation, an explicitly requested notification workflow, and the resume context for daybook-managed work. It does not automatically commit, push, create pull requests, dispatch workflows, send email, or synchronize Issues with tasks. Ordinary daybook operations use this skill and its bundled tools. `igapyon-miku-scm` is the only external skill integrated into the daybook workflow. Use the separately installed skill for explicit miku-scm Git requests and the remote steps of explicit Issue intake. For intake, follow [IssueIntake](references/bpmn/operation-bpmn/IssueIntake.md), including miku-scm's current Issue snapshot, preflight, approval, apply, and attempt-recovery requirements. Post a receipt or close an Issue only within the requested intake scope.

Daybook-managed work can take place in another directory or repository. Use the daybook records to identify and resume the requested work, then follow the work location's instructions and applicable workflow. When the project root and daybook root are separate directories, keep references one-way. Put references to project files and results in daybook records. Keep links, paths, and resume pointers to daybook out of project files and repository-facing text, including project topics. Follow [Relationship rules](references/records.md#relationship-rules) for links and [Find and resume earlier work](references/bpmn/history-bpmn/ActivityHistory.md#find-and-resume-earlier-work) for handoff.

For an explicit `miku-scm` Git request during active daybook use, including `git add commit`, `draft recommit`, `sync push`, and `sync pull`, resolve the Git target from the user's instruction and the current work context. Pass the resolved repository root explicitly as `--repo`. Follow [Git operations on the work repository](references/bpmn/startup-bpmn/DaybookRequest.md#git-operations-on-the-work-repository).

Weekly recurrence is maintained only for an explicit weekly-task registration or rollover request, following [WeeklyMaintenance](references/bpmn/operation-bpmn/WeeklyMaintenance.md). Ordinary record edits and migrations do not trigger recurrence-field initialization, an additional weekly-task scan, or rollover. For rollover, process only the requested tasks; process all active weekly tasks only when the user explicitly requests that scope. The skill does not run in the background. Lists and explanations keep the records being inspected unchanged and follow the common activity capture below. Day-plan generation may write or overwrite its generated snapshot, but must not modify source task or schedule records.

## Startup and request routing

When daybook is first invoked for use in the current context, run `DaybookStartup`, including when no operation is requested. Use Node.js 22+ and the bundled miku-bpmn 0.8.8 CLI at `scripts/miku-bpmn.mjs` relative to this SKILL.md. Resolve all BPMN paths relative to the directory containing this SKILL.md. Use absolute paths. Start with `references/bpmn/startup-bpmn/DaybookStartup.bpmn`. The distribution contains both the CLI and the definitions. Running daybook requires no miku-bpmn-skills installation or sibling checkout. Finish active BPMN runs before upgrading the skill. Resuming runs across versions is not guaranteed. The bundled CLI comes from the ZIP attached to the matching [miku-bpmn release](https://github.com/igapyon/miku-bpmn/releases/tag/v0.8.8).

Start with `node BPMN_CLI split-run start BPMN_FILE --definition-root ABSOLUTE_BPMN_DIRECTORY --run-dir RUN_DIR --work-dir LAUNCH_ROOT`, using the resolved absolute paths and a fresh run directory in an ignored workplace or system temporary directory. Follow the task instructions and carry the resolved roots and settings in the conversation context. Return `{"route":"ready"}` for a standalone invocation and `{"route":"dispatch"}` for a concrete operation. Reply to each completed task with `split-run respond RUN_ID RESPONSE_ID --value JSON --run-dir RUN_DIR`, using `{}` when the task has no declared output. At the dispatch step, finish startup and continue with the DaybookRequest. For a standalone invocation, finish the ready route and wait.


## Temporary work files

Use `workplace/YYYYMMDD/` under the project root for temporary work files by default. Use the work start date in Asia/Tokyo as the first level under `workplace/` so the files can be cleaned up together by date. Follow any destination specified by the user or required by the applicable workflow or CLI. In a Git repository, confirm that the specific path is ignored before writing; if you cannot confirm it, use a temporary directory outside the repository.

- Put temporary scripts in `workplace/YYYYMMDD/scripts/` regardless of language or extension.
- Group files for a specific skill under `workplace/YYYYMMDD/<skill>/`, and put that skill's temporary scripts in `workplace/YYYYMMDD/<skill>/scripts/`. For example, use `workplace/YYYYMMDD/miku-scm/scripts/` for temporary scripts specific to miku-scm.
- Add operation and run subdirectories when needed, for example `workplace/YYYYMMDD/<skill>/<operation>/<run>/`. Reuse the original run directory for retries and recovery, even on a later date.

Keep files needed to resume or recover work available until that work is complete. For durable storage, follow [RetainMaterial](references/bpmn/operation-bpmn/RetainMaterial.md#durable-references-and-undecided-storage).

## Active requests and checkpoints

For a top-level Detailed Activity Mode BPMN run, invoke `scripts/activity-run.mjs`
through Node.js with `--detailed --daybook-root DAYBOOK --project-root PROJECT
--journal-dir JOURNAL -- OPERATION ARGS`. Use absolute paths. Keep JOURNAL in a
separate ignored or temporary directory for the episode and reuse it for
continuation. Pass the original explicit `--run-dir` to split-run operations
except resume, which reads its run directory from the handoff. Pass
`--activity RELATIVE_PATH` to append to an existing same-day episode. When the
wrapper creates the activity, locate it in the date directory by the BPMN
record heading and continue manual supplements there. At a day boundary
omit an older activity path so the current day gets its own record.
In Checkpoint Mode or during an interval excluded from recording, use the
ordinary split-run command. Keep ActivitySave and its internal calls on the
ordinary command. Agent-written notes still cover direct tools and decisions
from conversation. A reporting failure does not authorize repeating the
workflow operation. A subsequent detailed invocation using the same journal
retries pending saves. Inspect the reported save status before final reply.
The bundled runtime supports history-based capture and classified split-run
errors. Use `--cli` only to select another compatible runtime.


Use `references/bpmn` as the definition root. Use the startup command with the same definition root and a fresh run directory for each new top-level run. Resolve the .bpmn file beside the listed .md file. Read the entire active section through the next miku task or flow anchor, including its nested headings. Resolve process IDs using the paths below. Read the companion Markdown for the active task and its linked sections. Resolve bare reference names from references/ and script paths from the skill directory unless a repository command is specified.

For every waiting task read the paired file at `next.source.file` and apply the section matching the task ID, including the technical instructions below the contract. Use the Markdown links to locate additional constraints as needed.

After startup dispatch and on each new active request, start DaybookRequest with the resolved daybook root as work directory. Use the launch root while resolving a missing location. Keep the same run across waits and resume with its pending response ID. A successful child returns to the parent automatically. Complete each task only after its stated checks succeed. On interruption inspect saved files and external receipts before retrying. For Issue intake, one approval covers a comment and close reviewed together; a close requested later needs its own.

Use ActivityCapture at meaningful checkpoints during work, at explicit recording requests, on topic changes, and before pause or session end. Carry forward recording mode, exclusions and unsaved material. Explicit read-only and file restrictions take precedence. The request's final checkpoint is built in. If the runtime or definition is unavailable, identify it, use the paired instructions for available ordinary operations and report pending activity saves. For intermediate saves pass the verified activity path back to the waiting task. Follow [record formats](references/records.md).

## Process entry points

- [ActivityCapture](references/bpmn/activity-bpmn/ActivityCapture.md)
- [ActivityHistory](references/bpmn/history-bpmn/ActivityHistory.md)
- [ActivitySave](references/bpmn/activity-bpmn/ActivitySave.md)
- [DaybookRequest](references/bpmn/startup-bpmn/DaybookRequest.md)
- [DaybookStartup](references/bpmn/startup-bpmn/DaybookStartup.md)
- [GenerateDayPlan](references/bpmn/day-plan-bpmn/GenerateDayPlan.md)
- [IssueIntake](references/bpmn/operation-bpmn/IssueIntake.md)
- [NotificationMaintenance](references/bpmn/operation-bpmn/NotificationMaintenance.md)
- [RecordList](references/bpmn/operation-bpmn/RecordList.md)
- [RetainMaterial](references/bpmn/operation-bpmn/RetainMaterial.md)
- [ScheduleMaintenance](references/bpmn/schedule-bpmn/ScheduleMaintenance.md)
- [TaskRegistration](references/bpmn/task-bpmn/TaskRegistration.md)
- [TaskUpdate](references/bpmn/operation-bpmn/TaskUpdate.md)
- [TodoDisposition](references/bpmn/todo-bpmn/TodoDisposition.md)
- [TodoRegistration](references/bpmn/operation-bpmn/TodoRegistration.md)
- [TopicMaintenance](references/bpmn/operation-bpmn/TopicMaintenance.md)
- [UrlReview](references/bpmn/operation-bpmn/UrlReview.md)
- [UrlTaskLookup](references/bpmn/operation-bpmn/UrlTaskLookup.md)
- [WeeklyMaintenance](references/bpmn/operation-bpmn/WeeklyMaintenance.md)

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
- **todo**: one separately deferred action, linked to its originating activity. Complete it through activities or hand it over to a task. See [todos](references/todos.md).
- **task**: a particular job's purpose, completion conditions, progress, remaining work, and next actions.
- **topic**: maintained knowledge, specifications, and adopted decisions with source links. An activity can lead directly to a [topic](references/topics.md). Link to topics from tasks to avoid duplicating detail.

See [record responsibilities](references/operations.md#task-and-activity-responsibilities) for editing rules.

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

This skill manages daybook records, local documentation, an explicitly requested notification workflow, and the resume context for daybook-managed work. It does not automatically commit, push, create pull requests, dispatch workflows, send email, or synchronize Issues with tasks. Ordinary daybook operations use this skill and its bundled tools. `igapyon-miku-scm` is the only external skill integrated into the daybook workflow. Use the separately installed skill for explicit miku-scm Git requests and the remote steps of explicit Issue intake. For intake, follow [issue-import.md](references/issue-import.md), including miku-scm's current Issue snapshot, preflight, approval, apply, and attempt-recovery requirements. Post a receipt or close an Issue only within the requested intake scope.

Daybook-managed work can take place in another directory or repository. Use the daybook records to identify and resume the requested work, then follow the work location's instructions and applicable workflow. When the project root and daybook root are separate directories, keep references one-way. Put references to project files and results in daybook records. Keep links, paths, and resume pointers to daybook out of project files and repository-facing text, including project topics. Follow [Relationship rules](references/records.md#relationship-rules) for links and [Find and resume earlier work](references/activity-capture.md#find-and-resume-earlier-work) for handoff.

For an explicit `miku-scm` Git request during active daybook use, including `git add commit`, `draft recommit`, `sync push`, and `sync pull`, resolve the Git target from the user's instruction and the current work context. Pass the resolved repository root explicitly as `--repo`. Follow [Git operations on the work repository](references/operations.md#git-operations-on-the-work-repository).

Weekly recurrence is maintained only for an explicit weekly-task registration or rollover request, following [operations.md](references/operations.md). Ordinary record edits and migrations do not trigger recurrence-field initialization, an additional weekly-task scan, or rollover. For rollover, process only the requested tasks; process all active weekly tasks only when the user explicitly requests that scope. The skill does not run in the background. Lists and explanations keep the records being inspected unchanged and follow the common activity capture below. Day-plan generation may write or overwrite its generated snapshot, but must not modify source task or schedule records.

## Startup and request routing

When daybook is first invoked for use in the current context, run `DaybookStartup`, including when no operation is requested. Use Node.js 22+ and the bundled miku-bpmn 0.8.2 CLI at `scripts/miku-bpmn.mjs` relative to this SKILL.md. Resolve all `experiments/` paths relative to this skill directory in the distribution, or relative to the repository root when running from the source tree. Use absolute paths. Start with `experiments/startup-bpmn/DaybookStartup.bpmn`. The distribution contains both the CLI and the definitions. Running daybook requires no miku-bpmn-skills installation or sibling checkout. Finish active BPMN runs before upgrading the skill. Resuming runs across versions is not guaranteed. The bundled CLI comes from the ZIP attached to the matching [miku-bpmn release](https://github.com/igapyon/miku-bpmn/releases/tag/v0.8.2).

Start with `node BPMN_CLI split-run start BPMN_FILE --run-dir RUN_DIR --work-dir LAUNCH_ROOT`, using the resolved absolute paths and a fresh run directory in an ignored workplace or system temporary directory. Follow the task instructions and carry the resolved roots and settings in the conversation context. Return `{"route":"ready"}` for a standalone invocation and `{"route":"dispatch"}` for a concrete operation. Reply to each completed task with `split-run respond RUN_ID RESPONSE_ID --value JSON --run-dir RUN_DIR`, using `{}` when the task has no declared output. At the dispatch step, finish startup and continue with the ordinary operation below. Follow-up requests in an already active context go through ordinary routing.

If the startup definition or CLI cannot be used, report which component is unavailable and apply the startup rules below directly. The activity save requirements still apply.

The current user's instructions take precedence over earlier conversation and repository handoff instructions. Carry forward any still-applicable operation from those sources. As a special startup step, resolve the project root and daybook root using explicit locations and the root resolution rules below, even when the skill is invoked without an operation. Read each resolved root's `README.md` if present, reading it once when the roots coincide. Defer any unresolved root until an operation needs it. Use the project root's `## Daybook settings` section for [activity settings](references/activity-capture.md#daybook-settings), and save activities in the daybook root. Apply the settings before recording for a project root that is resolved later or changes. These startup reads alone do not activate record operations. If an operation is specified, proceed within that scope; otherwise briefly acknowledge readiness and wait, deferring Git checks, record reads, and operation-specific references.

After activation, a user-provided URL or a substantive discussion is eligible for activity capture even without an explicit recording command. Use the current mode below to decide when to save. Reading this skill for a meta task does not itself establish active daybook use. An ordinary end-of-work or pause signal triggers the final checkpoint below. A request to stop recording or a restriction on file changes takes effect as stated and suppresses any disallowed save. Leave an excluded interval out of later saves unless the user explicitly requests its material.

Run `ActivityHistory` for the following history and resumption requests after resolving the daybook root. Use `experiments/history-bpmn/ActivityHistory.bpmn` from the same definition root as the startup definition, with the same runtime and task response protocol. Start a separate run with the resolved daybook root as `--work-dir` and follow the existing search and reporting rules below. For the choose route, finish the process before waiting for the user's selection. For the resume route, finish the process and then continue the selected work. If the definition or runtime is unavailable, report the missing component and follow the guidance below directly.

For an activity list, history question, current-work question, or request to resume daybook-managed work, follow [Find and resume earlier work](references/activity-capture.md#find-and-resume-earlier-work). After activation, “前回どこまで？” and “再開したい” are enough to start looking up work. For a resumption or recent-work request without a date or subject, search the last 48 hours first and extend to 96 hours only if no relevant candidate is found. Use a legacy waypoint only when the user explicitly asks to resume using a waypoint or to inspect a specific waypoint. Resolve the requested entry using the legacy guide. Ordinary history and resumption use activity records. Keep waypoint files out of those searches and link traversal, even if no activity matches or an activity links to a waypoint.

Once an operation is known, read only the records and supporting material needed for it. Use scoped filename or content searches to locate unknown records rather than loading the repository's records in advance.

During active use, at the start of each substantive topic, consider whether existing daybook records help interpret the user's meaning before forming the answer. Use the conversation and relevant records as context, including implied references without a task-id; consult further records only as needed. A topic change does not itself erase that context. Follow [topic context](references/activity-capture.md#interpret-a-new-topic-in-context) for scoped reads and uncertain connections. Keep the current request authoritative, and do not turn a speculative connection into a confirmed task association, task edit, or activity merge.

## Temporary work files

Use `workplace/YYYYMMDD/` under the project root for temporary work files by default. Use the work start date in Asia/Tokyo as the first level under `workplace/` so the files can be cleaned up together by date. Follow any destination specified by the user or required by the applicable workflow or CLI. In a Git repository, confirm that the specific path is ignored before writing; if you cannot confirm it, use a temporary directory outside the repository.

- Put temporary scripts in `workplace/YYYYMMDD/scripts/` regardless of language or extension.
- Group files for a specific skill under `workplace/YYYYMMDD/<skill>/`, and put that skill's temporary scripts in `workplace/YYYYMMDD/<skill>/scripts/`. For example, use `workplace/YYYYMMDD/miku-scm/scripts/` for temporary scripts specific to miku-scm.
- Add operation and run subdirectories when needed, for example `workplace/YYYYMMDD/<skill>/<operation>/<run>/`. Reuse the original run directory for retries and recovery, even on a later date.

Keep files needed to resume or recover work available until that work is complete. For durable storage, follow [attachments.md](references/attachments.md#durable-references-and-undecided-storage).

## Activity capture during active use

By default, do not record clock times in activities, including start, end, or occurrence times. Record a time only when enabled by the project root README settings or explicitly requested for the relevant scope; never infer or invent it. Preserve times already present in existing records unless the user requests their removal. This rule does not change date recording or schedule records.

Activity is the common record of meaningful conversation progress, user-provided URLs, and operation outcomes during active daybook use. Unless the project root README settings or the user specify otherwise, use **Checkpoint Mode** and save the relevant unsaved material at a meaningful work boundary, such as a finding, decision, pause, or topic change. In **Detailed Activity Mode**, save at each meaningful group of attempts or commands. Before sending a final reply, handle any save due under the current mode. Follow [Save and report the record](references/activity-capture.md#save-and-report-the-record) when a save fails or its outcome is uncertain.

When used as activity instructions, “activity記録して”, “コマンドを記録して”, and “再現できるようにして” request a save of eligible unsaved material and switch to Detailed Activity Mode. A one-off save keeps the current mode. “activityあまり記録しないで” returns to Checkpoint Mode. Follow [activity-capture.md](references/activity-capture.md#choose-the-recording-mode) for switching, save timing, and restrictions.

When an activity must be created or updated, run the [BPMN save process](references/activity-workflow.md#save-through-bpmn). Use the bundled CLI and `experiments/activity-bpmn/ActivitySave.bpmn` as resolved at startup. If the definition or runtime is unavailable, report the pending save and the missing dependency.

Use the existing [activity CLIs](references/activity-workflow.md) and continue the same episode in its existing activity under the [date editing rules](references/activity-capture.md#edit-activities-over-time). Todo, task, and topic operations normally also produce activity records. Activity capture alone does not authorize changes to those other records. Explicit restrictions on recording or file changes override both modes.

During active daybook use, a clear signal that the work or session is ending, pausing, being handed off, or about to restart is an immediate checkpoint in either mode. Check for eligible unsaved material in the scope that is ending and handle the save before the closing reply. Follow [Session-ending checkpoints](references/activity-capture.md#session-ending-checkpoints) for what to save and what to report.

## Required checks for a concrete operation

1. Follow [Resolve the project root and daybook root](references/operations.md#resolve-the-project-root-and-daybook-root). Use explicit locations first. A launch root named exactly `daybook` is both the project root and the daybook root by default. Sibling directories named `ProjectName` and `ProjectName-daybook` identify the two roots from either side. From `ProjectName`, use a sibling named `daybook` as the daybook root when `ProjectName-daybook` is absent.
2. Before the first concrete operation in this context, read `README.md` at the daybook root if present. If the daybook is managed by Git, check Git status and refresh it before a later response's edit group. Reuse completed setup checks only under [Reuse completed setup checks](references/operations.md#reuse-completed-setup-checks). Preserve unrelated changes, and reread existing records and update hashes for every write.
3. Read only the reference needed for the current operation:
   - [records.md](references/records.md) for schemas, paths, IDs, and dates.
   - [operations.md](references/operations.md) for task, schedule, list, and day-plan workflows. For ordinary activity saves, use the Activity workflow checklist; consult shared references by section only when needed.
   - [todos.md](references/todos.md) for deferred separate actions, TODO registration and lists, execution, completion, and handoff to a task.
   - [topics.md](references/topics.md) for saved thematic understanding, specifications, topic lookup or consolidation, and placement under the selected `topics/` directory.
   - [activity-capture.md](references/activity-capture.md) for special recording cases, history, and URL handling. Use Activity workflow for ordinary saves.
   - [attachments.md](references/attachments.md) before retaining supplied material, generated results, or supporting files; it defines activity-first recording, durable external storage, deliberate use of attachments, temporary work files, and the extremely rare binary exception.
   - [notification.md](references/notification.md) for GitHub Actions workflow generation or email notification troubleshooting.
   - [issue-import.md](references/issue-import.md) only for an explicit request to import GitHub Issue(s).
   - [url-task-lookup.md](references/url-task-lookup.md) only for an explicit request to find daybook tasks related to a URL.
   - [waypoints.md](references/waypoints.md) for reading a named legacy waypoint or explaining the retired operations.

## Core workflow

Once an operation is requested, classify it before editing: todo, task, topic, schedule, activity, activity list or history, resumption, todo list, task list, day-plan, explicit URL-to-task lookup, explicit Issue import, notification, explanation, or explicit weekly-task maintenance. Prefer an activity for ordinary recording; choose a todo for an explicit TODO request or a concrete action clearly set aside for later under [todos.md](references/todos.md), a topic for a requested saved thematic summary, and a task for clear task registration, task consolidation, or task editing. If only that classification is unclear, choose an activity without a classification question. Doing concrete work or reaching a conclusion does not automatically create a todo, task, or topic. Resolve an existing record by its full ID/path/title before creating a new one. When record identity is ambiguous, use the available date, month, title, and links to narrow it; do not create a duplicate silently. Keep checks and edits within the requested records and information directly needed for their consistency.

### Additional BPMN operation routes

After classifying the request and before starting its operation, use the matching process below from `experiments/operation-bpmn/PROCESS.bpmn` in the same definition root as the startup definition. Use the existing split-run runtime and task response protocol, a fresh run directory, and the resolved daybook root as `--work-dir`. Use the existing operation reference as the source of decision rules, commands, file scope and approval requirements. The process coordinates those instructions. If an included step invokes the ordinary activity save, use ActivitySave. Internal steps of a running BPMN process do not start another top-level operation route for the same work.

| Operation | Process |
| --- | --- |
| 既存 task の編集や状態変更 | `TaskUpdate` |
| 独立して後日に行う todo の登録 | `TodoRegistration` |
| 明示された topic の保存・更新・統合 | `TopicMaintenance` |
| 補助資料の保持や attachment の配置 | `RetainMaterial` |
| active な daybook での通常の URL 確認 | `UrlReview` |
| 明示された URL-to-task lookup | `UrlTaskLookup` |
| 明示指定された週次 task の登録・繰り越し | `WeeklyMaintenance` |
| 明示された通知の設定・更新・調査 | `NotificationMaintenance` |
| 明示された GitHub Issue 取り込み | `IssueIntake` |
| 通常の task 一覧または todo 一覧 | `RecordList` |
When a request explicitly asks for the URL-to-task lookup, use only that URL route. Ordinary URL receipt during active use follows the URL review route and its existing recording rules. Standalone topic lookup and explanations continue through their existing references.

Keep the active process and its exact local run and miku-scm handoff information while awaiting input. A task is complete only when its existing requirements are satisfied or the reference explicitly allows skipping it. For Issue intake, keep comment and close approvals independent and follow the exact miku-scm review and recovery steps. When resuming, reconcile the existing local run and remote receipts before advancing. If the BPMN definition or runtime is unavailable before the operation starts, report the missing component and use the existing operation instructions. After a possible write, inspect the saved result before continuing.

Read the workflow only when its operation applies. For activity capture, read the activity workflow even when the primary operation is another record type.

- [Todo workflow](references/todo-workflow.md)
- [Topic and attachment placement](references/topic-workflow.md)
- [URL workflow](references/url-workflow.md)
- [Task workflow](references/task-workflow.md)
- [Schedule workflow](references/schedule-workflow.md)
- [Activity workflow](references/activity-workflow.md)
- [Retain supporting material](references/attachment-workflow.md)
- [Day-plan workflow](references/day-plan-workflow.md)
- [Notification workflow](references/notification-workflow.md)

## After editing

Validate front matter and relative links for each edited record. For tasks, also check ID and filename agreement, required priority and planned date range on newly created ordinary tasks, any present priority values (`1`–`9`), date ordering, and status checkboxes. For todos, follow [todos.md](references/todos.md) for identity, statuses, and saved task handoffs without imposing task metadata. For topics, check the creation/update dates under [topics.md](references/topics.md#content-and-dates); do not impose task metadata. Keep source email or event URLs when supplied. Record provisional task dates and their basis in the Markdown instead of presenting them as user-confirmed. Follow [Finish the operation](references/operations.md#finish-the-operation) for the diff check and result report. Do not commit or push unless explicitly requested.

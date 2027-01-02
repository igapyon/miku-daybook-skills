<!-- miku-bpmn: split-v1 -->

# 既存 task の更新 [miku:bpmn:process:TaskUpdate]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

既存 task の編集や状態変更の依頼と、解決済みの対象を受け取ります。

## 対象と現在の状態の確認 [miku:bpmn:task:Inspect]

保存先と変更範囲を特定します。日付、状態、過去の履歴や関連リンクを確認します。

### Task completion and scope

Decide separately whether a task edit is within the request and whether the task is complete. Both conditions are required before changing a task to `done`:

1. **Scope:** the user's current request and conversation clearly include updating that task. An explicit request to update a task, or to work on/resume a specific task whose identity is clear, establishes scope for the updates described in [Task updates during requested work](TaskUpdate.md#task-updates-during-requested-work); no special phrase is required.
2. **Completion evidence:** the user explicitly says the task is complete, or the reported result clearly satisfies every completion condition already recorded for that task.

Keep task changes within the request's scope. “Record this in activities” updates the activity without adding a task edit. A task-only operation also receives the normal activity record during active use; link the task's brief history and activity when both are being updated. Explicit no-recording, read-only, or named-file-only instructions override this default as defined in [ActivityCapture.md](../activity-bpmn/ActivityCapture.md#active-use-and-recording-scope). When the task update is in scope but completion evidence is incomplete, record the supported progress and remaining condition, and keep the task active. If the task or the applicable completion condition is unclear, ask only about that ambiguity. When the task update is in scope and the evidence establishes completion, mark it done without an extra approval step.

An activity report, a closed GitHub Issue, or a planned date that has passed is not by itself completion evidence. Do not infer completion from a partially checked checklist. For a weekly recurring task, completing one occurrence does not complete the recurring rule and does not trigger rollover.

When completion is established, keep `status: done` and the body's single checked state aligned. Set `completed` to the actual completion date when it is known; do not substitute `planned_end_date` or the date of a later report. Preserve a correct existing `completed` date. If the date is unknown and the target record's schema requires it, ask rather than guessing. Keep the task ID, filename, and saved path unchanged. Preserve earlier activities as historical records; distinguish a later decision from a factual correction.

Examples:

- “今日、参加費を振り込んだ。activities に記録して” → add the activity only; leave the task unchanged.
- “振込が済んだので、この task の状態と今日の活動を更新して” → update both and link them. If payment is its only completion condition, mark the task done; if receipt confirmation is also required, keep it active and note what remains.
- “task-202610-00001 を完了にして。今日振り込んだ” → update that task as done, align its checked state and actual completion date, and record the task operation and payment fact in the episode's activity under the active-use default.

Only on explicit migration requests.

### Migrate task dates to a planned period

Use this guide when an existing daybook changes task date keys or when you copy this version of the daybook skill and generator into a daybook repository. This source tree implements the new keys as of 2026-10-05. No release version is assigned here; migrate only after the installed skill and the target repository's `scripts/day-plan.mjs` both include this change. For classification as planned work versus backlog, also read [TaskUpdate.md](TaskUpdate.md).

The task's planned work period is inclusive. A one-day task uses the same start and end date. `planned_end_date` means the date by which the planned work is expected to finish; it does not mean that the task is actually complete. Record completion with `status: done` and `completed`. Preserve any separate firm deadline, time, source, or milestone in the task body/history.

### Field mapping

| Existing key or information | New handling |
| --- | --- |
| `planned_date` | Rename to `planned_start_date` after confirming it represents the planned work start. |
| `due` | Candidate for `planned_end_date`. Confirm the meaning; preserve any firm external deadline and its source/modifiers in the body/history. |
| `due_month` | Keep unchanged as month-only deadline information. Do not invent a day or use it as `planned_end_date`. |
| `planned_week` | Keep the week information. Resolve it alongside the planned dates if the period is known; do not silently expand it to exact dates. |
| `due_date` | This is not the old key used by this skill. The old task keys are `planned_date` and `due`. |

For example, when the old dates represented the planned work interval:

```yaml
### before
planned_date: 2026-10-05
due: 2026-10-09
```

```yaml
### after
planned_start_date: 2026-10-05
planned_end_date: 2026-10-09
```

The bundled generator reads old keys as aliases while migration is in progress. If an old key and its corresponding new key are both present with the same value, it can read the record. If the values differ, generation stops and names the conflicting keys. This compatibility does not rewrite task files. New tasks must use the new keys.

### Migration steps

1. Update the installed daybook skill and copy the matching bundled `scripts/day-plan.mjs`, `scripts/generate-day-plan.mjs`, `scripts/record-paths.mjs`, [scripts/vendor/yaml-runtime.mjs](../../../assets/daybook/scripts/vendor/yaml-runtime.mjs), and [scripts/vendor/yaml.LICENSE](../../../assets/daybook/scripts/vendor/yaml.LICENSE) into the target daybook repository. `day-plan.mjs` imports `record-paths.mjs`; copy both from the same bundle. No package installation is needed. An older generator may not understand the new keys.
2. Check the target repository's README and Git status. Back up the task records or create a separate branch before editing. Do not overwrite unrelated local changes.
3. Review every current `tasks/YYYY/YYYYMM/YYYYMMDD/task-*.md` and legacy `YYYY/YYYYMM/tasks/task-*.md`, including `done` and `cancelled` records. Classify each as a clear key rename, missing date, unclear meaning, or recurring rule. Read `planning_state` when present. Apply the missing-date completion rules below only to planned tasks; a backlog task may retain no date or a single known endpoint. Keep each task's ID, file name, creation month, status, `completed`, links, attachments, and body history.
4. Edit task front matter record by record. Rename the relevant keys; do not run a repository-wide text replacement. If both old and new keys exist, compare their values. Stop and resolve a mismatch instead of choosing one silently. Validate that both dates are real `YYYY-MM-DD` dates and that `planned_start_date <= planned_end_date`.
5. Resolve incomplete planned task periods explicitly. Keep every date the user or record clearly specifies. If a planned date must be provisionally supplied, use the daybook's Asia/Tokyo rules: with neither date known, use today for both; with only a start known, use that date for the provisional end; with only an end known, use the earlier of today and the end for the provisional start. Record the provisional field, value, and basis in the task body/history. For backlog tasks, leave unknown endpoints empty and do not add `planned_dates_status` unless both endpoints are present. Do not infer missing historical dates silently.
6. Preserve `due_month` and `planned_week`. If a precise period is not known for a planned task, leave the coarse information in place and flag the task for date review rather than guessing. A backlog task remains in the backlog group and may retain its coarse date information there. For a weekly recurring rule with no natural finish, do not invent a planned end date; its `next_occurrence` and dated schedules represent individual instances. A weekly planned task with an explicitly finite planned period still needs both dates.
7. Review the diff for date meaning and preserved metadata. Then generate a representative day-plan into a separate output root so canonical snapshots are not overwritten:

   ```sh
   node scripts/generate-day-plan.mjs --date YYYY-MM-DD --output-root workplace/YYYYMMDD/task-date-migration-preview
   ```

   Use a preview date that exercises migrated records for `YYYY-MM-DD` and the work start date in Asia/Tokyo for `YYYYMMDD`. Choose the output root using [Temporary work files](../../../SKILL.md#temporary-work-files). If the project root differs from the daybook root, use an absolute output path.

   Check that a task appears while the target date is inside its period, upcoming start/end and overdue sections are appropriate, incomplete periods appear under `日程要確認`, and source task files are unchanged by generation. This check does not require posting an Issue comment or dispatching a workflow.
8. Once all records are migrated and reviewed, remove the old `planned_date` and `due` keys. Keep their history and any separate deadline meaning in the task body. You may migrate incrementally while both generator keys remain supported, provided duplicate old/new values agree.

There is no automatic data migration command in this bundle. The alias reader supports a staged transition; the daybook owner edits their own task records. Ask the daybook skill to help classify or update records when review of many tasks is useful, and approve the resulting per-record changes before applying them.

This migration does not request weekly-task maintenance. Preserve existing `recurrence`, `next_occurrence`, and occurrence schedules while changing task date keys. Classify recurring tasks within the migration scope, but do not initialize missing recurrence fields, create the next occurrence schedule, or roll over a task as a side effect of the date migration. Resolve an ambiguous legacy date only for the task being migrated; weekly registration or rollover requires its own explicit request.

Only on explicit migration requests.

### Separate planned tasks and backlog

Use this guide to introduce `planning_state` to an existing daybook, update the matching skill and generator, or carry out an explicit data migration. In an already compatible daybook, changing an identified task between planned and backlog is an ordinary task update; use [Update a task](TaskUpdate.md#update-a-task) and do not run this migration procedure. This skill source supports the field; no release version is assigned. For field definitions and day-plan behavior, read [records.md](../../records.md) and [DaybookRequest.md](../startup-bpmn/DaybookRequest.md).

### Planning state

`planning_state` controls where an active task appears in planning views. It does not replace task `status` and does not describe completion.

| Value | Meaning | Day-plan location |
| --- | --- | --- |
| `planned` | Planned work | Existing date-based task sections |
| `backlog` | Kept for later planning without placing it in today's date-based work | Separate `backlog` section |

New tasks write `planning_state: planned` unless the user asks to keep them in backlog. Existing tasks that omit the field continue to mean `planned`; do not add the field to every old file. A missing date, long date range, low priority, or `todo` status alone is not a reason to assign backlog.

```yaml
planning_state: planned
planned_start_date: 2026-10-20
planned_end_date: 2026-10-20
planned_dates_status: confirmed
```

```yaml
planning_state: backlog
### planned dates can be omitted while unknown
```

backlog tasks can retain a complete, partial, or provisional reference period. Do not invent a date for an unknown endpoint. If `planned_dates_status` is present, both endpoints must be present. `due_month`, `planned_week`, and a weekly task's `next_occurrence` remain separate reference fields; they do not move the task into date-based work. A linked occurrence schedule remains visible in the schedule section.

### Change only the requested tasks

1. Check the target daybook's README, Git status, task files, installed skill, and `scripts/day-plan.mjs`. Preserve unrelated changes and any customized behavior.
2. As part of this adoption or migration, update the skill and the target repository's matching `scripts/day-plan.mjs`, `scripts/generate-day-plan.mjs`, `scripts/record-paths.mjs`, [scripts/vendor/yaml-runtime.mjs](../../../assets/daybook/scripts/vendor/yaml-runtime.mjs), and [scripts/vendor/yaml.LICENSE](../../../assets/daybook/scripts/vendor/yaml.LICENSE). `day-plan.mjs` imports `record-paths.mjs`; copy both from the same bundle. No package installation is needed. If Issue intake or notifications are configured, check that their helpers use the matching generator. Preserve target-specific changes. Do not turn a single task classification in a compatible repository into a runtime update.
3. Identify the exact tasks the user wants classified. Do not bulk-classify based on dates, status, title, or priority.
4. Add `planning_state: backlog` or `planning_state: planned` to those task files. Keep the ID, filename, creation month, progress status, dates, certainty, deadlines, recurrence, schedules, attachments, and links. Add a short history entry for the change. Do not create another task for a classification change.
5. When moving a task to backlog, leave any known period as reference information and keep unknown endpoints empty. When moving it back to planned work, use the existing dates when still valid. If a complete planned period is not known, resolve it with the planned-date rules in [TaskRegistration.md](../task-bpmn/TaskRegistration.md#add-a-task), and record the basis of any provisional dates.
6. For a requested adoption or multi-record migration, generate a representative day-plan into a separate output root, for example:

   ```sh
   node scripts/generate-day-plan.mjs --date YYYY-MM-DD --output-root workplace/YYYYMMDD/task-planning-preview
   ```

   Use a preview date that exercises migrated records for `YYYY-MM-DD` and the work start date in Asia/Tokyo for `YYYYMMDD`. Choose the output root using [Temporary work files](../../../SKILL.md#temporary-work-files). If the project root differs from the daybook root, use an absolute output path.

   Confirm that planned tasks remain in the appropriate date groups, backlog appears only in its own section, incomplete backlog dates are not reported as date-review errors, schedules are unaffected, and source task bytes did not change during generation.
7. Review the task diff and generated preview. Explain that old tasks without the field remain planned, and that only the requested records were classified.

### Request examples

- “録音整理を日付なしのBacklogとして登録して” → create the task with `planning_state: backlog`; leave its planned dates and `planned_dates_status` absent.
- “このtaskをBacklogに移して” → update that task's planning state and short history; preserve its current status and dates.
- “Backlogのこのtaskを10月20日に予定して” → update the same task to `planned` and set the period as directed; do not create a duplicate.
- “日付がないtaskをBacklogにして” → ask which tasks should be classified if the request does not identify them; missing dates by themselves do not define backlog.

This source change does not itself modify a target daybook, regenerate its canonical day-plans, configure notifications, or publish a skill release.

For an ordinary change to an existing task's planned dates, follow [Update a task](TaskUpdate.md#update-a-task). Read [TaskUpdate.md](TaskUpdate.md) only when the user requests migration of legacy date keys or a daybook's date schema. For a normal backlog/planned classification update, use [Update a task](TaskUpdate.md#update-a-task); read [TaskUpdate.md](TaskUpdate.md) only to adopt the planning-state field or carry out an explicit data migration.

## 変更と履歴の保存 [miku:bpmn:task:Update]

対象を再読し、許可された範囲を保存します。週次繰り越しは別の依頼として扱います。

### Task updates during requested work

A request to work on or resume a specific task includes keeping that task's observed progress, adopted approach, remaining work, and next actions current within the requested work. Carry this scope through its follow-up conversation unless the current user instruction limits it. Update at substantive progress checkpoints, not after every utterance. Keep dated attempts and decision reasons in the activity and link the task's brief current state to it. Use a topic for maintained knowledge or detailed specifications when that topic work is also in scope; keep the task actionable without requiring the same detail to be maintained twice.

Reading a task, recording an activity, or proposing an approach alone does not establish work scope or prove progress. An explicit request to discuss without updating task state, or a read-only/file-limited instruction, controls the requested scope. Do not treat an Agent suggestion as an adopted approach. Update `status: in_progress` from `todo` only when there is evidence that the work actually started. Preserve the existing completion evidence for `done`; set `cancelled` only when the user instructs cancellation. Changing purpose, completion conditions, priority, planned dates, or `planning_state` still requires that change to be in scope.

When both activity and task are in scope, save the activity first and then consolidate the current state into the task. If the task write fails after the activity succeeds, report that the history is saved and the task update is incomplete. Do not claim that the two-file update is atomic.

### Update a task

Identify the file by its full `task-id` first. If only a short number is supplied, search the creation month, title, and links before editing. Preserve the task-id, creation date, filename, saved directory, and unrelated user changes. Mark completion with `status: done` and cancellation with `status: cancelled`; keep the task file at its saved path instead of moving it to an archive or closed folder. New tasks use `tasks/YYYY/YYYYMM/YYYYMMDD/`; existing tasks may still use `YYYY/YYYYMM/tasks/`.

Update all representations that the request affects:

- status and the one checked state in the body;
- `priority` when the user changes the task's importance;
- `planning_state` when the user explicitly moves the task between planned work and backlog;
- `planned_start_date` and `planned_end_date` for the inclusive planned work period;
- `planned_dates_status` when both endpoints have been confirmed, or when a date assumption makes the period provisional;
- `planned_action` for the work planned within that period;
- `due_month` for a month-only external deadline, without guessing the day;
- body and history for time modifiers, milestones, or uncertainty.

Separate a task's planned work period from its actual completion and any firm external deadline. Separate “draft sent” from “presentation complete”. If the user supplies an implementation target and a final migration deadline, retain both with explicit labels.

Changing `planning_state` does not change `status`, task identity, dates, deadlines, weekly schedules, or recurrence. When moving a task to backlog, preserve existing dates and their confirmed/provisional status; add a short history entry. When moving it back to `planned`, keep any valid dates and status. If a complete work period is still unknown, use the provisional-date rules in [Add a task](../task-bpmn/TaskRegistration.md#add-a-task) and record their basis. Do not create another task for a classification change.

When the user changes only one endpoint, preserve the other endpoint if known. If this request places the task in planned work and leaves the period incomplete, estimate the missing endpoint from context; if there is no reasonable estimate, use the add-task fallback for a one-sided period. Keep or set `planned_dates_status: provisional` unless the user confirms the full resulting period. When the user confirms the current complete range without changing dates, update the status to `confirmed` and add a history entry. Do not fill dates during a task-only text edit or read-only operation. Do not bulk-add this field to existing records. Never put it on an unbounded weekly recurring rule.

## 変更結果の確認 [miku:bpmn:task:Report]

状態や日付、task-id、リンクの整合を確認して報告します。

## 操作の確認完了 [miku:bpmn:endEvent:Done]

親工程の記録判断へ結果を返します。

<!-- miku:anchor Flow1 -->
`Start` から `Inspect` への経路です。

<!-- miku:anchor Flow2 -->
`Inspect` から `Update` への経路です。

<!-- miku:anchor Flow3 -->
`Update` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

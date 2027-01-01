<!-- miku-bpmn: split-v1 -->

# task の新規登録 [miku:bpmn:process:TaskRegistration]

通常の新規登録を扱います。週次登録、既存 task の編集、活動の統合にはそれぞれの既存手順を使います。

## task 登録の依頼 [miku:bpmn:startEvent:Start]

通常の task 登録の依頼と解決済みの daybook root を受け取ります。

## 既存 task の照合 [miku:bpmn:task:Match]

既存の事前確認を行い、現行と旧配置の task および必要な Git 履歴を確認します。新規登録なら create、同じ task が存在する場合や対象が曖昧な場合は review を返します。

```miku
output_schema: {type: object, properties: {route: {enum: [create, review]}}, required: [route]}
```

### Choose how to consolidate activities

When synthesizing activities into a topic, or into a new or existing task explicitly requested by the user, use either of these strategies:

- **Conclusion-focused:** organize the current supported understanding, adopted approach, results, and unresolved issues, adding next actions when relevant to the record's role.
- **With decision history:** also include the selected alternatives, attempts, abandoned approaches and their reasons, mistakes, and corrections needed to understand the conclusions. Keep their meaningful sequence and distinguish a rejected proposal from an observed failure or factual correction. This selected history belongs in the requested summary record as well as its source activities; a full transcript or execution log is not required.

For topics, keep thematic knowledge and specifications here; for tasks, focus on the particular job and link to any topic for detail. An explicit choice to retain selected decision history in a task remains valid. Follow clear user instructions or an established preference without asking again. If the intended strategy is unclear, ask before drafting or rewriting the summary record. For a task, for example:

> 今回の task は、結論を中心にまとめますか。それとも、廃案や訂正を含む判断の経緯も本文に残しますか？

Use the same choice with “topic” for a topic consolidation. Wait for the choice before writing the summary record; relevant source reading and independently requested work or activity capture can continue. In either strategy, keep the current conclusion easy to locate and follow the [relationship rules](../../records.md#relationship-rules). A task or a topic saved at the daybook root can link directly to its source activities. For a topic at a separate project root, keep the links to the topic and its sources together on the daybook side under [Create or update](../operation-bpmn/TopicMaintenance.md#create-or-update). Ordinary task status/date edits and focused topic corrections do not require this question.



## 新規登録の可否 [miku:bpmn:exclusiveGateway:Route]

照合結果で分岐します。

## 記録内容と保存先の決定 [miku:bpmn:task:Prepare]

月内の採番、計画区分、日付、優先度、出典リンクを決めます。暫定日程は根拠を記録します。明示された backlog の未指定日付はそのままにします。

### Add a task

Use this procedure for a requested task registration or consolidation of activities into a task. An instruction to perform small work or continue an activity alone does not request task registration.

1. Search all current `tasks/YYYY/YYYYMM/YYYYMMDD/task-*.md` and legacy `YYYY/YYYYMM/tasks/task-*.md` files for the intended task or its ID. Include recent Git history for a Git-managed daybook.
2. For the requested action or consolidation, use today's or the explicitly chosen Asia/Tokyo creation date for placement at `tasks/YYYY/YYYYMM/YYYYMMDD/`. For a Git-managed daybook, allocate after the largest number for the ID month found in the current and legacy layouts, local Git history, and any existing `task-ids/` reservations. For a daybook outside Git, follow [Reserve a task ID outside Git](TaskRegistration.md#reserve-a-task-id-outside-git). Earlier supporting activities keep their actual dates.
3. Write front matter with `type`, full `id`, `status`, `planning_state`, `created`, and `priority`. Use `todo` for unstarted work; for a task consolidated from activities, use the supported progress and completion evidence under [Task completion and scope](../operation-bpmn/TaskUpdate.md#task-completion-and-scope). Use `planning_state: planned` by default; use `backlog` when the user asks to keep the task out of scheduled work. Do not infer backlog from missing dates, low priority, a long period, or `todo` status. A backlog task may omit either or both planned endpoints; preserve that choice and do not fill dates unless the user asks to plan it. For a planned task, include both planned endpoints and `planned_dates_status`. Use priority `7` when the user does not specify one; keep its allowed range at `1` to `9`. Use explicit dates when supplied, then use request and conversation context to estimate missing endpoints. If a missing endpoint has no reasonable estimate, use today in Asia/Tokyo when neither endpoint is known, the start when only a start is known, or the earlier of today and the end when only an end is known. Set `planned_dates_status: provisional` if either endpoint is estimated or assumed; use `confirmed` only for two explicit endpoints or when the user confirms the complete period. Do not ask for approval of a provisional period before completing a clear registration. Record the complete period and a brief reason for estimated values in the body/history, and mention provisional dates in the response. Never replace a supplied date or put a made-up date into an external deadline. An unbounded weekly recurring rule is exempt from the planned-period and status fields; use its `next_occurrence` and dated schedules.
4. Add a Japanese title, content suited to the selected consolidation strategy when applicable, checklist, and history entry. Store supplied email or source links under a related section.
5. Use one task for work the user explicitly asks to combine; put the components in a checklist.

For an explicit task registration, create a task for the requested job, including concrete expense claims, applications, renewals, confirmations, payments, or other work. A TODO registration or an action clearly deferred for separate attention follows [TodoDisposition.md](../todo-bpmn/TodoDisposition.md); actionability alone does not require a task. Record ideas without an actionable unit in the episode's activity.

#### Reserve a task ID outside Git

Run the bundled [reserve-task-id.mjs](../../../assets/daybook/scripts/reserve-task-id.mjs) by absolute path with the selected daybook root and task creation date. Use the returned `id` for the filename and front matter.

```sh
node /absolute/skill/assets/daybook/scripts/reserve-task-id.mjs --repo-root /absolute/daybook --date YYYY-MM-DD
```

The CLI reserves the ID before the task is written, after the highest existing task or reservation for that ID month. It creates a separate file in `task-ids/` with exclusive creation so concurrent requests cannot claim the same number. Keep these files with the daybook and its backups. Retain the reservation after a task is deleted or a save fails. On a retry, first check whether the task already exists. Reuse the ID only if this operation has its own confirmed reservation and has never published the task. Otherwise reserve a fresh ID.

Before allocating, preserve any previously used ID known from surviving records, links, or backups when its task and reservation are absent. Before a requested physical deletion of an older task that predates reservations, preserve that task's ID first. Use the same command with `--preserve task-YYYYMM-NNNNN` in place of `--date`. This also works if the reservation already exists. Older deletions that left no evidence cannot be recovered.

For a task consolidated from activities, use the same metadata rules and ground its purpose, completion conditions, progress, and remaining work in the requested scope and recorded evidence. If the work has already started, reflect that progress using [Task updates during requested work](../operation-bpmn/TaskUpdate.md#task-updates-during-requested-work); do not present it as unstarted solely because the task file is new. Apply [Task completion and scope](../operation-bpmn/TaskUpdate.md#task-completion-and-scope) before marking it done.

For a clear task registration, requested consolidation into a task, or task edit, create a new record at `tasks/YYYY/YYYYMM/YYYYMMDD/task-YYYYMM-NNNNN-name.md` using its creation date and a monthly ID, or update an existing record at its saved path. “TODO追加” follows the todo workflow; do not create a task solely because that word was used. For consolidating accumulated findings, results, and corrections, follow [Choose how to consolidate activities](TaskRegistration.md#choose-how-to-consolidate-activities): use a conclusion-focused account or include decision history, and ask the user before writing the task when the intended strategy is unclear. Record ideas that are not yet actionable in activities. Write `planning_state: planned` for a new task unless the user asks to keep it as backlog; then write `planning_state: backlog`. Do not infer backlog from missing dates, low priority, a long period, or `todo` status. A backlog task may omit either or both planned dates; preserve that choice and do not fill dates unless the user asks to plan it. For a planned task, include both `planned_start_date` and `planned_end_date`; use the same date for a one-day plan. Use context to fill unspecified work dates; when there is no reasonable basis, use today's Asia/Tokyo date for both. Treat any assumed date as `provisional`, state the assumption in the record, and complete registration without waiting for date confirmation. Use priority `7` when unspecified. Follow [DaybookRequest.md](../startup-bpmn/DaybookRequest.md) for date assumptions and its exceptions. An unbounded weekly recurring rule is exempt and must not use `planned_dates_status`; its dated occurrences use schedules. When a task becomes `done` or `cancelled`, update its status in place at its saved path; do not move it to an archive or closed folder. A task with no known `created` date may use its valid start date only during an explicitly requested migration, preserving its ID and omitting `created`. For a task list, search all current and legacy task folders and show `ID / Priority / Status / Planning state / Planned start / Planned end / Title`, grouping backlog separately from planned tasks. Add a `Next` value for weekly tasks from `next_occurrence`; do not substitute it for the rule's planned dates or use it as a sort key.

## task を保存 [miku:bpmn:task:Save]

既存の登録手順で保存先が空いていることを確認し、task を保存します。同時に登録された記録や、保存結果が不明な場合は既存の保存結果を照合してから再試行を判断します。

## 結果を確認して報告 [miku:bpmn:task:Report]

新規登録では front matter、task-id、ファイル名、日付、リンクを検証し、保存先と暫定事項を伝えます。照合経路では既存 task または確認が必要な候補を伝えます。必要な activity は既存の保存手順で扱います。

## 登録結果の確認完了 [miku:bpmn:endEvent:Done]

登録または照合の結果が利用者に伝わりました。

<!-- miku:anchor Flow1 -->
`Start` から `Match` への経路です。

<!-- miku:anchor Flow2 -->
`Match` から `Route` への経路です。

<!-- miku:anchor Flow3 -->
`Route` から `Prepare` への経路です。

<!-- miku:anchor Flow4 -->
`Route` から `Report` への経路です。

<!-- miku:anchor Flow5 -->
`Prepare` から `Save` への経路です。

<!-- miku:anchor Flow6 -->
`Save` から `Report` への経路です。

<!-- miku:anchor Flow7 -->
`Report` から `Done` への経路です。

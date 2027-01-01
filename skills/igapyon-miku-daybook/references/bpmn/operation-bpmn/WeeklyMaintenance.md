<!-- miku-bpmn: split-v1 -->

# 週次 task の保守 [miku:bpmn:process:WeeklyMaintenance]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

明示指定された週次 task の登録・繰り越しの依頼と、解決済みの対象を受け取ります。

## 登録または繰り越しと対象の確認 [miku:bpmn:task:Scope]

全 active な週次 task を処理するのは全件指定時だけです。

### Register a weekly recurring task

Use this model only when the user explicitly registers or changes a task as weekly recurring. Keep one active task as the rule and one schedule file per dated occurrence. Set `recurrence: weekly`, put the human-readable rule in the task body, and store the next date in `next_occurrence`. An unbounded recurring rule does not need a planned period. When registering a routine, create and link its first schedule when its date and required details are known; ask only for missing information needed for that registration. For an existing task, add or change recurrence fields only when the user requests that change. Repeated schedule dates alone are not enough to infer a recurrence.

When the user explicitly registers a weekly recurring task, keep one active task as the recurring rule and create its first dated schedule when the date and details are known. Mark it with `recurrence: weekly` and store its next date in `next_occurrence`; do not invent an end date for a recurring rule that has no planned end. Limit registration to that task and its occurrence schedule. Editing an existing weekly task does not itself request rollover. Read [records.md](../../records.md) and [DaybookRequest.md](../startup-bpmn/DaybookRequest.md) for the record and explicit rollover rules.

## 対象の次回 schedule と task の更新 [miku:bpmn:task:Apply]

既存 schedule、次回日付、曖昧な候補を確認します。明確な対象のみ保存し、繰り越しでは中止回と過去の未登録回を既存ルールに沿って扱います。

### Explicitly roll over weekly recurring tasks

Rollover is a separate operation. Run it only when the user explicitly asks to roll over or maintain weekly occurrences. Process only the named tasks; process all active weekly tasks only when the user explicitly requests the complete set. A weekly task's existence, a past `next_occurrence`, another record-writing request, or a day-plan request does not authorize a rollover or an extra weekly-task scan.

For an explicitly requested rollover, first apply the user's requested status or cancellation changes within scope so a task explicitly ended by the request is not rolled forward. Then consider only active tasks (`status: todo` or `in_progress`) in the requested scope. Initialize missing recurrence fields only for an explicitly identified weekly task in that scope, using an explicitly identified next date or a clearly linked upcoming schedule. If neither is clear, leave that task unchanged and ask only for the information needed to maintain it. Do not infer a recurrence from repeated schedule dates alone. If an old `planned_date` could mean the next recurrence date, read [TaskUpdate.md](TaskUpdate.md) and resolve its meaning for that selected task before converting it.

For each in-scope active weekly task whose `next_occurrence` is today or earlier in Asia/Tokyo:

1. Starting at `next_occurrence`, add seven-day intervals until the candidate date is after today's Asia/Tokyo date. This preserves the weekday. Do not create records for missed past occurrences; note skipped dates in the task history.
2. Search all schedules for that candidate date and the same event, comparing the event title and stable details such as time or place. Reuse and link a matching `scheduled` schedule, including adding a missing task link when the match is clear. A date match alone is insufficient. If the matching occurrence is `cancelled`, keep that schedule as history, add its date to the skipped dates, advance the candidate by seven days, and repeat the search; do not recreate the cancelled occurrence or carry cancellation to later dates. If there are conflicting or ambiguous schedules, leave this task unchanged and report the conflict.
3. If no matching schedule exists, create one using only stable event details already recorded in the task or prior schedule. If essential details are unknown, leave this task unchanged and ask for them.
4. Link the task to the next non-cancelled occurrence schedule and the schedule back to the task. Set `next_occurrence` to that candidate date and append a history entry, including missed or cancelled skipped dates. Keep the recurring task active. Cancelling one occurrence does not end the recurring task; do not copy that cancellation to later occurrences.

Report the rollover changes with the explicit maintenance request. Ordinary record edits, including edits to a weekly task's unrelated fields, do not run this procedure. A read-only task list or explanation answers the requested question without an additional rollover audit. Day-plan generation reads records to produce its requested snapshot but does not modify source task or schedule records or trigger weekly maintenance. This skill does not run in the background.

Expected date results (Asia/Tokyo):

| `next_occurrence` | Today | Next date to schedule | Skipped dates |
| --- | --- | --- | --- |
| 2026-09-20 | 2026-09-20 | 2026-09-27 | none |
| 2026-09-20 | 2026-09-24 | 2026-09-27 | none |
| 2026-09-20 | 2026-09-28 | 2026-10-04 | 2026-09-27 |

## 次回日付と相互リンクの確認 [miku:bpmn:task:Report]

変更した次回日付と参照、スキップした日付や保留理由を報告します。

## 操作の確認完了 [miku:bpmn:endEvent:Done]

親工程の記録判断へ結果を返します。

<!-- miku:anchor Flow1 -->
`Start` から `Scope` への経路です。

<!-- miku:anchor Flow2 -->
`Scope` から `Apply` への経路です。

<!-- miku:anchor Flow3 -->
`Apply` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

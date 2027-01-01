<!-- miku-bpmn: split-v1 -->

# task と todo の一覧 [miku:bpmn:process:RecordList]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

通常の task 一覧または todo 一覧の依頼と、解決済みの対象を受け取ります。

## 一覧の種類と範囲の決定 [miku:bpmn:task:Scope]

状態、日付、対象の指定を確認します。

## 現行と旧配置の検索 [miku:bpmn:task:Collect]

対象に応じて current と legacy の配置から記録を収集し、既存の絞り込みと順序を適用します。

### Task list

Search every current `tasks/YYYY/YYYYMM/YYYYMMDD/` and legacy `YYYY/YYYYMM/tasks/` directory across all years. By default include active and unfinished tasks in planned and backlog groups and show:

```text
ID / Priority / Status / Planning state / Planned start / Planned end / Title
```

`Planning state` is `planned` when omitted on an existing task. `Priority` comes from `priority`, or is `7` when omitted. Sort planned confirmed or legacy dated tasks by ascending priority, planned end, planned start, then full task ID. Put planned `provisional` tasks and tasks with an incomplete period in `日程要確認` after them, sorted by priority and ID. Show unbounded weekly tasks without a planned period after dated planned tasks and before `日程要確認`, sorted by priority and full task ID; do not flag them for date review. Show backlog separately, sorted by priority and full task ID without a date window. `Planned start` and `Planned end` come from `planned_start_date` and `planned_end_date`; display `—` for a missing value. `due_month` remains separate month-only deadline information and does not fill `Planned end`. For a weekly task, add `Next` from `next_occurrence` without changing the meaning of the planned period or using it as a sort key. Include the full `task-YYYYMM-NNNNN` ID so identical short numbers cannot be confused. Include completed or cancelled tasks only when requested.

Keep task records unchanged for a list request. Report provisional and incomplete periods as needing date review without filling them. Capture the check and useful observations concisely in the episode's activity, without copying the entire list. An explicit read-only or no-recording instruction suppresses activity writes too.

When introducing the backlog group or classifying existing tasks, use [TaskUpdate.md](TaskUpdate.md). It preserves omitted-state compatibility and limits edits to tasks the user identifies.

Use TodoDisposition / Lists and related records for todo results.

## 一覧を表示 [miku:bpmn:task:Report]

必要な欄と記録リンクを表示します。記録に不備があれば既存ルールに従って報告します。

## 操作の確認完了 [miku:bpmn:endEvent:Done]

親工程の記録判断へ結果を返します。

<!-- miku:anchor Flow1 -->
`Start` から `Scope` への経路です。

<!-- miku:anchor Flow2 -->
`Scope` から `Collect` への経路です。

<!-- miku:anchor Flow3 -->
`Collect` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

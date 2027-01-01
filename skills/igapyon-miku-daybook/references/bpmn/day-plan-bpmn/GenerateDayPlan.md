<!-- miku-bpmn: split-v1 -->

# day-plan の生成 [miku:bpmn:process:GenerateDayPlan]

通常の day-plan 生成を対象に、対象日の確認、既存 CLI の実行、結果の報告を順に進めます。

## day-plan 生成の依頼 [miku:bpmn:startEvent:Start]

依頼と解決済みの daybook root を受け取ります。

## 対象日と出力先を確認 [miku:bpmn:task:Prepare]

指定日があれば使用し、省略時は Asia/Tokyo の当日を使います。出力先は既定の保存先を使い、別の出力先が明示された場合に限って指定します。

For day-plan generation, use the target repository's updated `scripts/generate-day-plan.mjs` with its default output root so the file is written to the canonical `day-plans/YYYY/YYYYMM/day-plan-YYYYMMDD.md` path under the target repository root. It reads task and schedule records from both the new type-first layout and legacy `YYYY/YYYYMM/` folders. Use today's Asia/Tokyo date unless the user specifies another date. Set `--output-root` only when a separate staging directory is explicitly needed. The target date plus six days is the display window. The generated plan separates today's confirmed or legacy planned work, `今日の task 候補（予定は暫定）`, date-based task groups, and backlog. A complete active planned provisional period containing the target date appears only as a candidate, preserving any saved action, month-only deadline, and planned week. Other provisional periods remain in date review. Active `planning_state: backlog` tasks from all months appear only in backlog; completed/cancelled tasks stay excluded. Schedules remain date-based. Display both ends of each planned task period. Sort today's work and provisional candidates by priority and full task ID; sort dated task sections by date then priority. Priority affects ordering only, not task selection. If the user asks what to start across the daybook, combine this generator's candidate collection with open todos under [Lists and related records](../todo-bpmn/TodoDisposition.md#lists-and-related-records), showing them separately, and suggest a small first step without confirming a provisional date or changing task status. A task-specific first-step question does not require generating a plan. Regeneration overwrites the existing day-plan for that date; treat it as a generated snapshot and do not edit it as a source record. Do not reimplement selection in the skill.

## 既存 CLI で生成 [miku:bpmn:task:Generate]

対象リポジトリの generate-day-plan.mjs を対象日と出力先に合わせて実行します。成功を確認してから次へ進みます。失敗時はこの工程で停止し、診断を伝えます。書き込み結果が不明な場合は出力先を確認してから再試行を判断します。

### Generate a day-plan

Use the existing daybook script from the repository root:

```sh
node scripts/generate-day-plan.mjs --date YYYY-MM-DD
```

The bundled generator and its YAML runtime use only Node.js built-ins and included files; a target package manifest, lockfile, `node_modules`, `npm install`, and `npm ci` are not required.

By default, the generator writes to the canonical path under the target repository root: `day-plans/YYYY/YYYYMM/day-plan-YYYYMMDD.md`. The date defaults to today in Asia/Tokyo when `--date` is omitted. Use `--output-root` only when a separate output directory is explicitly needed, such as the notification workflow's staging directory.

The current implementation selects active tasks and schedules from both the current type-first layout and legacy `YYYY/YYYYMM/{tasks,schedules}/` directories. It ignores other Markdown files, backups, and attachment contents. It treats an omitted legacy `planning_state` as `planned`; an explicit `backlog` task is selected for the separate backlog section. New tasks with `created` must match their day directory and ID month. Migrated tasks that have no `created` retain their valid saved day directory even if the ID month or current start date differs. Legacy task paths keep their legacy month validation. Schedule filenames, front matter dates, and event-month directories must agree. Duplicate IDs or path/schema mismatches stop generation with the offending paths.

It shows active tasks with:

- `planned_start_date <= target <= planned_end_date` as today's planned work, including work periods already in progress;
- `planned_end_date < target` in the planned-period-overrun section;
- `target <= planned_end_date <= target+6` as planned periods ending soon;
- `target < planned_start_date <= target+6` as upcoming work starts;
- active ordinary tasks missing either period date in the date-review section;
- active planned tasks with `planned_dates_status: provisional` and a complete range containing the target date in `今日の task 候補（予定は暫定）`;
- other active planned tasks with `planned_dates_status: provisional` in the date-review section, showing the provisional range;
- schedules dated in the window as upcoming schedules;
- `planned_week` periods that overlap the window as planned weeks.
- active backlog tasks from all months in their own section, regardless of their dates; backlog tasks are omitted from all six date-based task groups, including date review and planned weeks.

It excludes `done` and `cancelled` tasks and does not turn `due_month` into a guessed date. The candidate section contains only active planned provisional tasks whose complete inclusive period contains the requested target date. It appears immediately after today's planned work, sorted by priority and full task ID; each item shows its task ID, linked title, priority, provisional range, and any saved `planned_action`, `due_month`, and `planned_week` in that order. An empty section shows `- なし`. Candidates are excluded from date review and all confirmed date-based groups, while `needsDateReview` behavior for every other record remains unchanged. Other planned provisional tasks remain in date review. backlog tasks do not appear in date review, even with incomplete or provisional dates; their dates are shown only as reference information in backlog. Schedules remain date-based, including schedules linked from a weekly backlog task. An unbounded weekly recurring rule without a planned period is not flagged for date review or selected as a candidate; finite weekly provisional tasks follow the same candidate rule as other tasks. It includes schedules with the scalar string `status: scheduled` and legacy schedules with no status, and omits schedules with the scalar string `status: cancelled`. Invalid explicit schedule statuses fail generation. Treat the generated output as a snapshot: generation overwrites the canonical file for that date. Keep lasting notes in the source task or schedule instead of editing the generated day-plan.

Display each planned task's priority and planned period in the date-based sections, treating an omitted legacy priority as `7`. Sort today's tasks and provisional candidates by ascending priority, then full task ID. In planned-end, planned-start, and planned-week sections, sort by the section's date first, then ascending priority, then task ID. backlog shows the full task ID, linked title, priority, status, and any saved period, due month, planned week, or weekly next occurrence as reference information; sort it by priority and ID. Priority changes ordering only; it does not change which tasks are selected for the plan. The generator rejects a present priority that is not an integer from `1` to `9` and a present planning state other than `planned` or `backlog`.

After generation, inspect the output for expected inclusions and exclusions, and report its path. Use the existing tests for code behavior; do not add a second generator in the skill.

## 生成結果を確認して報告 [miku:bpmn:task:Report]

出力された day-plan の保存先と対象日を確認し、依頼に応じて表示します。何から始めるかも尋ねられた場合は、既存手順に従って open の todo と区別して候補を示します。

## 生成完了 [miku:bpmn:endEvent:Done]

生成結果の報告が済みました。

<!-- miku:anchor Flow1 -->
`Start` から `Prepare` への経路です。

<!-- miku:anchor Flow2 -->
`Prepare` から `Generate` への経路です。

<!-- miku:anchor Flow3 -->
`Generate` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

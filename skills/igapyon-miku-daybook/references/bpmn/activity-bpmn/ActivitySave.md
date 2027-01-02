<!-- miku-bpmn: split-v1 -->

# activity 保存 [miku:bpmn:process:ActivitySave]

ActivityCapture が決めた route を受け取ります。従来の直接起動では保存判断済みの create または update を指定します。

## 開始 [miku:bpmn:startEvent:Start]

開始の位置です。

## 競合後の再判断 [miku:bpmn:task:Decide]

同じ記録の最新版を読み直して SHA-256 を取得する。未保存分を同じ記録へ更新を適用できるなら update、すでに保存済みか対象の見直しが必要なら skip を返し、確認結果を報告する。

```miku
output_schema: {type: object, properties: {route: {enum: [skip, update]}}, required: [route]}
```

反映済みなら skip。対象の再選択が必要なときは skip として未保存を報告し ActivityCapture に戻す。



## 保存方法 [miku:bpmn:exclusiveGateway:Route]

保存方法の位置です。

## 新規保存 [miku:bpmn:task:Create]

Use the episode, date and permitted draft established in Assess. For a direct invocation apply the same checks before writing.

結果が不確かな場合は保存先を確認してから再試行する。

### Add an activity

Run the CLI using an absolute script path and explicit `--repo-root DAYBOOK`. The matching target CLI is also supported. Create with `create-activity.mjs --date YYYY-MM-DD --stdin` and supply complete Markdown with front matter containing `type: activity`, `date` and, when known, `project_root`. Write `project_root` as a path relative to the daybook root, such as `"../ProjectName"`; see [Activity front matter](../../records.md#activity-front-matter). Add a title and the facts, decisions and next actions that matter. Pass `--previous PATH` for a new file that continues a known activity.

Use the Asia/Tokyo calendar date unless the user gives another date. Resolve whether this is a new episode or an update to an existing episode by reading the relevant activity titles and links for that date. New episodes use `activities/YYYY/YYYYMM/YYYYMMDD/activity-YYYYMMDDaaa.md`, then `aab…aaz, aba…zzz, aaaa…`, restarting at `aaa` each date and increasing the suffix length on overflow. Continue the resolved file for a follow-up or correction to that episode. Existing files under legacy `YYYY/YYYYMM/activities/`, including unsuffixed and one- or two-letter names, remain valid; preserve their names, links and attachments. When shorter legacy suffixes exist on the same date, the next new suffix is at least `aaa`. See [records.md](../../records.md#directory-and-filename-rules) for ordering and allocation rules. Multiple episodes in one file after parallel editing are acceptable.

For new files, use the bundled [create-activity.mjs](../../../assets/daybook/scripts/create-activity.mjs), which shares [activity-files.mjs](../../../assets/daybook/scripts/activity-files.mjs) with Issue intake. It considers current files, local Git history and pending paths, avoids reusing deleted suffixes, and uses exclusive creation. A rejected candidate is reserved for this creation attempt, including a collision with a case variant such as `.MD`, so the next allocation advances. After 32 collisions it stops with `ACTIVITY_CREATE_CONFLICT` and the last candidate path; preserve existing files and retry after resolving the contention. It returns the final repository-relative path and any warning about unavailable history; read the returned path rather than predicting a filename. Allocation sees local Git history only, so a shallow checkout or unavailable branches may have an incomplete history.

When a new activity continues a known activity, pass `--previous REPO-RELATIVE-PATH` to the creation CLI. Reuse the actual saved path from the earlier creation result or from the record selected and read during resumption. Use the immediate activity in that work's history. A distinct new episode or one with no established predecessor can start without this option. Keep the previous activity intact, and use ordinary links for related material. When continuing within the same activity, use its normal update procedure.

Create and update activities only through the corresponding bundled CLI; direct Markdown writes bypass these checks. Use matching installed `scripts/create-activity.mjs` and [scripts/update-activity.mjs](../../../assets/daybook/scripts/update-activity.mjs) in the target repository when available. Otherwise run the loaded skill bundle's CLI by absolute path with `--repo-root`, or integrate the matching `create-activity.mjs`, `update-activity.mjs`, [activity-history.mjs](../../../assets/daybook/scripts/activity-history.mjs) for listing and tracing, `activity-files.mjs`, `day-plan.mjs`, `record-paths.mjs`, and [vendor/yaml-runtime.mjs](../../../assets/daybook/scripts/vendor/yaml-runtime.mjs). Include its [yaml.LICENSE](../../../assets/daybook/scripts/vendor/yaml.LICENSE) with copied scripts. The bundled `.mjs` tools use Node.js and local skill files only; no npm install, npm ci, package manifest, or target-repository YAML package is required. Before using an installed CLI, verify it and its companion modules match the loaded bundle. Reuse that completed check under [Reuse completed setup checks](../startup-bpmn/DaybookRequest.md#reuse-completed-setup-checks) while the paths, files, and context remain valid; repeat it if any listed invalidation applies. An older CLI may lack standard input or guarded updates. Preserve target-specific changes and use the bundle directly when safe integration is unclear. Tasks, topics, and schedules use their ordinary Markdown editing workflows.

Prepare complete Markdown with `type: activity`, the actual activity `date`, a descriptive title and the work account. Prefer standard input so each process carries its own draft. For example, from the target repository root (quote the heredoc delimiter to keep Markdown literal):

```sh
node scripts/create-activity.mjs --date 2026-11-06 --stdin <<'ACTIVITY_MARKDOWN'
---
type: activity
date: 2026-11-06
---

# 調査結果

確認した内容を記録します。
ACTIVITY_MARKDOWN
```

Both write CLIs accept exactly one of `--stdin` or `--file DRAFT.md`. If a draft file is needed, allocate a unique per-operation directory or filename using exclusive creation in verified ignored temporary storage; never share a fixed draft path across sessions. Creation defaults to today's Asia/Tokyo date and the CLI's parent project as repository root. Always pass `--repo-root /absolute/daybook` when executing either CLI from a different project. Creation validates the Markdown date against the requested date and writes without replacing an existing file. For a new attachment, use a clearly related existing task's task-id, otherwise the returned final activity filename stem, following [RetainMaterial.md](../operation-bpmn/RetainMaterial.md#store-text-attachments). Existing attachments keep their saved paths. Verify relative links from the final activity path.

## 既存 activity の更新 [miku:bpmn:task:Update]

update-activity.mjs --read で本文と SHA-256 を取得し、--expected-sha256 と --stdin を使う。追記には --append と未保存分だけを渡す。訂正や整理には --append を付けず、既存の内容を保った更新後の全文を渡す。ACTIVITY_UPDATE_CONFLICT の場合だけ conflict を返す。他のエラーは停止して報告する。

```miku
output_schema: {type: object, properties: {result: {enum: [saved, conflict]}}, required: [result]}
```

### Update an activity

Apply the shared CLI selection and input constraints under [Add an activity](ActivitySave.md#add-an-activity). When editing an existing episode, obtain a fresh snapshot of its current content and SHA-256 for every update; never reuse either across updates. Completed setup checks may be reused under [Reuse completed setup checks](../startup-bpmn/DaybookRequest.md#reuse-completed-setup-checks), but not the activity content or hash. Obtain the snapshot with:

```sh
node scripts/update-activity.mjs --path activities/2026/202611/20261106/activity-20261106aaa.md --read
```

Read the returned JSON `content`, make the relevant edits while preserving other contributions, and submit the updated Markdown through `--stdin` with `--path` and `--expected-sha256` set to that snapshot's `sha256`. The CLI writes and syncs the complete draft in a temporary file beside the activity. It preserves the activity's file permissions, then rereads the original and checks its hash immediately before replacing it. A changed or missing file stops with `ACTIVITY_UPDATE_CONFLICT`. Read the latest content and reconsider the edit before retrying. Never submit a stale draft with only a fresh hash attached. Successful updates return `path` and `sha256`.

If staging or replacement fails, the original activity stays intact. A concurrent write between the final check and replacement can still race.

Keep a single coherent event together when its place, activity, and instrument belong to one event. For example, an afternoon ensemble at a named venue while playing violin is one activity item.

For work or investigation, include the purpose, approaches tried and changed, observations and results, conclusions and their reasons, remaining questions, and next actions when known. Ground the account in reported work, the conversation, and visible results; do not invent attempts, outcomes, alternatives, or motivations. Recording an inconclusive investigation is valid. Keep trial-and-error history in the same activity item while it remains readable; when supporting material obscures the account, use a stable external reference or a deliberately chosen text attachment under [RetainMaterial.md](../operation-bpmn/RetainMaterial.md), while preserving the findings and decision reasons in the activity. Choose the detail needed to understand or resume the work rather than a fixed length or mandatory set of headings for every activity.

When the user says work was done, record the fact at the completion boundary. Activity-only requests update the activity only. For a todo update, apply [TodoDisposition.md](../todo-bpmn/TodoDisposition.md) within its scope and completion rules. Update a related task only when task editing is in scope under [Task completion and scope](../operation-bpmn/TaskUpdate.md#task-completion-and-scope) or [Task updates during requested work](../operation-bpmn/TaskUpdate.md#task-updates-during-requested-work), and apply the completion evidence rule before marking it done.



## 更新結果 [miku:bpmn:exclusiveGateway:Outcome]

追記結果の位置です。

## 確認と報告 [miku:bpmn:task:Report]

CLI が返したパスの記録とリンクを確認し、保存結果を報告する。

### Save and report the record

Use the bundled creation/update CLIs described above, with process-local input. In a new activity, include the work's [`project_root`](../../records.md#activity-front-matter) when known. When continuing an older activity in an otherwise authorized edit, add the field if the project is verified. If work switches projects, record the new work in a separate activity. Creation returns the actual allocated path. For an update, read content and its SHA-256 together, preserve other contributions, then submit the changed content with that original hash. On conflict, reread and reconsider; never attach a fresh hash to an old draft. The update stages and syncs a complete temporary file, preserves the activity's permissions, then checks the original hash before replacing it. A concurrent update can still race between that check and replacement.

Link results and supporting material using the [relationship rules](../../records.md#relationship-rules), including when the project root and daybook root are separate directories. For attachments, follow [Store text attachments](../operation-bpmn/RetainMaterial.md#store-text-attachments): reuse saved paths, prefer a clearly related existing task for new material, and otherwise use the activity's identifier. New activity material uses the activity month; later task consolidation adds links without moving or duplicating existing attachments.

Report the actual saved activity path briefly after successful writing. An already-saved outcome follows [Record only unsaved material](ActivityCapture.md#record-only-unsaved-material) and reports the existing path without implying a new save. If saving is unavailable, blocked, or fails, state what remains unrecorded. A failed or unconfirmed save stays due while the material remains eligible. On the next turn when a retry is possible, check the relevant record first to account for any write that may have succeeded. Relationship uncertainty can be recorded as an outcome. Capture requires an available turn. A sudden stop can leave progress since the last successful save unrecorded.

Return the verified path and validation outcome to the caller. For uncertain results use [recovery checks](ActivityCapture.md#session-ending-checkpoints).

保存済みパスと検証結果を呼び出し元に返す。最終回答は DaybookRequest でまとめる。

## 終了 [miku:bpmn:endEvent:Done]

終了の位置です。

<!-- miku:anchor Flow1 -->
`Start` から `Route` への経路です。

<!-- miku:anchor Flow2 -->
`Decide` から `Retry` への経路です。

<!-- miku:anchor Flow3 -->
`Retry` から `Done` への経路です。

<!-- miku:anchor Flow4 -->
`Route` から `Create` への経路です。

<!-- miku:anchor Flow5 -->
`Route` から `Update` への経路です。

<!-- miku:anchor Flow6 -->
`Create` から `Report` への経路です。

<!-- miku:anchor Flow7 -->
`Update` から `Outcome` への経路です。

<!-- miku:anchor Flow8 -->
`Outcome` から `Decide` への経路です。

<!-- miku:anchor Flow9 -->
`Outcome` から `Report` への経路です。

<!-- miku:anchor Flow10 -->
`Report` から `Done` への経路です。

## 再判断結果 [miku:bpmn:exclusiveGateway:Retry]

競合後の判断に従って更新するか終了します。

<!-- miku:anchor Flow11 -->
`Retry` から `Update` への経路です。

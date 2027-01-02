<!-- miku-bpmn: split-v1 -->

# 依頼の処理 [miku:bpmn:process:DaybookRequest]

依頼と現在の会話を使い、指定範囲内で各工程を実行します。

## 開始 [miku:bpmn:startEvent:Start]

会話の対象範囲を受け取ります。

## 対象を特定 [miku:bpmn:task:Classify]

```miku
output_schema: {type: object, properties: {route: {enum: [ActivityHistory, GenerateDayPlan, IssueIntake, NotificationMaintenance, RecordList, RetainMaterial, ScheduleMaintenance, TaskRegistration, TaskUpdate, TodoDisposition, TodoRegistration, TopicMaintenance, UrlReview, UrlTaskLookup, WeeklyMaintenance, conversation]}}, required: [route]}
```

依頼に該当する process ID を返す。選択肢と各工程の対象は以下の通り。複数の候補があるときは明示依頼の範囲を優先する。

- GenerateDayPlan — day-plan の生成
- ActivityHistory — activity の履歴確認と再開
- IssueIntake — GitHub Issue の取り込み
- NotificationMaintenance — 通知ワークフローの保守
- RecordList — task と todo の一覧
- RetainMaterial — 補助資料の保持
- TaskUpdate — 既存 task の更新
- TodoRegistration — todo の登録
- TopicMaintenance — topic の保存と更新
- UrlReview — URL の確認
- UrlTaskLookup — URL に関連する task の検索
- WeeklyMaintenance — 週次 task の保守
- ScheduleMaintenance — schedule の登録・変更・中止
- TaskRegistration — task の新規登録
- TodoDisposition — todo の進捗更新・再開・完了・中止・引き継ぎ

通常の会話、activity 記録のみ、説明、作業は conversation。

For a named waypoint use ActivityHistory only for explicit legacy access. Use TaskUpdate for task schema migrations only on explicit request. For topic lookup select conversation and read only TopicMaintenance / Location and discovery. Use TodoDisposition for execution when a state change is authorized. For activity-only or explanation requests use conversation. Apply user file restrictions before any child call.

Use the [record schema](../../records.md). If the project root changes, repeat DaybookStartup root and settings tasks for that location. Apply topic context and check the current request before routing. Handle task consolidation under TaskRegistration, explicit task migrations under TaskUpdate, and each explicit weekly registration or rollover under WeeklyMaintenance. For todo progress, reopening, completion, cancellation or handoff use TodoDisposition. For ordinary URL intake use UrlReview. For an explicit URL lookup choose only UrlTaskLookup.

### Task and activity responsibilities

Use activities as the primary record of daily work, investigations, observations, and reflections, including unfinished or inconclusive work. Work can start, continue, and resume using activities alone, including concrete small actions; it does not need a task first. If the record type is unclear and there is no clear todo, task, or topic operation, choose an activity without a classification question. A concrete action, a conclusion, or the existence of a related task or topic does not by itself request another record's creation or edit.

When a concrete separate action is set aside during work, use [TodoDisposition.md](../todo-bpmn/TodoDisposition.md) to keep it retrievable without task planning. “TODO追加” registers a todo. Keep the discovery and work in activities, and the outstanding action and disposition in the todo. Starting work need not create a task; explicit task registration and existing task checklists retain their roles. General recording or an unadopted proposal does not by itself request a todo.

Keep detailed attempts, observations, unsuccessful trials, options considered, and decision reasons in dated activities, with enough context to understand the work without opening every linked artifact. A lengthy but readable account may stay there; length alone does not require an attachment. Keep a task's purpose, completion conditions, progress, remaining work, and next actions easy to find. Retain the short conclusion or adopted approach needed to act; use [topics](../operation-bpmn/TopicMaintenance.md) for maintained thematic knowledge, detailed specifications, and rationale when topic consolidation is in scope. Link to that detail rather than maintaining it in both records. A task may still retain selected work-specific decision history when explicitly chosen under [Choose how to consolidate activities](../task-bpmn/TaskRegistration.md#choose-how-to-consolidate-activities). When the user asks for help starting, suggest one small first step that fits any time or effort constraints they provide.

Create a task for task-level planning or tracking, or when the user explicitly wants a particular job consolidated into a task. This can happen after several activities; task creation is not limited to registering future actions. For a requested saved summary of thematic findings, results, corrections, or specifications, use a topic instead; it can grow directly from activities without a task. An ordinary conversational summary does not by itself request either file. Activity count, duration, task completion, and session boundaries do not trigger automatic task or topic creation. If the purpose is unclear, keep recording in the activity.

When consolidation into a task is requested, first resolve any existing task for that work and choose the [consolidation strategy](../task-bpmn/TaskRegistration.md#choose-how-to-consolidate-activities). Review relevant activities across dates, including failed approaches and later corrections, and summarize the job's supported results, state, remaining work, and next actions. Use [Add a task](../task-bpmn/TaskRegistration.md#add-a-task) for a new record's ID and metadata; do not invent unfinished work or completion conditions to justify one. If thematic knowledge is also to be consolidated, follow [TopicMaintenance.md](../operation-bpmn/TopicMaintenance.md), keeping a short actionable conclusion and links in the task. Retain source activities, dates, and meaningful history; existing attachments keep their saved paths under [Store text attachments](../operation-bpmn/RetainMaterial.md#store-text-attachments). Topic creation or updating, and extracting detail from an existing task, must be in scope; do not bulk-rewrite existing tasks merely to adopt this division.

For activity lists, history and continuation, use [Find and resume earlier work](../history-bpmn/ActivityHistory.md#find-and-resume-earlier-work). A request to continue a resolved activity includes continuing the work and capturing its new progress.

When both task and activity updates are in scope and a later decision changes the approach, update the task's brief current summary and record the new decision and reasons in the corresponding activity. Update a topic's current understanding only when that topic is also in scope. Preserve earlier activities as accounts of what was tried and understood at the time. Correct factual errors explicitly so the correction remains distinguishable from a later change of approach. Use full task IDs and relative links to connect related records; when both task and activity are being updated, link them within their editing rules.

This division is implemented through the Agent's Markdown editing instructions and the existing record paths and links. The day-plan generator reads task and schedule fields to produce its snapshot; it does not reconstruct task state from activity prose. During active daybook use, activity is the common record of meaningful conversations and operation outcomes, including todo-only and task-only edits. Save activity progress according to the [current recording mode](../activity-bpmn/ActivityCapture.md#capture-checkpoints-and-episode-boundaries). A request to work on or resume a specific task includes maintaining that task's observed progress and current next actions under [Task updates during requested work](../operation-bpmn/TaskUpdate.md#task-updates-during-requested-work). This operates within turns, without background logging.

### Choose the attachments and topics directories

For a lookup without a known path or a new file, apply the first matching rule in order. Choose independently for `attachments` and `topics`.

1. Use the location the user explicitly specifies for that type.
2. Otherwise use `attachments/` or `topics/` directly under the project root when the corresponding directory already exists.
3. If the user specified no location and no directory of that name exists directly under the project root, use the corresponding directory under the daybook root. Create directories only as needed for an authorized write.

For a specific existing attachment or topic identified by a path, a link, or the current work context, use its saved path for reading and updates. Move it only when the user requests relocation. If the two roots match, the corresponding directory is the same location.

Before editing under a separate project root, follow its local instructions and check its Git status if it is managed by Git. Use the [relationship rules](../../records.md#relationship-rules) for references between the two roots. A topic under the project root can cite project material or external sources. Connect it to an activity or task from the daybook side.

### Setup before dispatch

Read records.md for the applicable schema. For each child, apply all its scope restrictions before preparing the first side effect. Resolve required roots before reading records. When daybook recording is excluded, honor that restriction in every child. Before creating a dependent file that needs an activity link, run ActivityCapture once and use the confirmed path. If the source is unavailable leave that write pending.

### Reuse completed setup checks

Apply these checks before each affected operation. For an ordinary activity-only request use conversation. If the supplied URL is just evidence for another request, apply UrlReview only within authorized scope. Use the requested Issue source only in IssueIntake. For lists, explanations and history keep source records intact. For a resumed child, reconcile writes and handoff receipts before responding. A pending approval, uncertain outcome or unresolved choice keeps the current response ID open.

Reuse a completed setup check only when its result is known, still applies to the same absolute daybook root and operation, and remains in the current conversation context. Reuse reduces repeated preparation; it never replaces a fresh read of a record being edited or its update hash.

| Check | Reuse within the current conversation | Repeat when |
| --- | --- | --- |
| Project and daybook READMEs and operation references | The read content and its applicability to the same roots and operation are clear | The relevant root changes, rules may have changed, context is unclear, or a new operation needs an unread reference |
| CLI and bundled-module match | The loaded skill location, executable CLI path, and companion modules are known to match | The CLI or skill version/path changes, a relevant file changed, loading failed, or the evidence is no longer available |
| Git status for a Git-managed daybook | In the same response, for a continuous group of edits after a known status check | Before editing in a later response, after changing roots, or when the worktree state becomes uncertain |
| Existing record content and update hash | Never reuse as the basis for another activity update | Read the current activity and SHA-256 through the update CLI for each update; reread task, topic, or schedule content before editing it |
| Post-save validation | For the latest result of the same edit group | After another edit, a conflict, or any save/validation error |

When unsure whether a check remains valid, repeat only the relevant check. Do not add a persistent cache, claim continuous external-change detection, or hash every module on every operation.

### Git operations on the work repository

When an explicit miku-scm Git request omits the target, use the repository for the work the conversation is continuing. For example, after editing another repository, `miku-scm git add commit` applies there, and an immediately following `miku-scm sync push` for the same work uses that repository too. Follow an explicit user target when given.

For a new operation with no established work, use the project root from [Resolve the project root and daybook root](DaybookStartup.md#resolve-the-project-root-and-daybook-root). If the project root is unresolved and the launch root is the daybook root, use the daybook root. Use the daybook root for Git requests about files stored there. If the target remains unclear, ask which repository the user means before running the operation.

Confirm the selected Git root and branch with read-only Git checks. Show the repository path and branch before invoking the runner, including before sync push preparation, which may commit. Pass the absolute Git root as `--repo` so the runner's launch directory does not select the target. If the chosen repository cannot be accessed, report that repository and the failure.

Follow the installed miku-scm skill's workflow and approval requirements. Keep the same repository throughout the operation, including any confirmation, resume, or recovery. For sync push apply, use the exact argument array returned by miku-scm. Daybook records for the work remain in the selected daybook repository.

### Interpret a new topic in context

During active use, at the start of each substantive topic, consider whether existing daybook records help understand the user's meaning before forming the answer. Keep the established daybook context available across topic and work-directory changes. “Next topic” can start a distinct episode while still relating to earlier records. Apply this only after initial activation; a standalone invocation without substantive input still waits under the skill's startup rule.

Start with the current request, established conversation, and relevant records already known. References can be implied by the purpose, person, event, or work described; a task-id, URL, or explicit request to look in daybook is not required. When the answer depends on earlier state or decisions, read the needed records before relying on them. If their location is unknown, narrow filename or content searches using that context, then read the useful candidates. Do not preload all records or make a history search a prerequisite for every response. Relevance is not established by the newest activity or last-used task, and useful records may be from earlier months. If there is no useful lead, proceed with the topic independently.

For example, with an application task established in the conversation, “申請、そろそろ片づけたい” can refer to that work. Consult its needed context without requiring the user to repeat the task-id. A general discussion with no supported connection can proceed as its own episode. An explicit change of purpose or instruction to avoid an association takes precedence over a resemblance to earlier work. Ask only when an unresolved reference materially affects the requested answer or action; unresolved relationships do not by themselves block conversation or capture.

Use prior records as evidence of what was recorded at that time, with the current request taking precedence. Check the selected todo for its current remaining action or disposition, the canonical task when relying on its current work state, or the relevant topic for maintained understanding or specifications. For topic lookup, follow [Location and discovery](../operation-bpmn/TopicMaintenance.md#location-and-discovery). A conversational topic change does not request a topic file. Reading relevant context does not itself resume earlier work, change a todo, task, or topic, or establish that the current activity belongs to an earlier episode.

Once an operation is requested, classify it before editing: todo, task, topic, schedule, activity, activity list or history, resumption, todo list, task list, day-plan, explicit URL-to-task lookup, explicit Issue import, notification, explanation, or explicit weekly-task maintenance. Prefer an activity for ordinary recording; choose a todo for an explicit TODO request or a concrete action clearly set aside for later under [TodoDisposition.md](../todo-bpmn/TodoDisposition.md), a topic for a requested saved thematic summary, and a task for clear task registration, task consolidation, or task editing. If only that classification is unclear, choose an activity without a classification question. Doing concrete work or reaching a conclusion does not automatically create a todo, task, or topic. Resolve an existing record by its full ID/path/title before creating a new one. When record identity is ambiguous, use the available date, month, title, and links to narrow it; do not create a duplicate silently. Keep checks and edits within the requested records and information directly needed for their consistency.

When a request explicitly asks for the URL-to-task lookup, use only that URL route. Ordinary URL receipt during active use follows the URL review route and its existing recording rules. Standalone topic lookup and explanations continue through their existing references.

Once an operation is known, read only the records and supporting material needed for it. Use scoped filename or content searches to locate unknown records rather than loading the repository's records in advance.

During active use, at the start of each substantive topic, consider whether existing daybook records help interpret the user's meaning before forming the answer. Use the conversation and relevant records as context, including implied references without a task-id; consult further records only as needed. A topic change does not itself erase that context. Follow [topic context](DaybookRequest.md#interpret-a-new-topic-in-context) for scoped reads and uncertain connections. Keep the current request authoritative, and do not turn a speculative connection into a confirmed task association, task edit, or activity merge.

Before the first concrete operation in this context, read `README.md` at the daybook root if present. If the daybook is managed by Git, check Git status and refresh it before a later response's edit group. Reuse completed setup checks only under [Reuse completed setup checks](DaybookRequest.md#reuse-completed-setup-checks). Preserve unrelated changes, and reread existing records and update hashes for every write.

Choose one operation per invocation. For multiple independent requests repeat in dependency order. Use conversation for standalone activity capture, general work, git handoff, explanations and topic lookup. Complete authorized ordinary work in Finish before returning its response. Read the selected process companion by section for nested rules. Use ActivityCapture at any required intermediate checkpoint, including before a dependent write. Carry the actual saved path and pending changes forward. Do not re-enter this dispatcher for a step within a running operation. For an open question keep the run and its exact local and remote evidence. On resume verify the saved outcome before responding.



## 経路 [miku:bpmn:exclusiveGateway:Route]

判定結果を使います。

## ActivityHistory [miku:bpmn:callActivity:RunActivityHistory]

ActivityHistory を呼びます。

## GenerateDayPlan [miku:bpmn:callActivity:RunGenerateDayPlan]

GenerateDayPlan を呼びます。

## IssueIntake [miku:bpmn:callActivity:RunIssueIntake]

IssueIntake を呼びます。

## NotificationMaintenance [miku:bpmn:callActivity:RunNotificationMaintenance]

NotificationMaintenance を呼びます。

## RecordList [miku:bpmn:callActivity:RunRecordList]

RecordList を呼びます。

## RetainMaterial [miku:bpmn:callActivity:RunRetainMaterial]

RetainMaterial を呼びます。

## ScheduleMaintenance [miku:bpmn:callActivity:RunScheduleMaintenance]

ScheduleMaintenance を呼びます。

## TaskRegistration [miku:bpmn:callActivity:RunTaskRegistration]

TaskRegistration を呼びます。

## TaskUpdate [miku:bpmn:callActivity:RunTaskUpdate]

TaskUpdate を呼びます。

## TodoDisposition [miku:bpmn:callActivity:RunTodoDisposition]

TodoDisposition を呼びます。

## TodoRegistration [miku:bpmn:callActivity:RunTodoRegistration]

TodoRegistration を呼びます。

## TopicMaintenance [miku:bpmn:callActivity:RunTopicMaintenance]

TopicMaintenance を呼びます。

## UrlReview [miku:bpmn:callActivity:RunUrlReview]

UrlReview を呼びます。

## UrlTaskLookup [miku:bpmn:callActivity:RunUrlTaskLookup]

UrlTaskLookup を呼びます。

## WeeklyMaintenance [miku:bpmn:callActivity:RunWeeklyMaintenance]

WeeklyMaintenance を呼びます。

## 操作結果を検証 [miku:bpmn:task:Finish]

実際の変更と未保存分を確認する。

### Finish the operation

Ordinary explicit task registration uses TaskRegistration. On recovery first check the planned destination and matching tasks. When resuming TodoDisposition verify both saved sides of a transfer. For GenerateDayPlan confirm the generator succeeded and inspect possible output before retrying. For operations requiring an origin activity, preserve the checked path across interruptions.

For compound requests, finish the current child and preserve any still pending independent request for the next run. Before capture mark already recorded facts and explicitly excluded intervals. Run intermediate ActivityCapture with its own run directory when an operation depends on a saved activity. Return to the same pending task after inspecting its actual path. If the required origin cannot be saved, defer the dependent write and report it.

After each edit group, inspect changed paths and verify affected links and front matter. Run `git diff --check` in each Git worktree where files were edited. Reuse the latest successful validation only for that same edit group; any later edit or failed check requires a fresh validation. Lists and explanations keep the records being inspected unchanged and follow common activity capture. An explicit instruction to use read-only access or change no files also suppresses activity writes. Briefly report material changes and the actual saved record path after successful writing; identify any unsaved progress if saving failed. Leave commit, push, PR, merge, Issue comments, and email actions to explicit requests and their appropriate workflows.

Validate front matter and relative links for each edited record. For tasks, also check ID and filename agreement, required priority and planned date range on newly created ordinary tasks, any present priority values (`1`–`9`), date ordering, and status checkboxes. For todos, follow [TodoDisposition.md](../todo-bpmn/TodoDisposition.md) for identity, statuses, and saved task handoffs without imposing task metadata. For topics, check the creation/update dates under [TopicMaintenance.md](../operation-bpmn/TopicMaintenance.md#content-and-dates); do not impose task metadata. Keep source email or event URLs when supplied. Record provisional task dates and their basis in the Markdown instead of presenting them as user-confirmed.

## 記録判断 [miku:bpmn:callActivity:Capture]

ActivityCapture を呼びます。

## 結果をまとめる [miku:bpmn:task:Reply]

子工程の確認結果を一度だけ報告する。

Inspect Capture.end, Capture.results.Assess.route and Capture.results.Save when present. For a conflict resolved with skip, use the actual reread to distinguish an existing result from a pending edit. Identify saved, pending, already recorded, deferred and excluded material accurately. Resume a selected operation after this run ends.

## 終了 [miku:bpmn:endEvent:Done]

結果を呼び出し元へ返します。

<!-- miku:anchor Flow1 -->

Start から Classify へ進みます。

<!-- miku:anchor Flow2 -->

Classify から Route へ進みます。

<!-- miku:anchor Flow3 -->

Route から RunActivityHistory へ進みます。

<!-- miku:anchor Flow4 -->

Route から RunGenerateDayPlan へ進みます。

<!-- miku:anchor Flow5 -->

Route から RunIssueIntake へ進みます。

<!-- miku:anchor Flow6 -->

Route から RunNotificationMaintenance へ進みます。

<!-- miku:anchor Flow7 -->

Route から RunRecordList へ進みます。

<!-- miku:anchor Flow8 -->

Route から RunRetainMaterial へ進みます。

<!-- miku:anchor Flow9 -->

Route から RunScheduleMaintenance へ進みます。

<!-- miku:anchor Flow10 -->

Route から RunTaskRegistration へ進みます。

<!-- miku:anchor Flow11 -->

Route から RunTaskUpdate へ進みます。

<!-- miku:anchor Flow12 -->

Route から RunTodoDisposition へ進みます。

<!-- miku:anchor Flow13 -->

Route から RunTodoRegistration へ進みます。

<!-- miku:anchor Flow14 -->

Route から RunTopicMaintenance へ進みます。

<!-- miku:anchor Flow15 -->

Route から RunUrlReview へ進みます。

<!-- miku:anchor Flow16 -->

Route から RunUrlTaskLookup へ進みます。

<!-- miku:anchor Flow17 -->

Route から RunWeeklyMaintenance へ進みます。

<!-- miku:anchor Flow18 -->

Route から Finish へ進みます。

<!-- miku:anchor Flow19 -->

RunActivityHistory から Finish へ進みます。

<!-- miku:anchor Flow20 -->

RunGenerateDayPlan から Finish へ進みます。

<!-- miku:anchor Flow21 -->

RunIssueIntake から Finish へ進みます。

<!-- miku:anchor Flow22 -->

RunNotificationMaintenance から Finish へ進みます。

<!-- miku:anchor Flow23 -->

RunRecordList から Finish へ進みます。

<!-- miku:anchor Flow24 -->

RunRetainMaterial から Finish へ進みます。

<!-- miku:anchor Flow25 -->

RunScheduleMaintenance から Finish へ進みます。

<!-- miku:anchor Flow26 -->

RunTaskRegistration から Finish へ進みます。

<!-- miku:anchor Flow27 -->

RunTaskUpdate から Finish へ進みます。

<!-- miku:anchor Flow28 -->

RunTodoDisposition から Finish へ進みます。

<!-- miku:anchor Flow29 -->

RunTodoRegistration から Finish へ進みます。

<!-- miku:anchor Flow30 -->

RunTopicMaintenance から Finish へ進みます。

<!-- miku:anchor Flow31 -->

RunUrlReview から Finish へ進みます。

<!-- miku:anchor Flow32 -->

RunUrlTaskLookup から Finish へ進みます。

<!-- miku:anchor Flow33 -->

RunWeeklyMaintenance から Finish へ進みます。

<!-- miku:anchor Flow34 -->

Finish から Capture へ進みます。

<!-- miku:anchor Flow35 -->

Capture から Reply へ進みます。

<!-- miku:anchor Flow36 -->

Reply から Done へ進みます。

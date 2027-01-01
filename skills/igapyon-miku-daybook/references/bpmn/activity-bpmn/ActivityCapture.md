<!-- miku-bpmn: split-v1 -->

# activity の記録判断 [miku:bpmn:process:ActivityCapture]

依頼と現在の会話を使い、指定範囲内で各工程を実行します。

## 開始 [miku:bpmn:startEvent:Start]

会話の対象範囲を受け取ります。

## 保存の要否と対象 [miku:bpmn:task:Assess]

```miku
output_schema: {type: object, properties: {route: {enum: [excluded, defer, empty, recorded, create, update]}}, required: [route]}
```

記録禁止は excluded、区切り前は defer、対象なしは empty、全件保存済みは recorded。未保存分について新規は create、同じ記録の編集は update。保存時は対象、草稿、既存のパスを会話内で保持する。

Use the settings from DaybookStartup. Apply exclusions before reading records. For eligible writes run the setup checks under DaybookRequest / Reuse completed setup checks. Keep all excluded material out of later checkpoints. On return inspect Save.results.Decide and the last successful write, including any skipped conflict. Retain pending content after an unresolved conflict.

For each eligible episode, choose the outcome separately. Run another checkpoint for remaining episodes before closing a session. For a dependent save, stop at an unresolved conflict and report the pending dependency. Read ActivitySave / Create for draft and CLI requirements before an update. Do not mark an unverified save as recorded.

### Active use and recording scope

Establish initial activation from a clear daybook use or operation request, or a current repository instruction directing use. Ordinary URL reading, general discussion, historical mentions, or inspecting this skill for a meta task do not initially activate daybook. Once active, continue across turns and topic changes until the user's current instructions end or limit that use. A substantive discussion after a standalone invocation is an activity operation; do not keep waiting for the words “record this”. Skill-design discussion can itself be recorded when daybook use was already active.

Activity capture is part of normal active work. Todo-only, task-only, and topic-only operations also record what was actually changed or attempted and any known reason. Lists, status checks, day-plan generation, schedule changes, and investigations likewise leave a concise account. Keep the underlying record operations within their requested scope; a list does not change task fields, and recording a future action or finding does not itself create a todo, task, or topic. A concrete action clearly set aside for separate attention follows [TodoDisposition.md](../todo-bpmn/TodoDisposition.md); an unadopted suggestion stays in the activity. Activity-only and file restrictions suppress todo writes too. A request to work on or resume a specific task includes maintaining its observed progress, adopted approach, remaining work, and next actions during that work and its follow-ups unless the user limits the scope; see [Task updates during requested work](../operation-bpmn/TaskUpdate.md#task-updates-during-requested-work). Reading a task, proposing an approach, or recording an activity alone does not establish that scope or topic-edit scope. An explicit instruction to discuss without updating task state limits task edits while normal activity capture continues. Do not infer task completion from the existence of an activity or topic.

Explicit no-recording, read-only, or named-file-only instructions take precedence over either mode, including an otherwise due save. “Operate only on this task” limits the work target while allowing the common activity record. “Change only this task file” limits written files and suppresses activity writes. Resume at the end of the specified restriction or when the user authorizes recording again. Leave the excluded interval out of later saves unless the user explicitly requests its material. Do not ask permission for ordinary capture.

### Activity clock times

By default, omit clock times from activity front matter and prose, including start, end, and occurrence times. Record them only when enabled by the project root README settings or explicitly requested by the user for the relevant activity or scope, and use only supported times; do not infer or invent them. Preserve existing recorded times unless the user asks to remove them. This policy does not suppress activity dates or change schedule records.

### Choose the recording mode

Start active daybook use in **Checkpoint Mode**, unless the project root README enables Detailed Activity Mode or the user specifies a mode. Carry the current mode across responses and topic changes within the same project. When the project root changes, use the new project settings and any explicit user instructions that still apply to that scope. Apply a scoped frequency instruction, such as “only during this investigation,” for the stated scope, then resume the mode that applies to the current project.

| User intent | Immediate action | Subsequent frequency |
| --- | --- | --- |
| 「activity記録して」「コマンドを記録して」「再現できるようにして」 as activity recording instructions, or a request for Detailed Activity Mode | Switch modes and save eligible unsaved material up to this point under [Record only unsaved material](ActivityCapture.md#record-only-unsaved-material). The switch still takes effect if there is nothing to add. | Detailed Activity Mode |
| 「ここまでだけ記録して」 or an otherwise explicit one-off save | Save eligible unsaved material in the requested scope. | Previous mode |
| 「activityあまり記録しないで」「再現性はあまり気にしないでいい」 as frequency instructions, or a request for Checkpoint Mode | Apply the new frequency. Save pending material when the next checkpoint is reached. | Checkpoint Mode |

Interpret intent in context. A clear request to record a daybook activity can itself activate daybook. A general request to make software reproducible, a quoted recording instruction, or an example in a skill design discussion does not activate daybook or change the mode on its own. A mode switch alone adds no activity content and does not start a new episode.

### Capture checkpoints and episode boundaries

**Checkpoint Mode.** Save when the work reaches a meaningful boundary for whoever resumes it. Examples include a finding that settles an important question, an adopted approach, a failure that changes the next attempt, and completion, pause, handoff, or a change of topic with relevant work still unsaved. A boundary can occur during one long response. When several responses pursue the same question and have yet to reach a boundary, carry the material forward. At the save, gather the relevant unsaved material since the last save or since the episode began. Include what was learned or decided and what remains open, even if the work is inconclusive.

**Detailed Activity Mode.** Save after each meaningful group of commands, attempt, comparison, or decision, including within longer work. Group commands that serve the same purpose. When recording commands or reproducible steps, include the purpose, relevant working directory, prerequisites and inputs, the commands and meaningful arguments actually used, and the observed result or failure and next action. Include exit codes or output excerpts when useful and available. Redact secret values and distinguish proposed steps from observed execution. The same evidence rules apply when adding unsaved material from before a mode switch.

**Operations that need a save.** An explicit save request and an operation whose procedure needs the activity at a particular point keep their own timing in either mode. Treat a standalone operation with a meaningful outcome as a work boundary, including an operation that failed. Follow the operation's ordering when saving an activity before a related task, todo, or topic. Reuse an activity already written for the same work, including by Issue intake. If the source activity is already saved and there is nothing to add, use its path without rewriting it. Apply the current write restrictions in all cases.

Summarize the expressed purpose and background, proposals, comparisons, attempts and observations, changes of understanding, unresolved questions, and next checks as useful. Distinguish a proposal from an adopted decision, and historical knowledge from current observations. Ground the record in conversation and visible results; do not invent reasoning, attempts, or acceptance. Preserve earlier tentative views and unsuccessful approaches when later conclusions change them. Make factual corrections distinguishable from later decisions. Narrative normally uses Japanese polite form under the skill's style rule.

Continue the same dated work episode in its existing activity, preserving its path and other contributions. Apply [Edit activities over time](ActivityCapture.md#edit-activities-over-time) to distinguish same-day refinement, overnight finishing edits, and dated corrections to older records. Keep new work on another date or a distinct topic in a new activity, linking relevant previous work when useful. A repeated URL, the newest filename, or a task reference alone does not establish episode identity. If identity remains uncertain, record the new occasion independently with the relationship left open rather than silently merging it into an old episode.

Save at each checkpoint as it occurs, including during longer work when an important result or decision is ready. Before a final reply, check for checkpoints reached in the current turn and earlier saves still due. Carry forward open discussions that have yet to reach a checkpoint. Skip repeated information and keep related saves in the same episode. Activity writes and their helper commands belong to the underlying episode and do not themselves trigger another recording operation.

Keep the evolving account in activities, including work with no task. Keep an adopted separate follow-up action retrievable as a [todo](../todo-bpmn/TodoDisposition.md) when its capture is in scope. Work on a selected todo can continue through activities, maintaining that todo's supported remaining action and outcome without requiring a task; a task handoff must save the destination before closing the todo as transferred. When a saved thematic summary is wanted, consolidate current understanding, findings, specifications, and corrections into a [topic](../operation-bpmn/TopicMaintenance.md); no task is required. Create a task for managing a job or for an explicit request to summarize that job as a task under [record responsibilities](../startup-bpmn/DaybookRequest.md#task-and-activity-responsibilities). Todo, task, and topic creation remain optional, and activity-only requests edit none of those records. Preserve the underlying activities as the history of trials, mistakes, and corrections. Retain a supporting artifact when [RetainMaterial.md](../operation-bpmn/RetainMaterial.md) justifies it. Unresolved conclusions, task association, topic placement, or long-term storage do not prevent an activity record. Length alone does not require an attachment, and a conversation transcript is not the default deliverable.

#### Session-ending checkpoints

During active daybook use, interpret the user's intent in context. “今日の作業はこれでおわり”, “中断します”, “続きは明日”, and “生成AIを再起動します” are immediate checkpoints in either mode when they signal an actual end, pause, handoff, or restart of the work or session. Treat quoted examples and discussion about restarts as conversation content. Apply the user's current recording and file restrictions first.

An ordinary signal that work or daybook use is ending requests a final checkpoint. “もう記録しないで”, “activityを保存せずに終わって”, read-only instructions, and named-file-only restrictions suppress any save they disallow. Respect the stated scope and leave excluded material out of later saves.

When saving an activity for a pause or preparing a handoff for later resumption, add the current daybook root’s absolute path to the activity body under “再開時の daybook root”. Include that path and a reference to the saved activity in the handoff reply so a later conversation can locate the record.

Check the permitted scope that is ending. If the session is ending, include earlier episodes in the current conversation with eligible unsaved material, such as a save that failed before a topic change. Follow [Record only unsaved material](ActivityCapture.md#record-only-unsaved-material) for each episode. Save missing results and decisions, and include unfinished work and the first useful next action when they will help someone resume. Attempt each due save before the closing reply or any action that ends the session.

If a save result is missing, reports an error, or is otherwise uncertain, verify before retrying:

- For an update to a known activity path, read that activity and compare its content with the intended change. If the write is absent or partial, resolve the failure cause, reconsider the change against current content, and use a fresh snapshot and hash before retrying.
- For a new activity with no confirmed path, list activities for the activity's actual date and inspect plausible candidates for this episode. If one contains the material, report its path. Retry creation only after the search confirms the activity is absent, the failure cause is resolved, and recording remains permitted. Use the creation CLI so allocation checks existing and pending paths.
- If access or matching remains uncertain, do not retry a create or claim success. Report that the save could not be confirmed and summarize what remains unsaved in the reply when useful for resumption.

Report the path for each activity saved or confirmed to already cover the work. Use [Find and resume earlier work](../history-bpmn/ActivityHistory.md#find-and-resume-earlier-work) in a later session.

### Record only unsaved material

Apply the [mode rules](ActivityCapture.md#choose-the-recording-mode) separately from deciding what to save. Compare the eligible material with the relevant saved activities before each save. Reread their current bodies to verify coverage. Use known paths or scoped searches, including the actual activity date when it is earlier than today. For each update follow [Add an activity](ActivityCapture.md#record-only-unsaved-material) and obtain a fresh snapshot of the body and its SHA-256.

- If all requested material is already saved, make no file change and do not invoke a write CLI. Reply briefly, for example “すでに記録済みです。追加する内容はありません。” with a link to the existing activity or activities. Do not rewrite for style, allocate another suffix, or record the request or this coverage check as another activity. A date change alone does not require a new record.
- If some material is missing, save the unsaved information under the episode and date rules, preserving earlier contributions without repeating their account. This includes omissions from an earlier save, even if no work happened after it. Report the actual additions and saved paths.
- If saved coverage cannot be verified, do not claim “記録済み”. Inspect the relevant records or report the specific uncertainty or access failure; ask for the target only when it cannot be resolved from context. A failed earlier save is not a saved record.
- If there is no substantive material to save and no existing record to confirm, say that there is nothing to record rather than claiming it is already saved.

Judge whether the same occurrence and information are recorded, rather than whether the wording matches. Work actually performed again is a new occurrence even if its result is identical. New observations, questions, decisions, or corrections remain recordable without a new execution. An explicit request to revise wording or organization follows the editing rules below.

### Edit activities over time

Use the activity's front matter date and today's Asia/Tokyo calendar date to choose the editing approach. Editing a record does not renew this boundary; preserve its actual activity date and saved path.

- On the activity's date, append progress, fill omissions, clarify wording, and organize the account for readability. Preserve the meaningful order of attempts, observations, results, and decisions, including earlier uncertainty and unsuccessful approaches. A revised current summary must leave that history readable. For example, retain that A was tried and failed before B was adopted; do not rewrite the account as if B had been chosen from the start.
- From the next calendar date onward, preserve the saved account. Add a clearly labelled supplement or factual correction to that activity with the actual addition/correction date and the information being added or corrected. Keep the original claim identifiable and explain the correction when needed. Record new work, later conclusions, and changes of approach in a new activity for their actual date, linking the earlier account. Do not reorganize an older account around later knowledge or add backlinks to it merely because new work refers to it.
- At any time, meaning-neutral typo and formatting fixes may be made without a dated correction note. Changes to facts, uncertainty, decision reasons, or sequence are substantive edits and follow the rules above.

Allow finishing edits to one continuous work episode that began before midnight and is still being finished just after midnight in the same activity. Preserve the actual sequence and identify after-midnight dates when needed. This exception ends with that continuous work; returning later for the next day's retrospective uses dated supplements or corrections. It is not a rolling 12- or 24-hour window renewed by further edits.

Newly recording known past work remains allowed: use its actual activity date and distinguish the later recording date in the body. Initial creation does not reopen an already saved older episode for rewriting. All updates, including dated supplements and minor fixes, still use the activity update CLI and a fresh content/hash snapshot under [Add an activity](ActivityCapture.md#record-only-unsaved-material).

Apply the mode above and the user’s recording restrictions. Check the relevant saved episode for the same occurrence and facts. If they are already saved, report its path. Use the Asia/Tokyo activity date and include the verified project root. Keep a coherent episode together.
   If the user reports completed work and asks to record it, save it as their reported result. Verify or repeat the work only if the user also asks you to do so.
Continue the same dated episode in its existing file. Keep legacy paths. Use a new activity for a distinct episode or new work on a later date. For a factual correction to an older account, preserve the original and label the dated correction. See the [full date policy](ActivityCapture.md#edit-activities-over-time) for overnight work, late recording and minor edits.

保存対象と草稿は会話で維持し、保存を呼ぶときだけ Assess.route を子の route に束縛します。既存 task の更新可否は TaskUpdate の Task updates during requested work を参照してください。

## 経路 [miku:bpmn:exclusiveGateway:Route]

判定結果を使います。

## 記録禁止 [miku:bpmn:endEvent:Excluded]

対象外にします。

## 保留 [miku:bpmn:endEvent:Deferred]

次の区切りに持ち越します。

## 対象なし [miku:bpmn:endEvent:Empty]

保存対象がありません。

## 記録済み [miku:bpmn:endEvent:Recorded]

確認したパスを使います。

## 保存 [miku:bpmn:callActivity:Save]

ActivitySave を呼びます。

```miku
bindings: {route: Assess.route}
```

## 終了 [miku:bpmn:endEvent:Done]

結果を呼び出し元へ返します。

<!-- miku:anchor Flow1 -->

Start から Assess へ進みます。

<!-- miku:anchor Flow2 -->

Assess から Route へ進みます。

<!-- miku:anchor Flow3 -->

Route から Excluded へ進みます。

<!-- miku:anchor Flow4 -->

Route から Deferred へ進みます。

<!-- miku:anchor Flow5 -->

Route から Empty へ進みます。

<!-- miku:anchor Flow6 -->

Route から Recorded へ進みます。

<!-- miku:anchor Flow7 -->

Route から Save へ進みます。

<!-- miku:anchor Flow8 -->

Route から Save へ進みます。

<!-- miku:anchor Flow9 -->

Save から Done へ進みます。

<!-- miku-bpmn: split-v1 -->

# 補助資料の保持 [miku:bpmn:process:RetainMaterial]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

補助資料の保持や attachment の配置の依頼と、解決済みの対象を受け取ります。

## 保持の必要性と置き場所の判断 [miku:bpmn:task:Decide]

activity で十分か、別資料の保持が必要かを判断します。

### Choose where information belongs

Use the following preference order within the requested recordkeeping scope:

This order concerns work accounts and supporting artifacts. For a requested maintained thematic summary or specification, use a [topic](TopicMaintenance.md), linking to its evidence. A topic is a daybook record, not an attachment or a reason to copy source material.

1. **Activity body:** Keep the work account, attempts, observations, findings, decision reasons, and remaining questions together while readable. Include enough context to understand the work without opening every linked artifact. Length alone does not require a separate file. During active use, task-only, topic-only, and schedule-only operations also receive the common [activity record](../activity-bpmn/ActivityCapture.md); this does not authorize changes to other records.
2. **Durable storage outside daybook:** For material that needs a separate home, prefer a user-designated managed location outside this repository, including another Git repository. This applies to original material and valuable generated or human-edited results, whether text or binary. Keep the relevant findings and a stable reference in daybook.
3. **Attachments:** Keep a necessary text artifact in the selected `attachments/` directory when doing so has a concrete benefit, such as a dated investigation snapshot or a compact reproduction script. An explicit request for an in-repository text attachment is sufficient. Neither receiving a file nor lacking an external destination automatically requires an attachment. Record the purpose briefly where it is not evident from the account or link label.

Use an existing designated storage convention; do not invent an archive root, directory taxonomy, service, or reference scheme. A request to record work does not itself authorize moving or uploading source files. Carry out storage operations when covered by the user's instructions; otherwise record the retention need and known location. Routine recording does not scan or migrate unrelated stored material.

### Decide what to retain

Identify the facts needed to understand the work and the artifacts worth retaining. Temporary source copies, caches, previews, and reproducible intermediates may remain in working storage. Original material, an adopted final result, and human corrections may require durable retention. A rerun command alone does not preserve editorial decisions or the exact result used at the time.

Keep only the useful or requested scope. Do not preserve large or repetitive text dumps by default. When extraction is needed, retain the relevant text and identify its source and omitted portions. Respect an explicit request for a complete transcription or full text; the storage preference does not authorize shortening that deliverable. If text loses information that matters, explain the limitation and prefer a stable reference to the original. A conversion failure does not make binary storage the default.

The following describes content treatment; use the preference order above to choose its storage location.

| Supplied material | Default handling |
| --- | --- |
| Markdown or plain text | Retain the necessary content as text; avoid unnecessary full copies. |
| CSV, JSON, logs, and other structured text | Select only the needed scope; do not copy a large source wholesale by default. |
| Images, including SVG | Keep a stable reference and a short description or requested text extraction. Treat SVG as an image for this policy. |
| Audio or video | Keep a stable reference and relevant notes; save a requested transcript as text. |
| XLSX, DOCX, PPTX | Prefer a stable reference. If text preservation is needed, consider the supported converter in `igapyon-miku-ms-office` when that skill is explicitly in scope; inspect the actual output and retain only necessary Markdown. |
| PDF | Prefer a stable reference. If text is needed, extract the requested pages and use OCR only for necessary scanned pages; note method, scope, and limits. |
| Other binary or archive | Prefer a stable reference and relevant facts. Do not store the binary by default. |

File extensions do not determine whether content is text. Do not use base64, `data:` URLs, embedded media, binary-as-text JSON, or archives to bypass this policy. A `.md` file containing a large encoded binary is still treated as that binary.

### Attachment storage and text-first policy

Read this reference before retaining supplied files, generated results, or supporting material for a daybook record. Keep the daybook repository small and useful as a text-based record.

Before retaining supplied material or generated results, follow [RetainMaterial.md](RetainMaterial.md). Prefer keeping the work account and necessary findings in the activity itself. For separate materials, prefer a user-designated durable location outside the daybook repository, including another Git repository, and record a stable reference. Use text attachments deliberately when preserving a supporting artifact with daybook has a concrete benefit, such as a dated evidence snapshot or a reproduction script. Preserve valuable final or human-edited results as well as originals; `workplace/` is temporary working storage, not evidence of durable retention. If long-term storage is undecided, state that in the in-scope record. Retaining a binary in daybook Git remains an extremely rare, file-specific exception. Follow [Store text attachments](RetainMaterial.md#store-text-attachments): reuse existing saved paths; for new material, prefer a clearly related existing task's task-id folder, otherwise use the activity's actual filename stem. A new activity attachment uses that activity's month. Do not create a task solely for storage; later task consolidation links to existing attachments without relocating or duplicating them. The reference also covers task-only and schedule-only placement and how to link to the saved file. Keep one copy of shared material and do not copy attachments into generated day-plans.

## 必要な資料の保存と参照 [miku:bpmn:task:Retain]

保持する場合は指定先または規則に従う保存先を使い、記録から参照できるようにします。保持不要なら何も保存しません。

### Store an attachment

Before retaining supplied files or generated results, follow [RetainMaterial.md](RetainMaterial.md). Prefer the activity body for the work account and necessary findings. For separate materials, prefer a designated durable location outside daybook, including another Git repository. Choose a text attachment when keeping that artifact with daybook has a concrete benefit; an explicit request to keep a text artifact here is sufficient. A missing external destination alone does not require an attachment. Keep originals and valuable final or human-edited results distinguishable from temporary outputs. The reference defines how to record an undecided storage destination and the extremely rare binary exception; “attach this” alone does not authorize binary storage.

For source copies and conversion intermediates, follow [Temporary work files](../../../SKILL.md#temporary-work-files).

After choosing an in-repository attachment, place only the final necessary text in the [selected attachments directory](../startup-bpmn/DaybookRequest.md#choose-the-attachments-and-topics-directories). Follow [Store text attachments](RetainMaterial.md#store-text-attachments) in order: reuse an existing saved path; for new material prefer a clearly related existing task's task-id folder; otherwise use the activity's actual filename stem. Do not create a task solely for attachment storage. A new activity attachment uses the activity's month even when its related task was created in an earlier month. Later task consolidation links to the saved attachment without moving or copying it. The reference also defines task-only and schedule-only placement. Preserve a useful supplied filename when possible; if a same-name file exists, do not overwrite it. Link to the saved file and verify the target. Keep one copy of shared text, create directories only when needed, and do not copy attachments into generated day-plans.

### Store text attachments

Use [Choose the attachments and topics directories](../startup-bpmn/DaybookRequest.md#choose-the-attachments-and-topics-directories) for attachment lookup and storage. Within the selected attachments directory, use the relative paths below. A specific location explicitly supplied for the artifact takes precedence for a new file.

1. **Already saved material:** use its saved path, including when updating it within the requested scope. A new activity, month, task, or topic association does not move or duplicate it.
2. **New material clearly related to an existing task:** prefer `YYYY/YYYYMM/<task-id>/`, using that task's existing front matter `id`.
3. **New material without a task or a clear task relationship:** use `YYYY/YYYYMM/activity-YYYYMMDDaaa/`, using the actual activity filename stem, including its suffix, as the activity identifier. Existing unsuffixed and shorter-suffix names remain valid. A task is not needed for investigation or trial results to be retained here; do not create one solely to choose a storage folder.

Existing attachments under `YYYY/YYYYMM/attachments/` keep their saved paths. The hierarchy above applies to new material under either root.

A clear task relationship means the material serves that task's purpose or is one of its work products; topic resemblance alone is insufficient. Leave an unsettled relationship open and use the activity's folder instead of forcing the material into a vaguely related task. An activity-only request can use an existing task's folder when that relationship is clear; the folder choice does not authorize editing the task.

For a new artifact arising from an activity, use `YYYY/YYYYMM/` within the selected attachments directory for the year and month of that activity's `date`, including when recording past work later. A distinct new artifact or explicitly requested dated snapshot uses this rule. An existing artifact keeps its saved path across months.

The parent year/month records the activity month; the month inside a task-id records when the task was created. They may differ. For example, a November activity concerning an October task can create:

```text
attachments/2026/202611/task-202610-00014/findings.md
```

The task itself stays in its October `tasks/` directory. The same task-id may have attachment folders in multiple activity months; this is valid and does not require renaming the folder, moving the task, or creating another task. Link the material from the activity being recorded. When task editing is also in scope, use the task's links to relevant activities or material to make its supporting records discoverable. An activity-only request does not add a task edit just because the attachment folder uses a task-id.

If an attachment request has no activity, for example because the user restricted written files, and a clearly related task exists, use the requested work date, defaulting to today in Asia/Tokyo. Save under `YYYY/YYYYMM/<task-id>/` within the selected attachments directory. The common recording rules still apply during ordinary active use; do not create a dummy activity or task solely to choose an attachment location. For schedule-only material, use the event month and `YYYY/YYYYMM/schedule-YYYYMMDD-name/` within that directory. If the requested scope prevents using or creating any relevant record, resolve the destination with the user rather than inventing an identifier.

When a task is later created from activities, or a previously uncertain task relationship becomes clear, link the task to the existing attachments at their saved paths within the task-edit scope. Do not automatically move, rename, or copy activity attachments into its task-id folder. New artifacts created after that task exists prefer its folder when clearly related; updates to an existing artifact still use its saved path. Keep one canonical copy when several tasks or activities use the material. Reorganization is a separate, explicitly requested operation, not a side effect of task consolidation.

A todo links to existing material and uses the same task/activity rules for new supporting artifacts; there is no todo-id attachment folder. Later transfer to a task keeps those paths.

A topic can link to attachments at their existing paths under the [topic source link rules](TopicMaintenance.md#content-and-dates). Creating or consolidating a topic adds no topic-specific attachment hierarchy; new supporting artifacts follow the same task/activity placement rules above, without creating a task solely for storage. Record-only scope restrictions still apply.

Use UTF-8 text, normally `.md` or `.txt`. Preserve a useful native text format for reproduction scripts or selected command logs. Preserve a supplied filename when practical, avoid overwriting an existing file, and create directories only when needed. Link from the record using a relative path within the same root or a [durable reference](RetainMaterial.md#durable-references-and-undecided-storage) to an attachment under a separate project root. Keep links between roots on the daybook side. Keep one copy of shared material and link to it from other records. Never copy attachments into generated day-plans.

For extracted text, identify the source and the relevant page, sheet, date range, or other scope. Note the extraction method and material limitations when they affect interpretation. Clearly distinguish extracted text, OCR, and summaries. Do not claim that a conversion retained images, layout, charts, or content absent from its output.

### Durable references and undecided storage

Use a supplied or user-designated stable reference. Identify what the artifact is, its role (original, adopted result, or supporting evidence), and the date, version, or scope needed to distinguish it. For evidence from a changing repository, use a revision-specific reference when known and relevant. Preserve known source URLs. Do not invent a URL or use a temporary path or machine-specific absolute path as a permanent reference.

If a known working copy exists but no durable destination has been established, record its name and current local location as working context, explicitly labeled temporary or local-only, with `長期保管先未確定`. Do not present it as a permanent result link or claim that archiving has happened. If even the current location is unknown, say so. Preserve known paths needed to resume the work rather than replacing them with a fictitious archive reference. Ask for a destination only when carrying out the requested retention operation needs one; ordinary activity recording can finish with the unresolved storage state stated.

Keep retention state separate from task completion. A completed transcription may still have undecided long-term storage. Do not reopen a task, add an archival task, or add a new completion condition automatically; apply the existing task-scope and completion rules. If retention is explicitly part of the task's completion conditions, evaluate that condition too.

### Temporary source and conversion files

Keep source copies, page images, OCR output, and conversion intermediates outside Git-managed paths. Follow [Temporary work files](../../../SKILL.md#temporary-work-files) for the dated `workplace/` layout, the Git ignore check, and the fallback outside the repository.

Do not copy originals or intermediate files into `attachments/` and remove them later; `git add --all` could capture them. Work from the temporary source and retain only the text selected under the preference order above. A file in `workplace/` remains a working copy even if its name says “final” or the task is done. Record an unresolved durable destination as described above; a working path does not substitute for a permanent reference. This policy does not authorize deleting working copies.

### Extremely rare binary exception

Keeping an original binary in the daybook's Git history is an extremely rare exception. It may be considered only when all of these conditions hold:

- The user explicitly asks to keep that particular original in the daybook repository; routine wording such as “attach this” or “record this” is not enough.
- The information cannot reasonably be preserved as text and the original cannot reasonably be managed at a stable external or separately managed location.
- Keeping the original in this repository has a clear, durable purpose that outweighs repository growth; convenience or small file size alone is not sufficient.

Apply any exception only to the named file. Record its type, size, and reason briefly, link it from the relevant record, and avoid duplicate copies. If the request does not establish why these conditions are met, explain the tradeoff and clarify the intended storage before adding the binary. Never broaden one exception to other files or future imports.

### Existing attachments

Apply this policy to new material and files that the user asks to update. Do not relocate existing attachments or workplace results, or remove or convert existing binaries, during ordinary record edits. When an in-scope record depends on temporary material, state its retention status without starting a migration. If the user requests cleanup, review tracked files individually for type, size, references, and a usable external source before changing links or deleting files. Removing a file from the current tree does not remove its historical Git copies.

## 保存先とリンクの確認 [miku:bpmn:task:Report]

必要な資料と参照が確認できた範囲を報告します。

## 操作の確認完了 [miku:bpmn:endEvent:Done]

親工程の記録判断へ結果を返します。

<!-- miku:anchor Flow1 -->
`Start` から `Decide` への経路です。

<!-- miku:anchor Flow2 -->
`Decide` から `Retain` への経路です。

<!-- miku:anchor Flow3 -->
`Retain` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

# Activity workflow

For ordinary capture, follow this checklist. Use the linked policy sections when a special case applies. Checking Git status is read-only. Synchronize the repository only on explicit request.

1. **Decide whether to save.** Follow the current recording mode and restrictions in SKILL.md. Check the relevant saved episode for the same occurrence and facts. If they are already saved, report its path. Use the Asia/Tokyo activity date and include the verified project root. Keep a coherent episode together.
   If the user reports completed work and asks to record it, save it as their reported result. Verify or repeat the work only if the user also asks you to do so.
2. **Choose the record.** Continue the same dated episode in its existing file. Keep legacy paths. Use a new activity for a distinct episode or new work on a later date. For a factual correction to an older account, preserve the original and label the dated correction. See the [full date policy](activity-capture.md#edit-activities-over-time) for overnight work, late recording and minor edits.
3. **Save with the bundled CLI inside BPMN.** Follow [Save through BPMN](#save-through-bpmn) before writing. Run the CLI using an absolute script path and explicit `--repo-root DAYBOOK`. The matching target CLI is also supported. Create with `create-activity.mjs --date YYYY-MM-DD --stdin` and supply complete Markdown with front matter containing `type: activity`, `date` and, when known, `project_root`. Add a title and the facts, decisions and next actions that matter. Pass `--previous PATH` for a new file that continues a known activity.
4. **Update from a fresh snapshot.** Use `update-activity.mjs --path PATH --read` to get both content and SHA-256. For an addition use `--path PATH --expected-sha256 HASH --append --stdin` with only the new Markdown. For corrections or reorganizing the existing content, omit `--append` and submit the revised full Markdown. Preserve existing contributions. On conflict, reread and reconsider before retrying. If the result is uncertain, verify what was saved before retrying.
5. **Check and report.** Use the returned path, check the relevant links and diff, and report the actual result. See [save recovery](activity-capture.md#save-and-report-the-record) and [uncertain saves](activity-capture.md#session-ending-checkpoints) if needed.

When work on a specific task is requested, follow [Task updates during requested work](operations.md#task-updates-during-requested-work). For a requested task consolidation, honor the [chosen decision history](operations.md#choose-how-to-consolidate-activities). An activity-only request authorizes activity edits only.


## Save through BPMN

Complete steps 1 and 2 first. Whenever they determine that an activity must be written, start the BPMN process before executing steps 3 and 4. Use `experiments/activity-bpmn/ActivitySave.bpmn` from the `miku-daybook-skills` checkout. With sibling checkouts, use `miku-bpmn-skills/src/cli.mjs` as the runtime. Start with `split-run start BPMN_FILE --inputs '{"route":"create"}' --run-dir RUN_DIR --work-dir DAYBOOK_ROOT`. Use `{"route":"update"}` for an existing activity, including full-body corrections. Use a separate run directory and keep the draft and resolved target in the current context.

Follow the returned task instructions. Use the existing CLIs from steps 3 and 4 inside the BPMN write task, then report the result as in step 5. On a conflict, follow the process's reread and reconsider step. If a write may have occurred, check the record before any retry. If the definition or runtime is unavailable, report that the save is pending and identify the missing dependency.

## Add an activity

Use the [recording mode and operation timing](activity-capture.md#capture-checkpoints-and-episode-boundaries) to decide when to save. Before choosing creation or update, follow [Record only unsaved material](activity-capture.md#record-only-unsaved-material). If the requested information is already saved, confirm the existing record without calling a write CLI; apply the saving procedure below only when there is material to add or an explicitly requested edit.

Before editing a saved activity, apply [Edit activities over time](activity-capture.md#edit-activities-over-time): same-day refinement preserves the meaningful sequence, while older accounts receive dated supplements or corrections. The same policy defines the narrow overnight finishing exception and meaning-neutral fixes.

Use the Asia/Tokyo calendar date unless the user gives another date. Resolve whether this is a new episode or an update to an existing episode by reading the relevant activity titles and links for that date. New episodes use `activities/YYYY/YYYYMM/YYYYMMDD/activity-YYYYMMDDaaa.md`, then `aab…aaz, aba…zzz, aaaa…`, restarting at `aaa` each date and increasing the suffix length on overflow. Continue the resolved file for a follow-up or correction to that episode. Existing files under legacy `YYYY/YYYYMM/activities/`, including unsuffixed and one- or two-letter names, remain valid; preserve their names, links and attachments. When shorter legacy suffixes exist on the same date, the next new suffix is at least `aaa`. See [records.md](records.md#directory-and-filename-rules) for ordering and allocation rules. Multiple episodes in one file after parallel editing are acceptable.

For new files, use the bundled [create-activity.mjs](../assets/daybook/scripts/create-activity.mjs), which shares [activity-files.mjs](../assets/daybook/scripts/activity-files.mjs) with Issue intake. It considers current files, local Git history and pending paths, avoids reusing deleted suffixes, and uses exclusive creation. A rejected candidate is reserved for this creation attempt, including a collision with a case variant such as `.MD`, so the next allocation advances. After 32 collisions it stops with `ACTIVITY_CREATE_CONFLICT` and the last candidate path; preserve existing files and retry after resolving the contention. It returns the final repository-relative path and any warning about unavailable history; read the returned path rather than predicting a filename. Allocation sees local Git history only, so a shallow checkout or unavailable branches may have an incomplete history.

When a new activity continues a known activity, pass `--previous REPO-RELATIVE-PATH` to the creation CLI. Reuse the actual saved path from the earlier creation result or from the record selected and read during resumption. Use the immediate activity in that work's history. A distinct new episode or one with no established predecessor can start without this option. Keep the previous activity intact, and use ordinary links for related material. When continuing within the same activity, use its normal update procedure.

Create and update activities only through the corresponding bundled CLI; direct Markdown writes bypass these checks. Use matching installed `scripts/create-activity.mjs` and [scripts/update-activity.mjs](../assets/daybook/scripts/update-activity.mjs) in the target repository when available. Otherwise run the loaded skill bundle's CLI by absolute path with `--repo-root`, or integrate the matching `create-activity.mjs`, `update-activity.mjs`, [activity-history.mjs](../assets/daybook/scripts/activity-history.mjs) for listing and tracing, `activity-files.mjs`, `day-plan.mjs`, `record-paths.mjs`, and [vendor/yaml-runtime.mjs](../assets/daybook/scripts/vendor/yaml-runtime.mjs). Include its [yaml.LICENSE](../assets/daybook/scripts/vendor/yaml.LICENSE) with copied scripts. The bundled `.mjs` tools use Node.js and local skill files only; no npm install, npm ci, package manifest, or target-repository YAML package is required. Before using an installed CLI, verify it and its companion modules match the loaded bundle. Reuse that completed check under [Reuse completed setup checks](operations.md#reuse-completed-setup-checks) while the paths, files, and context remain valid; repeat it if any listed invalidation applies. An older CLI may lack standard input or guarded updates. Preserve target-specific changes and use the bundle directly when safe integration is unclear. Tasks, topics, and schedules use their ordinary Markdown editing workflows.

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

Both write CLIs accept exactly one of `--stdin` or `--file DRAFT.md`. If a draft file is needed, allocate a unique per-operation directory or filename using exclusive creation in verified ignored temporary storage; never share a fixed draft path across sessions. Creation defaults to today's Asia/Tokyo date and the CLI's parent project as repository root. Always pass `--repo-root /absolute/daybook` when executing either CLI from a different project. Creation validates the Markdown date against the requested date and writes without replacing an existing file. For a new attachment, use a clearly related existing task's task-id, otherwise the returned final activity filename stem, following [attachments.md](attachments.md#store-text-attachments). Existing attachments keep their saved paths. Verify relative links from the final activity path.

When editing an existing episode, obtain a fresh snapshot of its current content and SHA-256 for every update; never reuse either across updates. Completed setup checks may be reused under [Reuse completed setup checks](#reuse-completed-setup-checks), but not the activity content or hash. Obtain the snapshot with:

```sh
node scripts/update-activity.mjs --path activities/2026/202611/20261106/activity-20261106aaa.md --read
```

Read the returned JSON `content`, make the relevant edits while preserving other contributions, and submit the updated Markdown through `--stdin` with `--path` and `--expected-sha256` set to that snapshot's `sha256`. The CLI writes and syncs the complete draft in a temporary file beside the activity. It preserves the activity's file permissions, then rereads the original and checks its hash immediately before replacing it. A changed or missing file stops with `ACTIVITY_UPDATE_CONFLICT`. Read the latest content and reconsider the edit before retrying. Never submit a stale draft with only a fresh hash attached. Successful updates return `path` and `sha256`.

If staging or replacement fails, the original activity stays intact. A concurrent write between the final check and replacement can still race.

Keep a single coherent event together when its place, activity, and instrument belong to one event. For example, an afternoon ensemble at a named venue while playing violin is one activity item.

For work or investigation, include the purpose, approaches tried and changed, observations and results, conclusions and their reasons, remaining questions, and next actions when known. Ground the account in reported work, the conversation, and visible results; do not invent attempts, outcomes, alternatives, or motivations. Recording an inconclusive investigation is valid. Keep trial-and-error history in the same activity item while it remains readable; when supporting material obscures the account, use a stable external reference or a deliberately chosen text attachment under [attachments.md](attachments.md), while preserving the findings and decision reasons in the activity. Choose the detail needed to understand or resume the work rather than a fixed length or mandatory set of headings for every activity.

When the user says work was done, record the fact at the completion boundary. Activity-only requests update the activity only. For a todo update, apply [todos.md](todos.md) within its scope and completion rules. Update a related task only when task editing is in scope under [Task completion and scope](operations.md#task-completion-and-scope) or [Task updates during requested work](operations.md#task-updates-during-requested-work), and apply the completion evidence rule before marking it done.

<!-- miku-bpmn: split-v1 -->

# activity の履歴確認と再開 [miku:bpmn:process:ActivityHistory]

activity の記録から到達点を確認し、依頼に応じて結果の提示、選択待ち、作業への引き渡しまでを扱います。

## activity の履歴を調べる [miku:bpmn:startEvent:Start]

依頼と、判明している日付・対象・root を受け取ります。

## 関連する記録を絞る [miku:bpmn:task:Search]

明示された waypoint の場合だけ下記の waypoint 手順で指定箇所を確認します。通常は必要な事前確認を行い、activity-history.mjs で候補を調べます。日付・期間・対象の指定を優先します。指定のない再開や最近の作業の確認では、直近48時間から検索し、候補がなければ96時間へ広げます。それでも候補がなければ検索範囲を報告します。project が指定された場合の再検索と、旧 waypoint の扱いも既存手順に従います。

### Find and resume earlier work

When the user asks about earlier or current work or asks to resume, follow the [required checks for a concrete operation](../startup-bpmn/DaybookRequest.md#reuse-completed-setup-checks). Use the current request and any known paths, dates, names, and purpose to select relevant work, including legacy records.

When the request concerns an identified project, use its resolved project root to scope the search. This includes a request made from a project that uses a separate daybook root. Pass `--project-root` to `list` and match records against their saved [`project_root`](../../records.md#activity-front-matter). If matching records are insufficient, use an unfiltered search for earlier records without the field. Verify their work location from links or the account before treating them as matches. Subject and recency alone do not establish the project. When launched from a shared `daybook` with no project specified or established, search across projects. If the records leave more than one plausible project for a continuation, show the candidates and confirm which to resume before making edits.


When resuming an identified project and the project-scoped search returns zero records, repeat the relevant search without `--project-root`. Examine older activities without `project_root` and verify their work location from the account or linked material. If the unfiltered search finds plausible candidates with a different saved project root, explicitly state that the scoped search found no matches and that those candidates belong to a different project root. List each candidate's date, linked title, saved project root, and the evidence connecting it to the requested work. Use concrete clues such as a matching subject, purpose, or referenced file. Label candidates without a saved value as `project_root` unrecorded. If no plausible candidate is found, say so. Confirm the intended candidate before resuming work in a different project root, even if only one candidate is listed.

For resumption and recent-work requests without a specified date or subject, take one current time and calculate cutoffs 48 and 96 hours before it. Use `list --from YYYY-MM-DD --to YYYY-MM-DD` with the cutoff and current dates in Asia/Tokyo. Search the 48-hour window first. Activities without an applicable occurrence time on the cutoff date remain candidates because their date alone cannot establish which side of the cutoff they fall on. Apply any explicit date, period, or subject in the request instead of the default.

If there is no relevant candidate, extend to 96 hours using the same reference time. Inspect only newly included dates where possible. If there is still no candidate, report the range searched and wait for a broader request. When there are multiple plausible candidates, start with their dates, linked titles, and next actions. Read task or todo records only when needed for those candidates.

For other undated history questions, start with the newest represented day. When a relevant entry is a recap, follow its references to establish what was actually done. Linked earlier evidence may clarify a candidate already found within the search window.

| User request | What to establish and report |
| --- | --- |
| “いままでの流れを把握して” | Summarize the relevant recent topics, attempts, decisions, and open work from activities. Check the current state of any related tasks used in the answer. |
| “最近やっていた作業は？” or “最近の作業を教えて” | List the relevant work items and report each status individually. Use activity history for observed progress and the current task or todo when applicable. Include recorded remaining work and next steps, and mark unknowns. Do not continue the work unless asked. |
| “前回どこまで進んだ？” | Show the last work actually performed, what remained at that point, and the next supported step, with links to the relevant records. Mark gaps in the evidence. |
| “実施中のものは？” | Check task front matter across all current and legacy task directories for `status: in_progress`, regardless of creation date or planning state. Include work whose continuation is recorded only in recent activities, with links. |
| “続きをやろう” or “再開したい” | Identify the supported stopping point and the next action. When the target is clear and the request calls for action, carry on from that point. When multiple plausible candidates would lead to different work, show each with its next action and ask which to continue. |

Use the daybook's matching [activity-history.mjs](../../../assets/daybook/scripts/activity-history.mjs) or run the bundled script by absolute path with `--repo-root`. Use these options as needed:

```sh
node scripts/activity-history.mjs list --date 2026-11-20
node scripts/activity-history.mjs list --date 2026-11-20 --project-root /absolute/ProjectName
node scripts/activity-history.mjs list --from 2026-11-19 --to 2026-11-20 --query 調査
node scripts/activity-history.mjs trace --path activities/2026/202611/20261120/activity-20261120aaa.md --depth 5
```

`list` returns JSON `records` with `date`, `title`, daybook-relative `path`, and `project_root` when stored as a nonempty string. When given dates, it limits discovery and validation to that scope. Dates include both range endpoints. Either endpoint can stand alone. The optional `--query` uses a case-sensitive literal match in the title or body, including URLs. The optional `--project-root` selects records whose saved project path resolves to that directory, whether it was saved as a relative or absolute path. It skips records of other projects, including invalid ones. Show lists with dates, titles, and links.

Use `trace` on the selected activity. It follows up to five previous links by default, or the requested depth. It returns the ancestor-first `records` and a `stop` with `at` and `reason`. Read the appropriate files in that order and reconstruct attempts, corrections, decisions, results and remaining steps. At `no_previous` or `depth_limit`, use the returned scope. If the CLI exits with a partial JSON result, report where the link failed, use the verified records, and search by subject or date for any essential missing context. Only the dedicated previous link establishes lineage. A filename suffix indicates allocation order. A legacy daily file can cover several unrelated topics.

For a recent-work or current-work question, list each relevant work item and report its status individually. Use activity history for observed progress and the canonical task or todo when it has current state. Include recorded remaining work and next steps when available, and mark unknowns. The question alone requests a status report. Continue the work only when the user asks to resume or continue. A history question also explains recorded attempts, decisions, and results, including uncertainty and the distinction between planned and executed actions. With an actual continuation request, use the current scope and check any relevant todo's disposition, task's current work state, or topic's specifications. Follow the work location's instructions and check its Git state before edits if it is Git-managed. Keep daybook references to work files and results on the daybook side. Record new progress for the actual date and use the activity that was continued as the previous record when a new file is needed. Keep waypoint files out of ordinary history and resumption searches and link traversal, even if no activity matches or an activity links to a waypoint. If the user explicitly asks to resume using a waypoint or to inspect a specific waypoint, follow the [legacy guide](ActivityHistory.md#resume-from-a-waypoint).

When the user supplies a saved handoff, honor any current explicit daybook root choice first. Otherwise, use the handoff’s absolute daybook root as a machine-local hint. Verify that the directory exists and that the referenced activity is under it before adopting it for the resumed work. If verification fails, resolve the daybook root using the normal rules.

Considering a connection does not require reporting or saving every passing association. Retain an uncertain candidate only when a concrete basis makes it useful to the current account; state that basis and keep the relationship explicitly unconfirmed. Otherwise leave the relationship open and record the actual conversation. A previously saved speculative link is not independent evidence confirming the connection on a later turn. Distinguish confirming a relationship, editing a task, and continuing an activity; each needs its applicable evidence and scope.

A bare URL or page-summary request still follows URL reading and past-activity comparison below. A page's subject alone does not request discovery of related task candidates. Scoped reads needed to understand work indicated by the conversation can include its task without a separate URL-lookup request; use [UrlTaskLookup.md](../operation-bpmn/UrlTaskLookup.md) for an explicit request to discover tasks related to the URL.

### Find and resume earlier work

Use [activity history and resumption](ActivityHistory.md#find-and-resume-earlier-work) to find an activity by date or subject, read its history, or continue its work.

### Legacy Waypoints

Use this guide to explain former waypoint operations. Access legacy waypoint files only when the user explicitly asks to resume using a waypoint or to inspect a specific waypoint. Keep existing entries as read-only handoff notes.

For an activity list, history question, current-work question, or request to resume daybook-managed work, follow [Find and resume earlier work](ActivityHistory.md#find-and-resume-earlier-work). After activation, “前回どこまで？” and “再開したい” are enough to start looking up work. For a resumption or recent-work request without a date or subject, search the last 48 hours first and extend to 96 hours only if no relevant candidate is found. Use a legacy waypoint only when the user explicitly asks to resume using a waypoint or to inspect a specific waypoint. Resolve the requested entry using the legacy guide. Ordinary history and resumption use activity records. Keep waypoint files out of those searches and link traversal, even if no activity matches or an activity links to a waypoint.

## 到達点と次の操作を判断する [miku:bpmn:task:Decide]

関連する activity を読み、回答に使う task や todo の現在の状態を確認します。一覧・履歴の依頼や候補なしの場合は report、再開の依頼で候補の選択や別 project の確認が必要なら choose、再開が依頼され対象と次の作業が明確なら resume を返します。

```miku
output_schema: {type: object, properties: {route: {enum: [report, choose, resume]}}, required: [route]}
```

## 依頼に沿った経路 [miku:bpmn:exclusiveGateway:Route]

判断結果に従って分岐します。

## 結果を伝える [miku:bpmn:task:Report]

依頼に応じて候補、到達点、残作業、次にできることを根拠へのリンク付きで伝えます。候補が見つからなければ検索範囲と結果を伝えます。

### Check status or clean up

Waypoint creation, parent and child management, state changes, and cleanup are retired. For a request to create a waypoint, offer the relevant activity and a short resumption scope. For a request to close one, explain the retirement and point to the activity describing the outcome if available. If asked to read the status of a named legacy entry, report any saved state as historical metadata. Use current work evidence to assess progress.

## 候補を示して選択を待つ [miku:bpmn:task:Choose]

候補と project root、次の作業を伝えます。利用者の選択が届いたときに通常の再開手順で続けられるよう候補を保持します。

## 選定した作業に引き渡す [miku:bpmn:task:Resume]

対象の project root と記録、確認した到達点と次の操作を通常の再開手順へ引き渡します。

### Resume from a Waypoint

Resolve a supplied path directly from the selected daybook root. If the user explicitly asks to resume using a waypoint without supplying a path, use any available subject or filename to narrow the lookup to relevant entries under `waypoints/`. If the intended entry is unclear, ask which waypoint to use. Read its scope, links, and first intended check. If the current request or the entry explicitly designates a child, use that child's scope and read only what is relevant. The initial check or scope in an old note may be useful even when it has no activity link. Use any linked task, plan, or materials and the current user direction to decide how to proceed. Follow [the activity resumption procedure](ActivityHistory.md#find-and-resume-earlier-work) for the actual work. If a new activity continues a specific earlier activity established by that read, use the activity as its previous record.

### Finish a resumed scope

Capture work and results in the current activity according to the recording mode. For a pause or a handoff, share the activity path and put the intended scope and first check in its body when helpful. Preserve the original waypoint path, contents, and state.

選択待ちと再開作業はこの run を終えてから扱います。

## 履歴確認完了 [miku:bpmn:endEvent:Done]

結果または再開のための文脈が揃いました。通常の activity 保存ルールを適用します。

<!-- miku:anchor Flow1 -->
`Start` から `Search` への経路です。

<!-- miku:anchor Flow2 -->
`Search` から `Decide` への経路です。

<!-- miku:anchor Flow3 -->
`Decide` から `Route` への経路です。

<!-- miku:anchor Flow4 -->
`Route` から `Report` への経路です。

<!-- miku:anchor Flow5 -->
`Route` から `Choose` への経路です。

<!-- miku:anchor Flow6 -->
`Route` から `Resume` への経路です。

<!-- miku:anchor Flow7 -->
`Report` から `Done` への経路です。

<!-- miku:anchor Flow8 -->
`Choose` から `Done` への経路です。

<!-- miku:anchor Flow9 -->
`Resume` から `Done` への経路です。

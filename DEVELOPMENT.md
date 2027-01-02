# 開発手順

スキルの正本は `skills/igapyon-miku-daybook/` です。初版は `igapyon-agent-skills`
の `606b1c2593435a6910a8b42fe62066c0d3af4663` から取り込みました。

## 検査

`npm test` で同梱CLIのテストと、Node.jsと同梱ファイルだけで動くことの検査を実行します。
開発用依存は、YAML runtime の再生成と互換性検査で使います。

```sh
npm ci
npm run check:daybook-yaml-runtime
npm run test:daybook-yaml-compatibility
```

固定したYAML実装を更新したときは、`npm run build:daybook-yaml-runtime` で
runtimeとライセンスを再生成し、差分を確認します。

## 版数と配布

`package.json` の版をSemVerで管理し、`package-lock.json` と揃えます。
版数の変更には `npm version <version> --no-git-tag-version` を使えます。
リリースタグは `v<version>` です。

GitHubでReleaseを公開すると、`Build and Upload Daybook ZIP` がタグのソースから
ZIPを作り、展開してCLIを検査してからReleaseに添付します。公開済みReleaseに
ZIPを追加する場合は、既定ブランチ `devel` の Actions でこのWorkflowを選び、
`Run workflow` の `tag_name` に既存タグ（例 `v0.1.0`）を入力します。

`npm run build:bundle:zip` は、システムの `zip` を使って
`bundle/igapyon-miku-daybook-skills-<version>.zip` を生成します。
検査するときは別のディレクトリへ展開し、
`node scripts/check-daybook-runtime.mjs <展開先>/skills/igapyon-miku-daybook/assets/daybook`
を実行します。親リポジトリは、このリポジトリの `devel` にあるコミットを
SHAで固定して、同じスキルディレクトリを取得します。

## BPMN ランタイムの更新

同梱版の更新は [RuntimeUpdate](development/bpmn/RuntimeUpdate.md) を実行します。project root で、現在同梱している CLI を一時ディレクトリへコピーし、更新の完了までそのコピーでプロセスを進めます。更新によって実行中の CLI が切り替わるのを防ぎます。

```sh
runtime_update_dir=$(mktemp -d)
cp skills/igapyon-miku-daybook/scripts/miku-bpmn.mjs "$runtime_update_dir/"
node "$runtime_update_dir/miku-bpmn.mjs" split-run start development/bpmn/RuntimeUpdate.bpmn --run-dir "$runtime_update_dir/runs" --work-dir "$PWD"
```

各工程を実施し、同じ CLI と run directory で `split-run respond` を実行します。CLI が起動できない場合は、原因を確認してから以下の手順を使用できます。途中で作業を止めた場合は、現在のファイルと run の状態を照合してから再開します。

1. [miku-bpmn の公式 Release](https://github.com/igapyon/miku-bpmn/releases) から、採用する版の `miku-bpmn-<version>.zip` を取得します。現在の取得元は [v0.8.8 の配布 ZIP](https://github.com/igapyon/miku-bpmn/releases/download/v0.8.8/miku-bpmn-0.8.8.zip) です。
2. ZIP 直下の `miku-bpmn.mjs` を `skills/igapyon-miku-daybook/scripts/` に配置し、`node <CLIのパス> --version` の出力と CLI ファイルの SHA-256 を `package.json` の `bpmnRuntime` に記録します。
3. README と SKILL.md の同梱版を更新します。`node scripts/check-runtime.mjs` で版と SHA-256 を照合します。配布 ZIP のビルドでは、この照合に続いて BPMN 定義も検査します。

daybook の実行手順は、その版に同梱する CLI と BPMN 定義を対象にします。旧 CLI の探索経路や、旧版で開始した BPMN 実行の再開互換性は原則として保証しません。更新前に進行中の実行を完了させてください。

## BPMN 工程の変更と検査

業務手順は skills/igapyon-miku-daybook/references/bpmn/ で管理します。XML の task ID と同名の Markdown 内のアンカーを合わせます。判断結果の列挙値を出力契約に宣言し、対応する条件式を XML に置きます。既存の入出力や途中の保存条件を変えるときは呼び出し元と再開経路も確認します。records.md に共通の記録仕様があります。

別ディレクトリの子工程を読み込むため、定義のルートを references/bpmn に揃えます。プロセスを追加した場合は DaybookRequest の操作判定と import、SKILL.md の入口にも反映します。図の更新には同梱 CLI の mermaid を使います。

```sh
node scripts/check-runtime.mjs
node skills/igapyon-miku-daybook/scripts/miku-bpmn.mjs split-check skills/igapyon-miku-daybook/references/bpmn
npm test
npm run build:bundle:zip
```

空の作業領域へ ZIP を展開し、DAYBOOK_TEST_SKILL に展開したスキルの絶対パスを指定して `node --test scripts/daybook-bpmn.test.mjs` を実行できます。経路テストはエージェントの応答を模擬し、呼び出し、入力、終了結果と履歴を照合します。実際のファイル操作は CLI のテストで検査します。

### 会話から確認するケース

- 「daybook を使って」で Ready まで進み、設定だけを読みます。「前回どこまで？」では project の候補と確認範囲を表示します。複数候補なら選択を待ちます。
- 「ここから記録しないで」の後に作業し、記録を再開します。区間内の内容が次の保存からも除かれることを確認します。「ここまでを記録」で同じ記録を再指定し、保存済みのパスを確認します。
- 「todo の一部を task にして」で保存直後に中断し、再開後に引き継ぎ先が一つで残作業が open になることを確認します。
- Issue の模擬応答でローカル適用後の中断、コメント拒否、送信結果不明、コメント反映済み、一括適用でコメント後に close が止まった場合、後から依頼した close の拒否を再現します。保留中の応答 ID と証跡で再開し、二重適用と未承認の送信がないことを確認します。

### 移行対応表

旧資料の節名と移行先の工程 ID を示します。同じ節を複数工程が使う場合は最初の参照先を示します。

| 旧資料と節 | 工程 |
| --- | --- |
| operations / Task and activity responsibilities | DaybookRequest.Classify |
| operations / Choose how to consolidate activities | TaskRegistration.Match |
| operations / Task completion and scope | TaskUpdate.Inspect |
| operations / Task updates during requested work | TaskUpdate.Update |
| operations / Resolve the project root and daybook root | DaybookStartup.ResolveRoots |
| operations / Choose the attachments and topics directories | DaybookRequest.Classify |
| operations / Reuse completed setup checks | DaybookRequest.Classify |
| operations / Add a task | TaskRegistration.Prepare |
| operations / Update a task | TaskUpdate.Update |
| operations / Store an attachment | RetainMaterial.Retain |
| operations / Register a weekly recurring task | WeeklyMaintenance.Scope |
| operations / Explicitly roll over weekly recurring tasks | WeeklyMaintenance.Apply |
| operations / Add or update a schedule | ScheduleMaintenance.Save |
| operations / Add an activity | ActivityCapture.Assess |
| operations / Task list | RecordList.Collect |
| operations / Find tasks related to a URL | UrlTaskLookup.Read |
| operations / Git operations on the work repository | DaybookRequest.Classify |
| operations / Explicitly import GitHub Issues | IssueIntake.Capture |
| operations / Generate a day-plan | GenerateDayPlan.Generate |
| operations / Finish the operation | DaybookRequest.Finish |
| activity-capture / Active use and recording scope | ActivityCapture.Assess |
| activity-capture / Daybook settings | DaybookStartup.ReadSettings |
| activity-capture / Activity clock times | ActivityCapture.Assess |
| activity-capture / Choose the recording mode | ActivityCapture.Assess |
| activity-capture / Interpret a new topic in context | DaybookRequest.Classify |
| activity-capture / Find and resume earlier work | ActivityHistory.Search |
| activity-capture / Capture checkpoints and episode boundaries | ActivityCapture.Assess |
| activity-capture / Record only unsaved material | ActivityCapture.Assess |
| activity-capture / Edit activities over time | ActivityCapture.Assess |
| activity-capture / Receive and read a URL | UrlReview.Read |
| activity-capture / Find related past activities | UrlReview.Compare |
| activity-capture / Save and report the record | ActivitySave.Report |
| issue-import / Boundaries | IssueIntake.Capture |
| issue-import / 1. Check the local CLI and prepare the intake files | IssueIntake.Capture |
| issue-import / 2. Check Issue-intake capability | IssueIntake.Capture |
| issue-import / 3. Read only the requested Issues with miku-scm | IssueIntake.Capture |
| issue-import / 4. Interpret Issues and write the manifest | IssueIntake.Capture |
| issue-import / 5. Prepare and review the local plan | IssueIntake.Plan |
| issue-import / 6. Refresh evidence and apply locally | IssueIntake.Local |
| issue-import / 7. Post and verify the receipt with miku-scm | IssueIntake.Receipt |
| issue-import / 8. Close intake only after verified comment | IssueIntake.Close |
| issue-import / 9. Status and errors | IssueIntake.Report |
| topics / Responsibilities and scope | TopicMaintenance.Resolve |
| topics / Location and discovery | TopicMaintenance.Resolve |
| topics / Content and dates | TopicMaintenance.Save |
| topics / Create or update | TopicMaintenance.Save |
| todos / Responsibilities and capture | TodoDisposition.Inspect |
| todos / Location, identity, and content | TodoDisposition.Inspect |
| todos / Create, update, and execute | TodoDisposition.Update |
| todos / Transfer to a task | TodoDisposition.Destination |
| todos / Lists and related records | TodoDisposition.Report |
| notification / Current design | NotificationMaintenance.Inspect |
| notification / Bundled runnable files | NotificationMaintenance.Inspect |
| notification / Configuration | NotificationMaintenance.Apply |
| notification / Troubleshooting order | NotificationMaintenance.Apply |
| notification / Boundaries | NotificationMaintenance.Report |
| attachments / Choose where information belongs | RetainMaterial.Decide |
| attachments / Decide what to retain | RetainMaterial.Decide |
| attachments / Store text attachments | RetainMaterial.Retain |
| attachments / Durable references and undecided storage | RetainMaterial.Retain |
| attachments / Temporary source and conversion files | RetainMaterial.Retain |
| attachments / Extremely rare binary exception | RetainMaterial.Retain |
| attachments / Existing attachments | RetainMaterial.Retain |
| url-task-lookup / Read the source and find candidates | UrlTaskLookup.Read |
| url-task-lookup / Report the relationship | UrlTaskLookup.Match |
| url-task-lookup / Apply a requested record update | UrlTaskLookup.Report |
| waypoints / Find and resume earlier work | ActivityHistory.Search |
| waypoints / Resume from a Waypoint | ActivityHistory.Resume |
| waypoints / Finish a resumed scope | ActivityHistory.Resume |
| waypoints / Check status or clean up | ActivityHistory.Report |
| day-plan-workflow | GenerateDayPlan.Prepare |
| task-workflow | TaskRegistration.Prepare |
| schedule-workflow | ScheduleMaintenance.ResolveEvent |
| todo-workflow | TodoRegistration.Resolve |
| url-workflow | UrlReview.Read |
| topic-workflow | TopicMaintenance.Resolve |
| attachment-workflow | RetainMaterial.Decide |
| notification-workflow | NotificationMaintenance.Inspect |
| activity-workflow | ActivityCapture.Assess |
| activity-workflow / CLI | ActivitySave.Create, Update, Report |
| task-date-migration / task-planning-migration | TaskUpdate.Inspect |
| records | records.md |
| SKILL の依頼判定と編集後検証 | DaybookRequest.Classify, Finish |
| SKILL の起動と設定 | DaybookStartup.ResolveRoots, ReadSettings |
| SKILL の記録条件 | ActivityCapture.Assess |

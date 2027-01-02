# miku-daybook-skills

**昨日の調査の続きを、新しい会話で「前回どこまで？」から始められます。**

daybook は、人と AI が一緒につける Markdown の仕事帳です。
`igapyon-miku-daybook` は、作業中に試したこと、分かったこと、判断の理由を記録し、次の会話で続きをたどるための Agent Skill です。
記録は手元に残るので、自分で読み返したり、同じファイルを読める別の AI エージェントに引き継いだりできます。

## 金曜日に中断した調査を、月曜日に再開する

金曜日、注文一覧の並び順が変わる原因を調べます。

> daybook を使って、注文一覧の並び順が変わる原因を一緒に調べて。

同じ入力で一覧を生成すると、金額が同じ注文だけ順序が入れ替わりました。原因が分からないまま、作業を切り上げます。

> 今日はここまで。次は並べ替える直前のデータを見よう。

AI は作業の区切りで、たとえば次のように `activity` を残します。

> **注文一覧の並び順を調査**
>
> 同じ入力で一覧を2回生成しました。同額の注文 A と B は、1回目は A → B、2回目は B → A でした。並べ替えに渡す時点ですでに順序が違うかは未確認です。次は並べ替え直前の注文 ID の並びを比較します。

月曜日、新しい会話で聞きます。

> daybook で、前回どこまで進んだか教えて。

日付や対象の指定がなければ、まず直近48時間を探し、候補がなければ96時間まで広げます。時刻が記録されていない境界日の `activity` も候補に含めます。96時間でも候補がなければ、確認した範囲を伝えます。日付・期間・対象の指定がある場合は、その指定を優先します。

この例では検索範囲を96時間まで広げて、金曜日の記録にたどり着きます。AI は確かめたこと、未確認の点、次に試すことを記録へのリンクとともに示します。候補が複数あれば、到達点と次の一手を見て選べます。

> じゃあ、注文一覧の続きをやろう。

月曜日の調査は新しい `activity` に記録し、金曜日の記録につなげます。この一連の調査は `activity` だけで進められます。

## 一つの調査から、次の仕事と仕様が生まれる

| こんなとき | 依頼例 | 残る記録 |
| --- | --- | --- |
| 確認を一つ後日に回す | 古い形式の注文ファイルでも再現するか、あとで確認する todo にして | `todo` に確認事項と発端の記録 |
| 修正の完了まで追う | 並び順の修正を task にして。同じ入力で順序が変わらないことをテストで確認したら完了 | `task` に目的、完了条件、進捗、残りの作業 |
| 決めた仕様を共有する | 同額なら注文 ID の昇順にすると決めた。注文一覧の topic にまとめて | `topic` に現在の仕様と根拠 |

```mermaid
flowchart TD
    A["activity　試したこと・観察・判断理由"] -->|"別の日に続きを調べる"| B["次の activity"]
    A -->|"あとで一つ確認する"| C["todo"]
    A -->|"完了まで追う"| D["task"]
    C -->|"継続して管理する"| D
    A -->|"知見や仕様をまとめる"| E["topic"]
    D -->|"仕様を参照する"| E
```

「同額の注文はどう並べる？」には `topic` が役立ちます。「なぜ入力順を採用しなかった？」と聞かれたら、当時の `activity` を開いて、試した案と判断の理由を確認できます。

## 今日の仕事を決める

> daybook で今日の day-plan を作って。未完了の todo も見て、どれから始めるとよさそうか教えて。

`day-plan` は `task` と日付のある予定（`schedule`）から作る一覧です。今日の作業、今日から7日間の予定、日程が仮の仕事、`backlog` を見渡せます。AI は未完了の `todo` も別に確認し、最初の一歩を提案できます。同じ日の `day-plan` を再生成すると上書きされるので、予定の変更や残したいメモは元の記録へ反映します。

## どこまで記録するかを選ぶ

daybook の利用を始めると、会話の途中で話題が変わっても記録を続けます。標準では、発見、決定、中断などの区切りで保存します。結論が出なかった調査も記録できます。

| AI に伝える言葉 | 記録のしかた |
| --- | --- |
| ここまでだけ記録して | 今回分を保存し、記録頻度はそのままにします。 |
| この調査中はコマンドも記録して。再現できるようにして | 試行やコマンドのまとまりごとに詳しく残します。 |
| 区切りのいいところだけ記録して | 標準の頻度に戻します。 |
| ここからは記録しないで | 指定した範囲の記録を止めます。再開後も、その間の内容は明示的な依頼があるまで補いません。 |

スキルの使い方を尋ねただけでは記録は始まりません。記録はエージェントとの会話中に行います。

## 導入する

Agent Skills を読み込み、ローカルファイルの読み書きとコマンド実行ができる AI エージェントと、Node.js 22 以上を用意します。

1. [配布 ZIP](https://github.com/igapyon/miku-daybook-skills/releases) を展開し、`skills/igapyon-miku-daybook/` をディレクトリごとスキル配置先にコピーします。Codex の配置先の例は `~/.codex/skills/` です。BPMN 定義と実行 CLI は ZIP に同梱され、`npm install` は不要です。
2. 作業先が `orders` なら、その隣に `orders-daybook` を作ります。`orders` をエージェントで開き、「igapyon-miku-daybook を使って。作業先と記録先を教えて」と頼みます。
3. `project root` が `orders`、`daybook root` が `orders-daybook` だと確認できたら、「daybook の導入確認を始めました。ここまでを activity に保存して、保存先を教えて」と頼みます。
4. 新しい会話で「daybook で、導入確認は前回どこまで進んだ？」と聞き、その記録へのリンクが返ることを確認します。

miku-scm で Git 操作を行う場合や GitHub Issue を取り込む場合は、`igapyon-miku-scm` スキルも導入してください。

## 専門用語

daybook 固有の用語は利用者向けの表示でも英語の小文字で統一します。`daybook`、`task`、`schedule`、`activity`、`todo`、`topic`、`day-plan`、`attachment`、`backlog`、`task-id`、`todo-id`、`daybook root`、`project root`、`launch root` を使います。

## project root と daybook root

スキル起動時に、利用者の指定と `launch root` の名前から `project root` と `daybook root` を特定します。特定できない root は、具体的な操作で必要になったときに確認します。

- `launch root` は、起動した場所を含む Git リポジトリのルートです。Git 管理外では、開いている作業ルートを使います。
- `project root` は、調査や修正などの作業を行うルートです。
- `daybook root` は、`activity` や `task` などの主な記録を保存するルートです。

| `launch root` | 同じ親ディレクトリにあるもの | `project root` | `daybook root` |
| --- | --- | --- | --- |
| `daybook` | — | 起動した `daybook` | 起動した `daybook` |
| `ProjectName-daybook` | `ProjectName` | `ProjectName` | `ProjectName-daybook` |
| `ProjectName` | `ProjectName-daybook` | `ProjectName` | `ProjectName-daybook` |
| `ProjectName` | `daybook` があり、`ProjectName-daybook` がない | `ProjectName` | `daybook` |

利用者が `project root` や `daybook root` を指定した場合は、その指定を優先します。今回の作業で確認済みの `daybook root` があれば、引き続き使います。
`daybook root` を特定できない場合は、書き込む前に確認します。

`attachments/` と `topics/` は、それぞれ上から順に判定し、最初に該当した場所を使います。

1. 利用者の指定があれば、その指定を優先します。
2. 指定がなければ、`project root` の直下にすでにある同名ディレクトリを使います。
3. 利用者の指定がなく、`project root` の直下に同名ディレクトリもなければ、`daybook root` 側を使います。

たとえば `project root` に `topics/` だけがある場合、topic はそこで読み書きし、添付資料には `daybook root/attachments/` を使います。リンクやパスで指定された既存ファイルは、保存済みの場所で扱います。

`project root` と `daybook root` が別ディレクトリの場合は、参照を `daybook root` 側に置きます。たとえば `project root` の topic を activity と結び付ける場合は、activity から topic を参照します。`project root` 側の Markdown やその他のファイルには、daybook のリンク、パス、再開先などの参照を加えません。

複数のプロジェクトで `daybook root` を共有するときも、activity に作業先の `project root` を記録します。プロジェクトから「前回どこまで？」と聞けば、その作業先の記録をたどります。

Git 管理外の `daybook root` では、task ID を作成前に `task-ids/` に予約します。task 本体を削除したあとも予約を残します。

## daybook を開いたまま、別のリポジトリで作業する

調査や修正は対象のリポジトリで進め、その経緯は daybook に残せます。
たとえば別のリポジトリで並び順を修正したあとに `miku-scm git add commit` を頼むと、AIは作業の文脈から修正先を選び、対象のパスとブランチを示してからコミットします。
`miku-scm draft recommit` を続けて頼むと、同じ作業先の差分から PR 文面を作り、その文面でローカルのコミットをまとめ直します。
次の会話でも、daybook の記録から作業先と調査の続きをたどれます。

## Daybook の設定

activity の設定は `project root` の `README.md` に書き、activity は `daybook root` に保存します。`project root` が初めて確定したときや変わったときに、その README の設定を読み込みます。README や設定項目がなければ、該当する値は `false` です。

```markdown
## Daybook settings

- `activity_record_clock_times`: false
- `detailed_activity_mode`: false
```

`activity_record_clock_times` を `true` にすると、根拠のある開始・終了・発生時刻を activity に記録できます。`detailed_activity_mode` を `true` にすると、そのプロジェクトで詳細モードを初期値として使います。会話中の明示指示は、その対象範囲で設定より優先します。

## ファイル操作と外部サービス

- Markdown が記録の正本です。`activity` は同梱 CLI で作成・更新します。読み取り後の変更と競合した場合は、最新版を読み直して編集内容を見直します。
- 一時ファイルは原則として作業先の `workplace/YYYYMMDD/` に置きます。Git の除外設定を確認できない場合は、リポジトリ外の一時ディレクトリを使います。
- 通常の記録操作では自動で commit や push を行いません。GitHub Issue の取り込みや通知の設定は、明示的に依頼された場合に行います。

## BPMN の実行環境と工程

初回の DaybookStartup が root と設定を読み、具体的な依頼を DaybookRequest に渡します。
以後の依頼は DaybookRequest から開始します。対象の操作を呼び出し、結果を検証して ActivityCapture で記録の要否を判定します。
途中の保存にも ActivityCapture を使います。保存が必要な場合は ActivitySave に新規作成または更新を渡します。

- [依頼の処理](skills/igapyon-miku-daybook/references/bpmn/startup-bpmn/DaybookRequest.bpmn)
- [activity の記録判断](skills/igapyon-miku-daybook/references/bpmn/activity-bpmn/ActivityCapture.bpmn)

スキル内に miku-bpmn 0.8.6（`scripts/miku-bpmn.mjs`）と BPMN 定義（`references/bpmn/`）を同梱します。Node.js 22 以上で動作し、実行時に miku-bpmn-skills のインストールや隣接 checkout は不要です。既存のインストールは、CLI と定義を同梱した配布版に更新してください。
公開仕様は [miku-bpmn](https://github.com/igapyon/miku-bpmn) の docs/runtime.md を参照してください。同梱 CLI は [miku-bpmn の公式 Release](https://github.com/igapyon/miku-bpmn/releases) に添付された ZIP から取得します。更新手順は [DEVELOPMENT.md](DEVELOPMENT.md#bpmn-ランタイムの更新) を参照してください。

activity の履歴確認や再開先の特定には
`references/bpmn/history-bpmn/ActivityHistory.bpmn` を使います。

起動の定義や CLI を利用できない場合は、理由を伝えて対の Markdown の指示を使います。
activity の保存に必要な定義や CLI を利用できない場合は保存を保留します。
詳しくは [起動手順](skills/igapyon-miku-daybook/SKILL.md#startup-and-request-routing) と
[activity の記録判断](skills/igapyon-miku-daybook/references/bpmn/activity-bpmn/ActivityCapture.md) を参照してください。

使い方と各操作の前提は [SKILL.md](skills/igapyon-miku-daybook/SKILL.md) を参照してください。
作業記録は利用する daybook のディレクトリに保存します。

### その他の BPMN 工程

BPMN が工程の順序と分岐を管理し、AI が各工程で同名の Markdown にある工程別の指示で判断し、必要な CLI を実行します。

- [起動](skills/igapyon-miku-daybook/references/bpmn/startup-bpmn/DaybookStartup.bpmn)
- [activity 保存](skills/igapyon-miku-daybook/references/bpmn/activity-bpmn/ActivitySave.bpmn)
- [activity の履歴確認と再開](skills/igapyon-miku-daybook/references/bpmn/history-bpmn/ActivityHistory.bpmn)
- [day-plan 生成](skills/igapyon-miku-daybook/references/bpmn/day-plan-bpmn/GenerateDayPlan.bpmn)
- [task 登録](skills/igapyon-miku-daybook/references/bpmn/task-bpmn/TaskRegistration.bpmn)
- [schedule の登録・変更・中止](skills/igapyon-miku-daybook/references/bpmn/schedule-bpmn/ScheduleMaintenance.bpmn)
- [todo の完了・中止・引き継ぎ](skills/igapyon-miku-daybook/references/bpmn/todo-bpmn/TodoDisposition.bpmn)

- [既存 task の更新](skills/igapyon-miku-daybook/references/bpmn/operation-bpmn/TaskUpdate.bpmn)
- [todo の登録](skills/igapyon-miku-daybook/references/bpmn/operation-bpmn/TodoRegistration.bpmn)
- [topic の保存と更新](skills/igapyon-miku-daybook/references/bpmn/operation-bpmn/TopicMaintenance.bpmn)
- [補助資料の保持](skills/igapyon-miku-daybook/references/bpmn/operation-bpmn/RetainMaterial.bpmn)
- [URL の確認](skills/igapyon-miku-daybook/references/bpmn/operation-bpmn/UrlReview.bpmn)
- [URL に関連する task の検索](skills/igapyon-miku-daybook/references/bpmn/operation-bpmn/UrlTaskLookup.bpmn)
- [週次 task の保守](skills/igapyon-miku-daybook/references/bpmn/operation-bpmn/WeeklyMaintenance.bpmn)
- [通知ワークフローの保守](skills/igapyon-miku-daybook/references/bpmn/operation-bpmn/NotificationMaintenance.bpmn)
- [GitHub Issue の取り込み](skills/igapyon-miku-daybook/references/bpmn/operation-bpmn/IssueIntake.bpmn)
- [task と todo の一覧](skills/igapyon-miku-daybook/references/bpmn/operation-bpmn/RecordList.bpmn)

GitHub Issue 取り込みのコメント投稿と close は、それぞれ既存の miku-scm の承認手順に従います。

## 開発

検査、YAML runtime の再生成、配布ZIPの作成は、上流の [開発手順](https://github.com/igapyon/miku-daybook-skills/blob/devel/DEVELOPMENT.md) を参照してください。

ライセンスは [Apache-2.0](LICENSE) です。同梱 YAML runtime には
[ISC ライセンス](skills/igapyon-miku-daybook/assets/daybook/scripts/vendor/yaml.LICENSE) が適用されます。

## このリポジトリに daybook の記録を作らない

このリポジトリは `igapyon-miku-daybook` スキルのソースと配布物を管理する場所であり、daybook の記録先ではありません。
`activity`、`task`、`todo`、`topic` などの日々の記録は、別の daybook データリポジトリに保存してください。
ソースと記録を混在させると管理対象が分かりにくくなるため、このリポジトリには daybook の記録を作らないでください。

# miku-daybook-skills

daybook は、**人とAIが、日をまたぎ、作業場所をまたいで使える仕事帳**です。
`igapyon-miku-daybook` は、その仕事帳を Markdown でつけるための Agent Skill です。
何かを発見したとき、方針を決めたとき、作業を中断するときに、AIが試したことや判断の理由を記録します。

## 昨日の気づきから、今日の仕事を始める

たとえば「同じデータを読み込んだのに、一覧の並び順が変わった」と気づいたら、そのときの入力と結果を `activity` に残せます。
中断するときは、「現象は再現できました。原因はまだ分かっていません。次は並べ替え前の入力を比較します」と、ここまでの結果と次の一手を記録します。
翌日、別の会話で「昨日の並び順の件、もう少し調べよう」と頼めば、その記録を手がかりに調査を再開できます。
日付や件名を思い出せないときは「前回どこまで？」と聞けます。AIは記録のある最新日から必要な範囲をたどり、作業の到達点と次の一手を根拠となる記録とともに示します。

その場で片づく仕事は `activity` 一件で完結します。あとで確かめることは `todo` に、修正の完了まで追いたい仕事は `task` にできます。
調査をもとに一覧の並び順を仕様として決めたら、その仕様は `topic` にまとめます。
現在の仕様は `topic` で確認できます。どの案を試し、なぜその順番を選んだかは、元の `activity` に残ります。

「今日は何から始めよう」とAIに相談することもできます。`task` と日付のある予定（`schedule`）から作る `day-plan` には、今日の作業や予定、日程が仮の作業候補、backlog が表示されます。
AIはそれらと未完了の `todo` を見て、最初の一歩を提案します。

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

## 導入

[GitHub Releases](https://github.com/igapyon/miku-daybook-skills/releases) で配布ZIPを取得して展開し、
`skills/igapyon-miku-daybook/` ディレクトリ全体を
`~/.codex/skills/` など、利用するエージェントのスキル配置先にコピーします。
ソースから使う場合も同じディレクトリをコピーします。CLIは Node.js と
同梱ファイルで動作します。miku-scm で Git 操作を行う場合や GitHub Issue を取り込む場合は、`igapyon-miku-scm` スキルも導入してください。

### daybook の BPMN 実行環境

通常の起動では `DaybookStartup.bpmn` を実行し、root と設定を確認してから、
準備完了を伝えるか、依頼された操作へ引き渡します。activity の保存が必要な場合は
`ActivitySave.bpmn` を実行します。

配布 ZIP の skill 内に miku-bpmn 0.8.2（scripts/miku-bpmn.mjs）と experiments/ の定義を同梱します。Node.js 22 以上で動作し、実行時に miku-bpmn-skills のインストールや隣接 checkout は不要です。既存のインストールは、CLI と定義を同梱した配布版に更新してください。ソース利用時の定義はこのリポジトリの experiments/ にあります。
公開仕様は [miku-bpmn](https://github.com/igapyon/miku-bpmn) の docs/runtime.md を参照してください。同梱 CLI は [miku-bpmn の公式 Release](https://github.com/igapyon/miku-bpmn/releases) に添付された ZIP から取得します。更新手順は [DEVELOPMENT.md](DEVELOPMENT.md#bpmn-ランタイムの更新) を参照してください。

activity の履歴確認や再開先の特定には
`experiments/history-bpmn/ActivityHistory.bpmn` を使います。

起動の定義や CLI を利用できない場合は、理由を伝えて既存の手順で起動します。
activity の保存に必要な定義や CLI を利用できない場合は保存を保留します。
詳しくは [起動手順](skills/igapyon-miku-daybook/SKILL.md#startup-and-request-routing) と
[activity の保存手順](skills/igapyon-miku-daybook/references/activity-workflow.md#save-through-bpmn) を参照してください。

使い方と各操作の前提は [SKILL.md](skills/igapyon-miku-daybook/SKILL.md) を参照してください。
作業記録は利用する daybook のディレクトリに保存します。

### その他の BPMN 工程

既存の操作手順に沿って、次の工程も実行します。

- [既存 task の更新](experiments/operation-bpmn/TaskUpdate.bpmn)
- [todo の登録](experiments/operation-bpmn/TodoRegistration.bpmn)
- [topic の保存と更新](experiments/operation-bpmn/TopicMaintenance.bpmn)
- [補助資料の保持](experiments/operation-bpmn/RetainMaterial.bpmn)
- [URL の確認](experiments/operation-bpmn/UrlReview.bpmn)
- [URL に関連する task の検索](experiments/operation-bpmn/UrlTaskLookup.bpmn)
- [週次 task の保守](experiments/operation-bpmn/WeeklyMaintenance.bpmn)
- [通知ワークフローの保守](experiments/operation-bpmn/NotificationMaintenance.bpmn)
- [GitHub Issue の取り込み](experiments/operation-bpmn/IssueIntake.bpmn)
- [task と todo の一覧](experiments/operation-bpmn/RecordList.bpmn)

GitHub Issue 取り込みのコメント投稿と close は、それぞれ既存の miku-scm の承認手順に従います。

## 開発

検査、YAML runtime の再生成、配布ZIPの作成は、上流の [開発手順](https://github.com/igapyon/miku-daybook-skills/blob/devel/DEVELOPMENT.md) を参照してください。

ライセンスは [Apache-2.0](LICENSE) です。同梱 YAML runtime には
[ISC ライセンス](skills/igapyon-miku-daybook/assets/daybook/scripts/vendor/yaml.LICENSE) が適用されます。

## このリポジトリに daybook の記録を作らない

このリポジトリは `igapyon-miku-daybook` スキルのソースと配布物を管理する場所であり、daybook の記録先ではありません。
`activity`、`task`、`todo`、`topic` などの日々の記録は、別の daybook データリポジトリに保存してください。
ソースと記録を混在させると管理対象が分かりにくくなるため、このリポジトリには daybook の記録を作らないでください。

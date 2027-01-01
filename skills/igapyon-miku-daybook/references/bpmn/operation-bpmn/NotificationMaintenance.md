<!-- miku-bpmn: split-v1 -->

# 通知ワークフローの保守 [miku:bpmn:process:NotificationMaintenance]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

明示された通知の設定・更新・調査の依頼と、解決済みの対象を受け取ります。

## 依頼範囲と既存構成の確認 [miku:bpmn:task:Inspect]

notification-workflow.md と notification.md に従い、依頼された操作と既存設定を確認します。

## 指定された設定や診断の実行 [miku:bpmn:task:Apply]

必要な同梱ファイルを既存規則で扱い、指定範囲を実施します。テスト、投稿、運用設定の変更は依頼と既存手順で許された範囲に限ります。

## 確認結果の報告 [miku:bpmn:task:Report]

保存した構成または診断と、確認できた動作を報告します。

## 操作の確認完了 [miku:bpmn:endEvent:Done]

既存の activity 記録ルールを適用します。

<!-- miku:anchor Flow1 -->
`Start` から `Inspect` への経路です。

<!-- miku:anchor Flow2 -->
`Inspect` から `Apply` への経路です。

<!-- miku:anchor Flow3 -->
`Apply` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

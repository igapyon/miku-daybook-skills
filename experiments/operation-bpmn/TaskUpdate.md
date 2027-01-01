<!-- miku-bpmn: split-v1 -->

# 既存 task の更新 [miku:bpmn:process:TaskUpdate]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

既存 task の編集や状態変更の依頼と、解決済みの対象を受け取ります。

## 対象と現在の状態の確認 [miku:bpmn:task:Inspect]

task-workflow.md と operations.md の Update a task に従い、保存先と変更範囲を特定します。日付、状態、過去の履歴や関連リンクを確認します。

## 変更と履歴の保存 [miku:bpmn:task:Update]

対象を再読し、許可された範囲を保存します。週次繰り越しは別の依頼として扱います。

## 変更結果の確認 [miku:bpmn:task:Report]

状態や日付、task-id、リンクの整合を確認して報告します。

## 操作の確認完了 [miku:bpmn:endEvent:Done]

既存の activity 記録ルールを適用します。

<!-- miku:anchor Flow1 -->
`Start` から `Inspect` への経路です。

<!-- miku:anchor Flow2 -->
`Inspect` から `Update` への経路です。

<!-- miku:anchor Flow3 -->
`Update` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

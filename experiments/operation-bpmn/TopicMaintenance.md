<!-- miku-bpmn: split-v1 -->

# topic の保存と更新 [miku:bpmn:process:TopicMaintenance]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

明示された topic の保存・更新・統合の依頼と、解決済みの対象を受け取ります。

## テーマと保存先の決定 [miku:bpmn:task:Resolve]

topic-workflow.md と topics.md に従い、既存 topic、保存先、参照した出典を確認します。

## topic の保存 [miku:bpmn:task:Save]

依頼された内容を既存の作成日と更新日の規則に従って保存します。既存記録の内容と関係を保持します。

## 内容と参照の確認 [miku:bpmn:task:Report]

日付、保存先、出典リンクを確認して報告します。

## 操作の確認完了 [miku:bpmn:endEvent:Done]

既存の activity 記録ルールを適用します。

<!-- miku:anchor Flow1 -->
`Start` から `Resolve` への経路です。

<!-- miku:anchor Flow2 -->
`Resolve` から `Save` への経路です。

<!-- miku:anchor Flow3 -->
`Save` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

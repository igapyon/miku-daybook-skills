<!-- miku-bpmn: split-v1 -->

# 補助資料の保持 [miku:bpmn:process:RetainMaterial]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

補助資料の保持や attachment の配置の依頼と、解決済みの対象を受け取ります。

## 保持の必要性と置き場所の判断 [miku:bpmn:task:Decide]

attachment-workflow.md と attachments.md に従い、activity で十分か、別資料の保持が必要かを判断します。

## 必要な資料の保存と参照 [miku:bpmn:task:Retain]

保持する場合は指定先または規則に従う保存先を使い、記録から参照できるようにします。保持不要なら何も保存しません。

## 保存先とリンクの確認 [miku:bpmn:task:Report]

必要な資料と参照が確認できた範囲を報告します。

## 操作の確認完了 [miku:bpmn:endEvent:Done]

既存の activity 記録ルールを適用します。

<!-- miku:anchor Flow1 -->
`Start` から `Decide` への経路です。

<!-- miku:anchor Flow2 -->
`Decide` から `Retain` への経路です。

<!-- miku:anchor Flow3 -->
`Retain` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

<!-- miku-bpmn: split-v1 -->

# todo の登録 [miku:bpmn:process:TodoRegistration]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

独立して後日に行う todo の登録の依頼と、解決済みの対象を受け取ります。

## 対象と出典の照合 [miku:bpmn:task:Resolve]

todos.md に従い、保留する一つのアクションと発生元を確認し、既存 todo を探します。

## 保存先と内容の確認・保存 [miku:bpmn:task:Save]

既存記録で足りる場合は再利用します。新規なら既存の採番規則に従い、発生元へのリンクを付けて保存します。

## 結果の確認 [miku:bpmn:task:Report]

todo-id、状態、保存先とリンクを確認して報告します。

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

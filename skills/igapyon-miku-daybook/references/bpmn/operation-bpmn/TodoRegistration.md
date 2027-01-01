<!-- miku-bpmn: split-v1 -->

# todo の登録 [miku:bpmn:process:TodoRegistration]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

独立して後日に行う todo の登録の依頼と、解決済みの対象を受け取ります。

## 対象と出典の照合 [miku:bpmn:task:Resolve]

保留する一つのアクションと発生元を確認し、既存 todo を探します。

For a todo operation, follow [TodoDisposition.md](../todo-bpmn/TodoDisposition.md). Keep one deferred action per creation-date `todos/YYYY/YYYYMM/YYYYMMDD/` file, without requiring priority or planned dates. Read legacy `YYYY/YYYYMM/todos/` records and keep their saved paths on ordinary updates. Show open items across all dates by default; work can proceed through activities without a task. Keep completion, cancellation, and transfer to a saved task distinct, and preserve the origin links. A request to work on a specific todo includes maintaining that todo's supported remaining action and outcome; activity-only and file restrictions still take precedence.

Before saving the todo, obtain its originating activity via ActivityCapture when needed. Resolve the saved path before linking. Use TodoDisposition for the persisted todo rules under Location, identity, and content. Check the origin activity before assigning a todo-id.

## 保存先と内容の確認・保存 [miku:bpmn:task:Save]

既存記録で足りる場合は再利用します。新規なら既存の採番規則に従い、発生元へのリンクを付けて保存します。

## 結果の確認 [miku:bpmn:task:Report]

todo-id、状態、保存先とリンクを確認して報告します。

## 操作の確認完了 [miku:bpmn:endEvent:Done]

親工程の記録判断へ結果を返します。

<!-- miku:anchor Flow1 -->
`Start` から `Resolve` への経路です。

<!-- miku:anchor Flow2 -->
`Resolve` から `Save` への経路です。

<!-- miku:anchor Flow3 -->
`Save` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

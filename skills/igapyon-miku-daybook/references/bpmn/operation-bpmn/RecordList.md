<!-- miku-bpmn: split-v1 -->

# task と todo の一覧 [miku:bpmn:process:RecordList]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

通常の task 一覧または todo 一覧の依頼と、解決済みの対象を受け取ります。

## 一覧の種類と範囲の決定 [miku:bpmn:task:Scope]

task-workflow.md または todos.md の一覧規則に従い、状態、日付、対象の指定を確認します。

## 現行と旧配置の検索 [miku:bpmn:task:Collect]

対象に応じて current と legacy の配置から記録を収集し、既存の絞り込みと順序を適用します。

## 一覧を表示 [miku:bpmn:task:Report]

必要な欄と記録リンクを表示します。記録に不備があれば既存ルールに従って報告します。

## 操作の確認完了 [miku:bpmn:endEvent:Done]

既存の activity 記録ルールを適用します。

<!-- miku:anchor Flow1 -->
`Start` から `Scope` への経路です。

<!-- miku:anchor Flow2 -->
`Scope` から `Collect` への経路です。

<!-- miku:anchor Flow3 -->
`Collect` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

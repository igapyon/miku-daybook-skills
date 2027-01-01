<!-- miku-bpmn: split-v1 -->

# task の新規登録 [miku:bpmn:process:TaskRegistration]

通常の新規登録を扱います。週次登録、既存 task の編集、活動の統合にはそれぞれの既存手順を使います。

## task 登録の依頼 [miku:bpmn:startEvent:Start]

通常の task 登録の依頼と解決済みの daybook root を受け取ります。

## 既存 task の照合 [miku:bpmn:task:Match]

既存の事前確認を行い、現行と旧配置の task および必要な Git 履歴を確認します。新規登録なら create、同じ task が存在する場合や対象が曖昧な場合は review を返します。

```miku
output_schema: {type: object, properties: {route: {enum: [create, review]}}, required: [route]}
```

## 新規登録の可否 [miku:bpmn:exclusiveGateway:Route]

照合結果で分岐します。

## 記録内容と保存先の決定 [miku:bpmn:task:Prepare]

task-workflow.md と operations.md に従い、月内の採番、計画区分、日付、優先度、出典リンクを決めます。暫定日程は根拠を記録します。明示された backlog の未指定日付はそのままにします。

## task を保存 [miku:bpmn:task:Save]

既存の登録手順で保存先が空いていることを確認し、task を保存します。同時に登録された記録や、保存結果が不明な場合は既存の保存結果を照合してから再試行を判断します。

## 結果を確認して報告 [miku:bpmn:task:Report]

新規登録では front matter、task-id、ファイル名、日付、リンクを検証し、保存先と暫定事項を伝えます。照合経路では既存 task または確認が必要な候補を伝えます。必要な activity は既存の保存手順で扱います。

## 登録結果の確認完了 [miku:bpmn:endEvent:Done]

登録または照合の結果が利用者に伝わりました。

<!-- miku:anchor Flow1 -->
`Start` から `Match` への経路です。

<!-- miku:anchor Flow2 -->
`Match` から `Route` への経路です。

<!-- miku:anchor Flow3 -->
`Route` から `Prepare` への経路です。

<!-- miku:anchor Flow4 -->
`Route` から `Report` への経路です。

<!-- miku:anchor Flow5 -->
`Prepare` から `Save` への経路です。

<!-- miku:anchor Flow6 -->
`Save` から `Report` への経路です。

<!-- miku:anchor Flow7 -->
`Report` から `Done` への経路です。

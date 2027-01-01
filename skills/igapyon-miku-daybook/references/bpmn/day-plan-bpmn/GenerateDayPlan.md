<!-- miku-bpmn: split-v1 -->

# day-plan の生成 [miku:bpmn:process:GenerateDayPlan]

通常の day-plan 生成を対象に、対象日の確認、既存 CLI の実行、結果の報告を順に進めます。

## day-plan 生成の依頼 [miku:bpmn:startEvent:Start]

依頼と解決済みの daybook root を受け取ります。

## 対象日と出力先を確認 [miku:bpmn:task:Prepare]

day-plan-workflow.md のルールを適用します。指定日があれば使用し、省略時は Asia/Tokyo の当日を使います。出力先は既定の保存先を使い、別の出力先が明示された場合に限って指定します。

## 既存 CLI で生成 [miku:bpmn:task:Generate]

対象リポジトリの generate-day-plan.mjs を対象日と出力先に合わせて実行します。成功を確認してから次へ進みます。失敗時はこの工程で停止し、診断を伝えます。書き込み結果が不明な場合は出力先を確認してから再試行を判断します。

## 生成結果を確認して報告 [miku:bpmn:task:Report]

出力された day-plan の保存先と対象日を確認し、依頼に応じて表示します。何から始めるかも尋ねられた場合は、既存手順に従って open の todo と区別して候補を示します。

## 生成完了 [miku:bpmn:endEvent:Done]

生成結果の報告が済みました。

<!-- miku:anchor Flow1 -->
`Start` から `Prepare` への経路です。

<!-- miku:anchor Flow2 -->
`Prepare` から `Generate` への経路です。

<!-- miku:anchor Flow3 -->
`Generate` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

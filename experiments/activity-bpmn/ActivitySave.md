<!-- miku-bpmn: split-v1 -->

# activity 保存 [miku:bpmn:process:ActivitySave]

通常の activity-workflow.md で保存と対象を決めてから、実行入力の route に create または update を渡します。CLI の呼び出しはエージェントが担当します。

## 開始 [miku:bpmn:startEvent:Start]

開始の位置です。

## 競合後の再判断 [miku:bpmn:task:Decide]

既存の activity-workflow.md に従い、同じ記録の最新版を読む。未保存分を同じ記録へ更新を適用できるなら update、すでに保存済みか対象の見直しが必要なら skip を返し、確認結果を報告する。

```miku
output_schema: {type: object, properties: {route: {enum: [skip, update]}}, required: [route]}
```

## 保存方法 [miku:bpmn:exclusiveGateway:Route]

保存方法の位置です。

## 新規保存 [miku:bpmn:task:Create]

既存の create-activity.mjs を明示的な --repo-root、--date、--stdin で呼ぶ。結果が不確かな場合は保存先を確認してから再試行する。

## 既存 activity の更新 [miku:bpmn:task:Update]

update-activity.mjs --read で本文と SHA-256 を取得し、--expected-sha256 と --stdin を使う。追記には --append と未保存分だけを渡す。訂正や整理には --append を付けず、既存の内容を保った更新後の全文を渡す。ACTIVITY_UPDATE_CONFLICT の場合だけ conflict を返す。他のエラーは停止して報告する。

```miku
output_schema: {type: object, properties: {result: {enum: [saved, conflict]}}, required: [result]}
```

## 更新結果 [miku:bpmn:exclusiveGateway:Outcome]

追記結果の位置です。

## 確認と報告 [miku:bpmn:task:Report]

CLI が返したパスの記録とリンクを確認し、保存結果を報告する。

## 終了 [miku:bpmn:endEvent:Done]

終了の位置です。

<!-- miku:anchor Flow1 -->
`Start` から `Route` への経路です。

<!-- miku:anchor Flow2 -->
`Decide` から `Retry` への経路です。

<!-- miku:anchor Flow3 -->
`Retry` から `Done` への経路です。

<!-- miku:anchor Flow4 -->
`Route` から `Create` への経路です。

<!-- miku:anchor Flow5 -->
`Route` から `Update` への経路です。

<!-- miku:anchor Flow6 -->
`Create` から `Report` への経路です。

<!-- miku:anchor Flow7 -->
`Update` から `Outcome` への経路です。

<!-- miku:anchor Flow8 -->
`Outcome` から `Decide` への経路です。

<!-- miku:anchor Flow9 -->
`Outcome` から `Report` への経路です。

<!-- miku:anchor Flow10 -->
`Report` から `Done` への経路です。

## 再判断結果 [miku:bpmn:exclusiveGateway:Retry]

競合後の判断に従って更新するか終了します。

<!-- miku:anchor Flow11 -->
`Retry` から `Update` への経路です。

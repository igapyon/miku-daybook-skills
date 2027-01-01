<!-- miku-bpmn: split-v1 -->

# todo の完了・中止・引き継ぎ [miku:bpmn:process:TodoDisposition]

既存の todo の状態変更を、todo-workflow.md と todos.md の手順に沿って進めます。

## todo の状態変更 [miku:bpmn:startEvent:Start]

対象 todo と依頼を受け取ります。

## 対象と変更内容の確認 [miku:bpmn:task:Inspect]

保存済み todo を読み、ID、現在の状態、残作業、依頼の範囲を既存の todos.md で確認します。完了・中止は update、task への全部または一部の引き継ぎは transfer、対象や変更内容が未確定または変更済みなら stop を返します。

```miku
output_schema: {type: object, properties: {route: {enum: [update, transfer, stop]}}, required: [route]}
```

## 変更の種類 [miku:bpmn:exclusiveGateway:Route]

確認結果で分岐します。

## activity と引き継ぎ先 task の保存 [miku:bpmn:task:Destination]

関連する既存 task を先に探し、前回途中で止まった場合も保存済みの引き継ぎ先を照合します。活動の保存が対象なら ActivitySave を使います。既存ルールで task を作成または更新し、対象範囲の残作業が実際に入っていることを確認します。保存に失敗した場合は todo を更新せず、確認できた保存結果を伝えてこの工程で停止します。

## todo の状態と履歴を更新 [miku:bpmn:task:Update]

直前に todo を読み直して変更を照合します。完了は done、中止は cancelled、残作業全体の引き継ぎは transferred とし、一部のみの引き継ぎでは open のまま残作業を記載します。日付と理由を残し、必要な参照へリンクします。task の保存後に失敗した場合は、保存済み task と保留中の todo 更新を報告して停止します。

## 結果を報告 [miku:bpmn:task:Report]

何が保存されたか確認して伝えます。stop 経路では未確定の事項、または保存済みの結果を伝えます。

## 確認完了 [miku:bpmn:endEvent:Done]

運用ルールに従って必要な記録を残します。

<!-- miku:anchor Flow1 -->
`Start` から `Inspect` への経路です。

<!-- miku:anchor Flow2 -->
`Inspect` から `Route` への経路です。

<!-- miku:anchor Flow3 -->
`Route` から `Update` への経路です。

<!-- miku:anchor Flow4 -->
`Route` から `Destination` への経路です。

<!-- miku:anchor Flow5 -->
`Route` から `Report` への経路です。

<!-- miku:anchor Flow6 -->
`Destination` から `Update` への経路です。

<!-- miku:anchor Flow7 -->
`Update` から `Report` への経路です。

<!-- miku:anchor Flow8 -->
`Report` から `Done` への経路です。

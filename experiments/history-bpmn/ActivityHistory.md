<!-- miku-bpmn: split-v1 -->

# activity の履歴確認と再開 [miku:bpmn:process:ActivityHistory]

activity の記録から到達点を確認し、依頼に応じて結果の提示、選択待ち、作業への引き渡しまでを扱います。

## activity の履歴を調べる [miku:bpmn:startEvent:Start]

依頼と、判明している日付・対象・root を受け取ります。

## 関連する記録を絞る [miku:bpmn:task:Search]

既存の activity-capture.md の Find and resume earlier work に従います。必要な事前確認を行い、activity-history.mjs で候補を調べます。日付・期間・対象の指定を優先します。指定のない再開や最近の作業の確認では、直近48時間から検索し、候補がなければ96時間へ広げます。それでも候補がなければ検索範囲を報告します。project が指定された場合の再検索と、旧 waypoint の扱いも既存手順に従います。

## 到達点と次の操作を判断する [miku:bpmn:task:Decide]

関連する activity を読み、回答に使う task や todo の現在の状態を確認します。一覧・履歴の依頼や候補なしの場合は report、再開の依頼で候補の選択や別 project の確認が必要なら choose、再開が依頼され対象と次の作業が明確なら resume を返します。

```miku
output_schema: {type: object, properties: {route: {enum: [report, choose, resume]}}, required: [route]}
```

## 依頼に沿った経路 [miku:bpmn:exclusiveGateway:Route]

判断結果に従って分岐します。

## 結果を伝える [miku:bpmn:task:Report]

依頼に応じて候補、到達点、残作業、次にできることを根拠へのリンク付きで伝えます。候補が見つからなければ検索範囲と結果を伝えます。

## 候補を示して選択を待つ [miku:bpmn:task:Choose]

候補と project root、次の作業を伝えます。利用者の選択が届いたときに通常の再開手順で続けられるよう候補を保持します。

## 選定した作業に引き渡す [miku:bpmn:task:Resume]

対象の project root と記録、確認した到達点と次の操作を通常の再開手順へ引き渡します。

## 履歴確認完了 [miku:bpmn:endEvent:Done]

結果または再開のための文脈が揃いました。通常の activity 保存ルールを適用します。

<!-- miku:anchor Flow1 -->
`Start` から `Search` への経路です。

<!-- miku:anchor Flow2 -->
`Search` から `Decide` への経路です。

<!-- miku:anchor Flow3 -->
`Decide` から `Route` への経路です。

<!-- miku:anchor Flow4 -->
`Route` から `Report` への経路です。

<!-- miku:anchor Flow5 -->
`Route` から `Choose` への経路です。

<!-- miku:anchor Flow6 -->
`Route` から `Resume` への経路です。

<!-- miku:anchor Flow7 -->
`Report` から `Done` への経路です。

<!-- miku:anchor Flow8 -->
`Choose` から `Done` への経路です。

<!-- miku:anchor Flow9 -->
`Resume` から `Done` への経路です。

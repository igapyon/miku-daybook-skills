<!-- miku-bpmn: split-v1 -->

# schedule の登録・変更・中止 [miku:bpmn:process:ScheduleMaintenance]

個別の schedule を対象に、保存と参照の確認を順に進めます。

## schedule の依頼 [miku:bpmn:startEvent:Start]

登録・変更・中止の依頼と解決済みの daybook root を受け取ります。

## 対象と変更範囲を確認 [miku:bpmn:task:ResolveEvent]

既存手順で事前確認を行い、既存 schedule と日付・時刻・場所・出典・参加状況を照合します。利用者が参加しないことと、イベント自体の中止を区別します。対象と変更内容が確定していれば save、依頼の実現に必要な情報が不足している場合やすでに反映済みなら report を返します。

```miku
output_schema: {type: object, properties: {route: {enum: [save, report]}}, required: [route]}
```

For schedules, use `status: scheduled` or `status: cancelled`. Keep cancellation separate from the user's participation decision; cancelled events stay in the source records but are omitted from generated day-plans. Read [records.md](../../records.md) for legacy handling.



## 保存の要否 [miku:bpmn:exclusiveGateway:Route]

照合結果で分岐します。

## schedule と関係するリンクを保存 [miku:bpmn:task:Save]

records.md に従って保存します。イベントの中止は cancelled として履歴に残し、振替時は旧回を保持して新しい回を登録または更新します。日程変更で保存先が変わる場合や関連 task がある場合は必要な参照を揃えます。途中で失敗したら保存済みの内容と参照を照合し、未反映箇所を確認してから続けます。

### Add or update a schedule

1. Resolve the event date, start/end times, doors time, place, participation status, and source URL. New schedules use `status: scheduled`; set `status: cancelled` only when the event itself will not happen. Keep the user's participation decision separate.
2. Store the event in the month in which it occurs.
3. Use a separate file for every unrelated event, including two events on one day.
4. If a date or participation decision changes, update the schedule body and links to related tasks together. When the event is cancelled, keep the schedule record with `status: cancelled`; do not present it as an active event or delete it as a dummy. For a rescheduled event, retain the cancelled occurrence as history and create or update the schedule for the new date with `status: scheduled`.

Do not infer attendance, ticket purchase, registration, or a rehearsal role from a general event description. Preserve distinctions such as “ticket purchased” versus “reception not yet registered”.

## 保存結果または確認事項を報告 [miku:bpmn:task:Report]

変更した記録の front matter、実施日と保存先、関連リンクを確認し、結果を伝えます。保存しない経路では不足情報または反映済みの記録を伝えます。必要な activity は既存手順で扱います。

## 結果の確認完了 [miku:bpmn:endEvent:Done]

schedule の変更結果または確認事項が利用者に伝わりました。

<!-- miku:anchor Flow1 -->
`Start` から `ResolveEvent` への経路です。

<!-- miku:anchor Flow2 -->
`ResolveEvent` から `Route` への経路です。

<!-- miku:anchor Flow3 -->
`Route` から `Save` への経路です。

<!-- miku:anchor Flow4 -->
`Route` から `Report` への経路です。

<!-- miku:anchor Flow5 -->
`Save` から `Report` への経路です。

<!-- miku:anchor Flow6 -->
`Report` から `Done` への経路です。

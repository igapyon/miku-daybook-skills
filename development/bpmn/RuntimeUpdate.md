<!-- miku-bpmn: split-v1 -->

# 同梱 BPMN ランタイムの更新 [miku:bpmn:process:RuntimeUpdate]

miku-daybook-skills の開発用プロセスです。配布物の取得、同梱ファイルの変更、検証を順に進めます。

## 更新依頼 [miku:bpmn:startEvent:Start]

project root と利用者の指定版を確認します。「最新版」の場合は公式 Release の最新安定版を対象にします。

## 取得と更新前の確認 [miku:bpmn:task:Prepare]

[更新手順](../../DEVELOPMENT.md#bpmn-ランタイムの更新)に従い、Git の変更と現在の runtime の版・ハッシュを確認します。進行中の BPMN があれば完了後に進めます。公式 Release の ZIP を一時領域に取得し、直下の CLI を展開して版と SHA-256 を確認します。目的の版とハッシュが導入済みなら current、取得・確認に失敗した場合は blocked、更新できる場合は ready を返します。ready の場合は検証済み CLI の絶対パスも返します。

```miku
output_schema: {type: object, properties: {status: {enum: [ready, current, blocked]}, version: {type: string}, sha256: {type: string}, cli: {type: string}, reason: {type: string}}, required: [status]}
```

## 準備結果 [miku:bpmn:exclusiveGateway:Prepared]

準備結果で分岐します。

## 同梱ファイルの更新 [miku:bpmn:task:Apply]

Prepare の版数、SHA-256、CLI のパスが揃い、取得済みファイルがその値と一致することを確認します。DEVELOPMENT.md に示すファイルを更新します。対象に既存変更がある場合は差分を確認し、利用者の編集を保持します。

再開時は同梱 CLI、package.json、文書を先に照合します。対象がすべて反映済みなら applied を返します。一部だけ反映されている場合は、確認できた同じ配布物から残りを適用します。対象や内容が確定できない場合は blocked を返し、残っている変更と理由を報告します。

```miku
output_schema: {type: object, properties: {status: {enum: [applied, blocked]}, reason: {type: string}}, required: [status]}
```

## 更新結果 [miku:bpmn:exclusiveGateway:Applied]

更新結果で分岐します。

## 整合性と配布 ZIP の検証 [miku:bpmn:task:Verify]

DEVELOPMENT.md の検査コマンドを実行し、版・ハッシュ、BPMN 定義、テスト、配布 ZIP と差分を確認します。すべて成功したら passed を返し、配布 ZIP のパスを記録します。失敗したら failed を返し、失敗した検査と更新済みの範囲を報告します。

```miku
output_schema: {type: object, properties: {status: {enum: [passed, failed]}, bundle: {type: string}, reason: {type: string}}, required: [status]}
```

## 検証結果 [miku:bpmn:exclusiveGateway:Verified]

検証結果で分岐します。

## 更新完了 [miku:bpmn:endEvent:Done]

更新した版、検証結果、配布 ZIP を報告します。

## 導入済み [miku:bpmn:endEvent:Unchanged]

確認した版とハッシュを報告します。

## 更新保留 [miku:bpmn:endEvent:Hold]

保留した工程、理由、確認できた作業状態を報告します。

<!-- miku:anchor Flow1 -->
`Start` から `Prepare` に進みます。

<!-- miku:anchor Flow2 -->
`Prepare` から `Prepared` に進みます。

<!-- miku:anchor Flow3 -->
`Prepared` から `Apply` に進みます。

<!-- miku:anchor Flow4 -->
`Prepared` から `Unchanged` に進みます。

<!-- miku:anchor Flow5 -->
`Prepared` から `Hold` に進みます。

<!-- miku:anchor Flow6 -->
`Apply` から `Applied` に進みます。

<!-- miku:anchor Flow7 -->
`Applied` から `Verify` に進みます。

<!-- miku:anchor Flow8 -->
`Applied` から `Hold` に進みます。

<!-- miku:anchor Flow9 -->
`Verify` から `Verified` に進みます。

<!-- miku:anchor Flow10 -->
`Verified` から `Done` に進みます。

<!-- miku:anchor Flow11 -->
`Verified` から `Hold` に進みます。

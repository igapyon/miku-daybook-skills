<!-- miku-bpmn: split-v1 -->

# URL に関連する task の検索 [miku:bpmn:process:UrlTaskLookup]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

明示された URL-to-task lookupの依頼と、解決済みの対象を受け取ります。

## URL と検索範囲の確認 [miku:bpmn:task:Read]

url-task-lookup.md に沿い、URL の出典と検索範囲を確認します。

## 関連候補の照合 [miku:bpmn:task:Match]

既存手順で関連候補と根拠を探し、現在の記録を確認します。

## 候補と根拠の報告 [miku:bpmn:task:Report]

関連性と不確かな点、候補が見つからなかった場合は検索範囲を報告します。

## 操作の確認完了 [miku:bpmn:endEvent:Done]

既存の activity 記録ルールを適用します。

<!-- miku:anchor Flow1 -->
`Start` から `Read` への経路です。

<!-- miku:anchor Flow2 -->
`Read` から `Match` への経路です。

<!-- miku:anchor Flow3 -->
`Match` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

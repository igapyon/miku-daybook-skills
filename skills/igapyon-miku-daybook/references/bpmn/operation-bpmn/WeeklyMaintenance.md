<!-- miku-bpmn: split-v1 -->

# 週次 task の保守 [miku:bpmn:process:WeeklyMaintenance]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

明示指定された週次 task の登録・繰り越しの依頼と、解決済みの対象を受け取ります。

## 登録または繰り越しと対象の確認 [miku:bpmn:task:Scope]

operations.md の週次 task の該当手順を使います。全 active な週次 task を処理するのは全件指定時だけです。

## 対象の次回 schedule と task の更新 [miku:bpmn:task:Apply]

既存 schedule、次回日付、曖昧な候補を確認します。明確な対象のみ保存し、繰り越しでは中止回と過去の未登録回を既存ルールに沿って扱います。

## 次回日付と相互リンクの確認 [miku:bpmn:task:Report]

変更した次回日付と参照、スキップした日付や保留理由を報告します。

## 操作の確認完了 [miku:bpmn:endEvent:Done]

既存の activity 記録ルールを適用します。

<!-- miku:anchor Flow1 -->
`Start` から `Scope` への経路です。

<!-- miku:anchor Flow2 -->
`Scope` から `Apply` への経路です。

<!-- miku:anchor Flow3 -->
`Apply` から `Report` への経路です。

<!-- miku:anchor Flow4 -->
`Report` から `Done` への経路です。

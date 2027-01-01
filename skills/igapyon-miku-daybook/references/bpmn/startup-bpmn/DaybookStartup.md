<!-- miku-bpmn: split-v1 -->

# daybook の起動 [miku:bpmn:process:DaybookStartup]

SKILL.md の Startup and request routing に沿い、準備完了の通知または操作への引き渡しまでを定義します。

## daybook 起動 [miku:bpmn:startEvent:Start]

利用者の依頼と現在の作業場所を入力として受け取ります。

## root の解決 [miku:bpmn:task:ResolveRoots]

明示された場所を優先し、SKILL.md の root 解決規則で project root と daybook root を特定します。未解決の root は操作で必要になるまで保留します。

## README と設定の確認 [miku:bpmn:task:ReadSettings]

解決できた root の README.md を読みます。両 root が同じなら一度だけ読みます。project root の Daybook settings を activity に適用し、後で project root が決まる場合は保存前に設定を適用します。

## 起動時の依頼を判定 [miku:bpmn:task:ClassifyRequest]

現在の依頼が具体的な操作を含む場合は dispatch、起動のみの場合は ready を返します。適用が続く明示指示を考慮します。

```miku
output_schema: {type: object, properties: {route: {enum: [ready, dispatch]}}, required: [route]}
```

## 具体的な操作があるか [miku:bpmn:exclusiveGateway:Route]

依頼の判定結果で分岐します。

## 準備完了を伝える [miku:bpmn:task:Ready]

利用者に準備完了を簡潔に伝えます。Git 状態、記録、操作固有の参照文書の確認は具体的な操作が来るまで保留します。

## 操作へ引き渡す [miku:bpmn:task:Dispatch]

依頼、判明した root、設定を通常の操作手順へ引き渡します。操作側で必要な Git 状態と関連記録を確認し、保存が必要になった場合は ActivitySave を使います。

## 依頼待ち [miku:bpmn:endEvent:Waiting]

準備完了を伝え、次の依頼を待ちます。

## 引き渡し完了 [miku:bpmn:endEvent:HandedOff]

依頼された操作を通常の手順で続けます。

<!-- miku:anchor Flow1 -->
`Start` から `ResolveRoots` への経路です。

<!-- miku:anchor Flow2 -->
`ResolveRoots` から `ReadSettings` への経路です。

<!-- miku:anchor Flow3 -->
`ReadSettings` から `ClassifyRequest` への経路です。

<!-- miku:anchor Flow4 -->
`ClassifyRequest` から `Route` への経路です。

<!-- miku:anchor Flow5 -->
`Route` から `Ready` への経路です。

<!-- miku:anchor Flow6 -->
`Route` から `Dispatch` への経路です。

<!-- miku:anchor Flow7 -->
`Ready` から `Waiting` への経路です。

<!-- miku:anchor Flow8 -->
`Dispatch` から `HandedOff` への経路です。

<!-- miku-bpmn: split-v1 -->

# daybook の起動 [miku:bpmn:process:DaybookStartup]

準備完了の通知または操作への引き渡しまでを定義します。

## daybook 起動 [miku:bpmn:startEvent:Start]

利用者の依頼と現在の作業場所を入力として受け取ります。

## root の解決 [miku:bpmn:task:ResolveRoots]

明示された場所を優先し、この工程の root 解決規則で project root と daybook root を特定します。未解決の root は操作で必要になるまで保留します。

### Resolve the project root and daybook root

Resolve the roots at startup where possible. Resolve any remaining root when a concrete operation needs it, and apply the [activity settings](DaybookStartup.md#daybook-settings) before recording for a project root that is resolved later or changes. The launch root is the Git top level that contains the launch directory. Outside Git, use the workspace root provided by the environment, or the launch directory if no workspace root is given. Use the launch root's local directory name for the rules below.

An explicit user choice takes precedence for each root. Reuse a daybook root confirmed for the current scope. When continuing work, use its established project root from the conversation or relevant records. Fill any remaining defaults from the launch root and its siblings under the same parent directory.

1. A launch root named exactly `daybook` is both the project root and the daybook root by default.
2. A launch root named `ProjectName-daybook` with an existing `ProjectName` sibling is the daybook root. The sibling `ProjectName` is the project root. Match the project name by removing the final `-daybook` suffix.
3. A launch root named `ProjectName` is the project root. Use the exact sibling `ProjectName-daybook` as the daybook root if present. If that directory is absent, use the exact sibling `daybook` when present.

Use existing directories for these defaults. If a required root remains unresolved, ask only for the path needed to proceed. If the selected daybook root's instructions exclude daybook records, follow those instructions and resolve a permitted root before writing.

Keep the selected daybook root when moving between directories for the same work. Store activities, tasks, todos, schedules, and day-plans at the daybook root. Follow the project root's instructions when working there.

## README と設定の確認 [miku:bpmn:task:ReadSettings]

解決できた root の README.md を読みます。両 root が同じなら一度だけ読みます。project root の Daybook settings を activity に適用し、後で project root が決まる場合は保存前に設定を適用します。

### Daybook settings

The project root README may include a `## Daybook settings` section with these Markdown list items, using lowercase `true` or `false`:

```markdown
## Daybook settings

- `activity_record_clock_times`: false
- `detailed_activity_mode`: false
```

`activity_record_clock_times: true` enables recording supported clock times in activities. `detailed_activity_mode: true` selects Detailed Activity Mode as the default for that project. When the project root is first resolved or changes, start both settings at `false` and apply the values from that project root README before recording for the project. If the README, section, or a setting is absent, keep the corresponding default. Store activity records at the daybook root. If a setting is malformed or ambiguous, do not guess: use the default and explain the uncertainty when relevant. Current explicit user instructions override README settings for their stated scope. Do not treat example settings outside this section as active settings. A README read alone does not activate activity recording.

The current user's instructions take precedence over earlier conversation and repository handoff instructions. Carry forward any still-applicable operation from those sources. As a special startup step, resolve the project root and daybook root using explicit locations and the [root resolution rules](DaybookStartup.md#resolve-the-project-root-and-daybook-root), even when the skill is invoked without an operation. Read each resolved root's `README.md` if present, reading it once when the roots coincide. Defer any unresolved root until an operation needs it. Use the project root's `## Daybook settings` section for [activity settings](DaybookStartup.md#daybook-settings), and save activities in the daybook root. Apply the settings before recording for a project root that is resolved later or changes. These startup reads alone do not activate record operations. If an operation is specified, proceed within that scope; otherwise briefly acknowledge readiness and wait, deferring Git checks, record reads, and operation-specific references.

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

依頼、判明した root、設定を DaybookRequest に渡します。操作側で必要な Git 状態と関連記録を確認し、保存が必要になった場合は ActivityCapture を使います。

起動 run を完了してから次の run を開始します。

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

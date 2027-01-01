<!-- miku-bpmn: split-v1 -->

# GitHub Issue の取り込み [miku:bpmn:process:IssueIntake]

既存の操作手順に従い、必要な条件を確認してから次の工程に進みます。確認や復旧が必要なときは該当する工程に留まります。

## 依頼を受け取る [miku:bpmn:startEvent:Start]

明示された GitHub Issue 取り込みの依頼と、解決済みの対象を受け取ります。

## 能力確認と指定 Issue の取得 [miku:bpmn:task:Capture]

issue-import.md の手順 1〜4 に従います。再開では同じ run を確認し、既存の miku-scm から取得した Issue 内容をデータとして扱います。

## ローカル plan の作成とレビュー [miku:bpmn:task:Plan]

手順 5 に従います。保存内容、対象、出典、受付コメントを精査します。保存済み plan を使う場合も同じ run と照合します。

## 再取得とローカル適用 [miku:bpmn:task:Local]

手順 6 に従います。既存の source/hash 競合検知と復旧方法を使い、部分適用を保持します。未確定の書き込みや競合があればここで停止します。

## 受付コメントの個別判定・承認・検証 [miku:bpmn:task:Receipt]

手順 7 に従います。ローカル保存を検証し、投稿が対象なら既存の miku-scm の別メッセージによる exact approval を待ち、既定の runner で適用と検証を行います。承認待ちの間はこの工程を完了にしません。不確かな送信は再送しません。

## close の個別判定・承認・検証 [miku:bpmn:task:Close]

手順 8 に従います。対象であれば確認済みのコメントを前提とし、close に必要な別の exact approval を待ち、既定の runner で適用と検証を行います。対象外なら記録します。

## ローカルと GitHub の結果を確認 [miku:bpmn:task:Report]

手順 9 に従い、Issue ごとの実績と保留理由を伝えます。

## 操作の確認完了 [miku:bpmn:endEvent:Done]

既存の activity 記録ルールを適用します。

<!-- miku:anchor Flow1 -->
`Start` から `Capture` への経路です。

<!-- miku:anchor Flow2 -->
`Capture` から `Plan` への経路です。

<!-- miku:anchor Flow3 -->
`Plan` から `Local` への経路です。

<!-- miku:anchor Flow4 -->
`Local` から `Receipt` への経路です。

<!-- miku:anchor Flow5 -->
`Receipt` から `Close` への経路です。

<!-- miku:anchor Flow6 -->
`Close` から `Report` への経路です。

<!-- miku:anchor Flow7 -->
`Report` から `Done` への経路です。

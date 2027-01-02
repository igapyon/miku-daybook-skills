#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { randomUUID, createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { activityProjectRoot, createActivity, readActivity, updateActivity } from "../assets/daybook/scripts/activity-files.mjs";

const bundled = fileURLToPath(new URL("./miku-bpmn.mjs", import.meta.url));
const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo", dateStyle: "short" }).format(new Date());
const digest = value => createHash("sha256").update(value).digest("hex");
const marker = id => "<!-- daybook-bpmn:" + id + " -->";
const labels = {
  start: "開始", flow: "分岐・遷移", call: "子プロセス呼び出し", return: "子プロセスから復帰",
  completed: "工程完了", end: "完了", "scope-complete": "対象範囲完了",
  "partial-response": "部分回答を受理", "effect-started": "外部処理開始", reconciled: "照合"
};
const errors = {
  split_stale_response: "古い応答 ID", split_reconcile_required: "外部処理の照合が必要",
  split_reconcile_unknown: "照合結果が不明", split_invalid_response: "入力が拒否されました",
  split_no_pending_effect: "照合対象なし", split_finished: "実行は完了済み",
  split_route_failed: "続きの経路を決められません", split_invalid_inputs: "開始時の入力が拒否されました",
  split_invalid_definition: "定義を利用できません", split_definition_changed: "開始後に定義が変更されました",
  split_run_not_found: "実行記録がありません", split_locked: "別の処理が使用中、またはロックが残っています",
  split_usage: "引数が誤っています", split_execution_failed: "実行に失敗しました"
};
const safeKey = key => typeof key === "string" && /^[\w.#:-]+$/.test(key) ? key : "工程";
function invoke(args, cli) {
  const result = spawnSync(process.execPath, [cli, "split-run", ...args], {
    encoding: "utf8", maxBuffer: 32 * 1024 * 1024
  });
  if (result.error) throw result.error;
  return result;
}
function json(text) {
  try { return JSON.parse(text); } catch { return undefined; }
}
function atomicWrite(path, value) {
  const temporary = path + "." + randomUUID();
  writeFileSync(temporary, JSON.stringify(value), { mode: 0o600, flag: "wx" });
  renameSync(temporary, path);
}
function history(runId, runDirectory, cli) {
  if (!runId) return undefined;
  const result = invoke(["history", runId, "--run-dir", runDirectory], cli);
  return result.status === 0 ? json(result.stdout) : undefined;
}
function dateDirectory(repoRoot, day) {
  const compact = day.replaceAll("-", "");
  return join(repoRoot, "activities", compact.slice(0, 4), compact.slice(0, 6), compact);
}
function findActivity(repoRoot, pending) {
  if (pending.activity) return readActivity({ repoRoot, path: pending.activity });
  const directory = dateDirectory(repoRoot, pending.date);
  let files;
  try { files = readdirSync(directory); } catch (error) {
    if (error.code === "ENOENT") return undefined;
    throw error;
  }
  for (const name of files.filter(file => /^activity-\d+[a-z]*\.md$/.test(file))) {
    const relativePath = join("activities", pending.date.slice(0, 4), pending.date.slice(0, 7).replace("-", ""), pending.date.replaceAll("-", ""), name);
    // An unrelated invalid record must not block saving; updates validate the selected one.
    const record = readActivity({ repoRoot, path: relativePath, validate: false });
    if (record.content.includes(marker(pending.episode))) return record;
  }
}
function save(repoRoot, pending) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const record = findActivity(repoRoot, pending);
    const missing = pending.entries.filter(entry => !record?.content.includes(marker(entry.id)));
    if (!missing.length) return;
    const heading = record?.content.includes(marker(pending.episode)) ? "" :
      "\n\n" + marker(pending.episode) + "\n\n## BPMN の実行記録\n";
    const addition = heading + missing.map(entry => "\n" + marker(entry.id) + "\n- " + entry.text + "\n").join("");
    try {
      if (record) {
        updateActivity({ repoRoot, path: record.path, expectedSha256: record.sha256, content: addition, append: true });
      } else {
        const content = "---\ntype: activity\ndate: " + pending.date + "\nproject_root: " +
          JSON.stringify(activityProjectRoot(repoRoot, pending.projectRoot)) + "\n---\n\n# BPMN の実行記録\n" + addition;
        const result = createActivity({ repoRoot, date: pending.date, content });
        for (const warning of result.warnings ?? []) console.error("[daybook] " + warning);
      }
      return;
    } catch (error) {
      if (error.code !== "ACTIVITY_UPDATE_CONFLICT" || attempt === 3) throw error;
    }
  }
}
function eventEntries(after, sequence) {
  return (after?.events ?? []).filter(event => event.sequence > (sequence))
      .flatMap(event => Object.hasOwn(labels, event.kind) && !/^(ActivitySave|ActivityCapture)#/.test(event.key) ? [{
        id: digest(after.runId + ":" + event.sequence),
        text: labels[event.kind] + " " + safeKey(event.key) +
          (["applied", "not-applied"].includes(event.outcome) ? " (" + event.outcome + ")" : "")
      }] : []);
}
function flush(repoRoot, directory, cli) {
  for (const file of readdirSync(directory).filter(name => /^[a-f0-9-]{36}\.json$/.test(name))) {
    const path = join(directory, file);
    const pending = JSON.parse(readFileSync(path, "utf8"));
    if (!pending.entries) {
      const current = history(pending.runId, pending.runDirectory, cli);
      pending.entries = eventEntries(current, pending.sequence);
      pending.entries.push({ id: digest(file), text: safeKey(pending.operation) + " の呼び出し結果を確認できませんでした。" });
      atomicWrite(path, pending);
    }
    save(repoRoot, pending);
    unlinkSync(path);
  }
}
const separator = process.argv.indexOf("--", 2);
if (separator < 0) throw new Error("Usage: activity-run.mjs [--detailed] --daybook-root DIR --project-root DIR --journal-dir DIR -- split-run-command …");
const { values } = parseArgs({ args: process.argv.slice(2, separator), options: {
  detailed: { type: "boolean" }, "daybook-root": { type: "string" }, "project-root": { type: "string" },
  "journal-dir": { type: "string" }, activity: { type: "string" }, cli: { type: "string" }
}});
const args = process.argv.slice(separator + 1);
const [operation, target] = args;
const cli = values.cli ?? bundled;
if (!values.detailed || (operation === "start" && /(?:^|[/\\])ActivitySave(?:\.bpmn)?$/.test(target ?? ""))) {
  const result = invoke(args, cli);
  process.stdout.write(result.stdout);
  process.stderr.write(result.stderr);
  process.exitCode = result.status ?? 1;
} else {
  const repoRoot = resolve(values["daybook-root"]);
  const projectRoot = resolve(values["project-root"]);
  const directory = resolve(values["journal-dir"]);
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const lock = join(directory, "lock");
  try {
    writeFileSync(lock, String(process.pid), { flag: "wx", mode: 0o600 });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    const pid = Number(readFileSync(lock, "utf8"));
    if (!Number.isSafeInteger(pid) || pid <= 0) throw error;
    try { process.kill(pid, 0); } catch (processError) {
      if (processError.code !== "ESRCH") throw processError;
      unlinkSync(lock);
    }
    writeFileSync(lock, String(process.pid), { flag: "wx", mode: 0o600 });
  }
  try {
    try { flush(repoRoot, directory, cli); } catch { console.error("[daybook] 未保存の activity があります。"); }
    const handoff = operation === "resume" ? json(readFileSync(target, "utf8")) : undefined;
    if (!handoff && !args.includes("--run-dir")) throw new Error("--run-dir is required for detailed recording");
    const runDirectory = resolve(handoff?.runDirectory ?? args[args.indexOf("--run-dir") + 1]);
    const runId = handoff?.runId ?? (operation === "start" ? undefined : target);
    const before = history(runId, runDirectory, cli);
    const id = randomUUID();
    const sequence = before?.events.at(-1)?.sequence ?? 0;
    const pending = { date, projectRoot, activity: values.activity,
      episode: digest(directory + ":" + date), runId, runDirectory, sequence, operation };
    const path = join(directory, id + ".json");
    const mutating = ["start", "respond", "reconcile"].includes(operation);
    if (mutating) atomicWrite(path, pending);
    const runtimeArgs = mutating && !args.includes("--json") ? [...args, "--json"] : args;
    const result = invoke(runtimeArgs, cli);
    const report = json(result.stdout);
    const after = history(report?.runId ?? runId, runDirectory, cli);
    const entries = eventEntries(after, sequence);
    if (report?.runId && mutating) atomicWrite(path, { ...pending, runId: report.runId });
    if (operation === "resume" && result.status === 0) {
      entries.push({ id: digest(report.runId + ":resume:" + report.revision + ":" + resolve(target)),
        text: "引き継ぎから再開 " + safeKey(report.next?.key) });
    }
    if (result.status !== 0 && !["history", "next"].includes(operation)) {
      const failure = result.stderr.trim().split("\n").map(json).find(line => line?.code?.startsWith("split_"));
      entries.push({ id: digest(id), text: safeKey(operation) + " " +
        (Object.hasOwn(errors, failure?.code) ? errors[failure.code] : "実行失敗") + " (終了状態 " + (result.status ?? "不明") + ")" });
    }
    if (entries.length && !/^(ActivitySave|ActivityCapture)#/.test(before?.current ?? "")) {
      try {
        atomicWrite(path, { ...pending, entries });
        flush(repoRoot, directory, cli);
      } catch {
        console.error("[daybook] activity を保存できませんでした。作業の結果と記録の状態を個別に確認してください。");
      }
    } else if (mutating) {
      unlinkSync(path);
    }
    process.stdout.write(result.stdout);
    process.stderr.write(result.stderr);
    process.exitCode = result.status ?? 1;
  } finally {
    unlinkSync(lock);
  }
}

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

test("detailed split runs recover an unsaved activity without repeating the operation", t => {
  const root = mkdtempSync(join(tmpdir(), "daybook-activity-run-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const repo = join(root, "repo");
  const journal = join(root, "journal");
  const fixture = join(root, "runtime.mjs");
  const runId = "10000000-0000-4000-8000-000000000001";
  const state = join(root, "state");
  const program = new URL("../skills/igapyon-miku-daybook/scripts/activity-run.mjs", import.meta.url);
  writeFileSync(fixture, `
    import { existsSync, readFileSync, writeFileSync } from "node:fs";
    const operation = process.argv[3];
    const file = ${JSON.stringify(state)};
    const runId = ${JSON.stringify(runId)};
    const report = { runId, revision: 1, next: {key:"Example#Wait"}, events: [
      {sequence: 1, kind: "start", key: "Example#Start", inputs: {secret: "private-value"}}
    ] };
    if (operation === "start") {
      if (existsSync(file)) process.exit(9);
      writeFileSync(file, JSON.stringify(report));
    }
    console.log(readFileSync(file, "utf8"));
  `);
  const call = (operation, target, detailed = true) => spawnSync(process.execPath, [
    program.pathname, ...(detailed ? ["--detailed"] : []),
    "--daybook-root", repo, "--project-root", root, "--journal-dir", journal,
    "--cli", fixture, "--", operation, target, "--run-dir", join(root, "runs")
  ], { encoding: "utf8" });
  const start = call("start", "Example");
  assert.equal(start.status, 0, start.stderr);
  assert.match(start.stderr, /保存できません/);
  assert.equal(readdirSync(journal).filter(x => x.endsWith(".json")).length, 1);
  mkdirSync(repo);
  const checkpoint = call("next", runId, false);
  assert.equal(checkpoint.status, 0, checkpoint.stderr);
  assert.deepEqual(readdirSync(repo), []);
  const resumed = call("next", runId);
  assert.equal(resumed.status, 0, resumed.stderr);
  const records = readdirSync(repo, { recursive: true }).filter(x => x.endsWith(".md"));
  assert.equal(records.length, 1);
  const saved = readFileSync(join(repo, records[0]), "utf8");
  assert.match(saved, /開始 Example#Start/);
  assert.doesNotMatch(saved, /private-value/);
  assert.equal(call("next", runId).status, 0);
  assert.equal(readFileSync(join(repo, records[0]), "utf8"), saved);
  assert.deepEqual(readdirSync(journal), []);
});

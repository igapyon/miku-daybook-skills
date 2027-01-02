import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync, mkdtempSync, rmSync, readFileSync, readdirSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {tmpdir} from 'node:os';

import {realpathSync} from "node:fs";

const skill = realpathSync(process.env.DAYBOOK_TEST_SKILL || 'skills/igapyon-miku-daybook');
const cli = join(skill, 'scripts/miku-bpmn.mjs');
const root = join(skill, 'references/bpmn');
const models = readdirSync(root, {recursive:true}).filter(file => file.endsWith('.bpmn'));

function run(t, entry, answers) {
  const dir = mkdtempSync(join(tmpdir(), 'daybook-run-'));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  function invoke(...args) {
    return JSON.parse(execFileSync(process.execPath, [cli, 'split-run', ...args, '--run-dir', dir], {cwd:dir, encoding:'utf8'}));
  }
  const file = models.find(file => file.endsWith('/'+entry+'.bpmn'));
  let state = invoke('start', join(root,file), '--definition-root', root, '--work-dir', dir);
  const visited = [];
  while (state.status === 'waiting') {
    const {key, responseId, outputSchema, inputs} = state.next;
    visited.push(key);
    assert.ok(state.next.instruction.trim(), key);
    assert.ok(state.next.source.file.startsWith(root + '/'), key);
    assert.ok(visited.length < 36, key);
    const value = {};
    for (const field of outputSchema?.required ?? []) {
      const allowed = outputSchema.properties[field].enum;
      const choice = answers[key] ?? allowed[0];
      value[field] = Array.isArray(choice) ? choice.shift() : choice;
    }
    if (key === 'ActivitySave#Create') assert.equal(inputs.input.route, 'create');
    if (key === 'ActivitySave#Update') assert.equal(inputs.input.route, 'update');
    state = invoke('respond', state.runId, responseId, '--value', JSON.stringify(value));
  }
  assert.equal(state.status, 'finished');
  return {visited,results:state.results};
}

test('all operation definitions return to the request checkpoint', t => {
  const dispatcher = readFileSync(join(root,'startup-bpmn/DaybookRequest.bpmn'),'utf8');
  for (const file of models) {
    const id = file.split('/').pop().slice(0,-5);
    if (['DaybookRequest','ActivityCapture','ActivitySave'].includes(id)) continue;
    if (id === 'DaybookStartup') {
      for (const route of ['ready','dispatch']) {
        const {visited} = run(t,id,{'DaybookStartup#ClassifyRequest':route});
        assert.equal(visited.at(-1),route === 'ready' ? 'DaybookStartup#Ready' : 'DaybookStartup#Dispatch');
      }
      continue;
    }
    assert.ok(dispatcher.includes('calledElement="'+id+'"'));
    const {visited,results} = run(t,'DaybookRequest',{'DaybookRequest#Classify':id,'ActivityCapture#Assess':'excluded'});
    assert.ok(visited.some(key=>key.startsWith(id+'#')),id);
    assert.deepEqual(visited.slice(-3), ['DaybookRequest#Finish','ActivityCapture#Assess','DaybookRequest#Reply']);
    assert.equal(results.Capture.end,'ActivityCapture#Excluded');
  }
});

test('capture returns distinct outcomes and retries only after reconsideration', t => {
  for (const route of ['defer','empty','recorded','create','update']) {
    const {visited,results} = run(t,'DaybookRequest',{
      'DaybookRequest#Classify':'conversation',
      'ActivityCapture#Assess':route,
      'ActivitySave#Update':['conflict','saved'],
      'ActivitySave#Decide':'update'
    });
    if (route === 'update') {
      assert.deepEqual(visited.slice(-5),['ActivitySave#Update','ActivitySave#Decide','ActivitySave#Update','ActivitySave#Report','DaybookRequest#Reply']);
    } else if (route === 'create') {
      assert.ok(visited.includes('ActivitySave#Create'));
    } else {
      assert.equal(results.Capture.results.Assess.route,route);
      assert.equal(results.Capture.results.Save,undefined);
    }
  }
});

test('alternative decisions reach their intended tasks', t => {
  for (const [id, key, route, task] of [
    ['ActivityHistory','Decide','choose','Choose'],
    ['ActivityHistory','Decide','resume','Resume'],
    ['TaskRegistration','Match','review','Report'],
    ['ScheduleMaintenance','ResolveEvent','report','Report'],
    ['TodoDisposition','Inspect','transfer','Destination'],
    ['TodoDisposition','Inspect','stop','Report']
  ]) {
    const {visited} = run(t,id,{[id+'#'+key]:route});
    assert.ok(visited.includes(id+'#'+task));
    if (['review','report','stop'].includes(route)) {
      assert.ok(!visited.some(key => /#(Save|Update|Destination)$/.test(key)));
    }
  }
  const {visited} = run(t,'ActivityCapture',{
    'ActivityCapture#Assess':'update',
    'ActivitySave#Update':'conflict',
    'ActivitySave#Decide':'skip'
  });
  assert.equal(visited.at(-1),'ActivitySave#Decide');
});

test('operation references resolve in the installed tree', () => {
  const slug = text => text.toLowerCase().replace(/[^a-z0-9 -]/g,'').replaceAll(' ','-');
  const files = ['../../SKILL.md', '../records.md', ...models.map(name => name.replace(/\.bpmn$/,'.md'))];
  const sections = new Set(files.flatMap(file => readFileSync(join(root,file),'utf8').split('\n'))
    .filter(line => /^###+ /.test(line)).map(line => slug(line.replace(/^#+ /,''))));
  for (const file of files) {
    const document = join(root,file);
    const source = readFileSync(document,'utf8');
    assert.doesNotMatch(source, /(?:operations|[\w-]+-workflow)\.md\b/);
    for (const [,label,link] of source.matchAll(/\[([^\]]*)\]\(([^)]+)\)/g)) {
      if (link.startsWith('https:') || link.startsWith('../20261119/')) continue;
      const [path,fragment] = link.split('#');
      const target = path ? resolve(document,'..',path) : document;
      assert.ok(existsSync(target), link);
      if (/^[\w-]+\.md$/.test(label) && path) assert.equal(label, path.split('/').pop(), `${file}: ${link}`);
      if (fragment) {
        if (sections.has(slug(label))) assert.equal(slug(label), fragment, `${file}: ${link}`);
        const headings = readFileSync(target,'utf8').split('\n').filter(line=>line.startsWith('#'));
        assert.ok(headings.some(line=>slug(line.replace(/^#+ /,''))===fragment), link);
      }
    }
  }
});

test('Issue intake visits only the requested remote stages', t => {
  for (const [local, receipt, expected] of [
    ['report', 'report', []],
    ['receipt', 'report', ['IssueIntake#Receipt']],
    ['receipt', 'close', ['IssueIntake#Receipt', 'IssueIntake#Close']]
  ]) {
    const {visited} = run(t, 'IssueIntake', {
      'IssueIntake#Local': local,
      'IssueIntake#Receipt': receipt
    });
    assert.deepEqual(visited, [
      'IssueIntake#Capture', 'IssueIntake#Plan', 'IssueIntake#Local',
      ...expected, 'IssueIntake#Report'
    ]);
  }
});

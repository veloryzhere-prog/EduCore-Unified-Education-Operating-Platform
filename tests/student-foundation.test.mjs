import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('student routes use the Campusly portal shell with role-aware navigation',()=>{
 const shell=read('src/components/study/studio.tsx');
 assert.ok(shell.includes('ec-campusly'));
 assert.ok(shell.includes('className="app"'));
 assert.ok(shell.includes('className="sb ec-cp-workspace-sidebar"'));
 assert.ok(shell.includes('className="tb"'));
 assert.ok(shell.includes('className="ct"'));
 assert.ok(shell.includes('workspaceEntries(organizations,aal)'));
 assert.ok(shell.includes('requiresMfa'));
 assert.ok(shell.includes('Your workspaces'));
 assert.ok(shell.includes('ec-cp-nav-toggle'));
 assert.ok(shell.includes('ec-cp-mobile-links'));
 assert.ok(shell.includes('action={signOut}'));
});

test('Campusly portal styling is scoped, branded and accessible',()=>{
 const css=read('src/app/campusly-student.css');
 const layout=read('src/app/layout.tsx');
 assert.ok(layout.includes("import './campusly-student.css';"));
 assert.ok(layout.indexOf("campusly-student.css")>layout.indexOf("educore-v2.css"));
 for(const selector of ['.ec-campusly .sb','.ec-campusly .tb','.ec-campusly .ct','.ec-campusly .card','.ec-campusly .kpi','.ec-campusly .ec-cp-agenda','.ec-campusly .ec-cp-mini-cal']){
  assert.ok(css.includes(selector),'missing Campusly portal selector: '+selector);
 }
 assert.ok(css.includes('--accent:#8b672f'));
 assert.ok(css.includes('--bg:#f7f5ee'));
 assert.ok(css.includes(':focus-visible'));
 assert.ok(css.includes('prefers-reduced-motion'));
 assert.equal((css.match(/{/g)||[]).length,(css.match(/}/g)||[]).length,'Campusly CSS blocks balance');
 assert.ok(!css.includes('body > *'));
});

test('MIT source notice for the adapted student portal is retained',()=>{
 const license=read('licenses/Campusly-MIT.txt');
 const docs=read('docs/DESIGN-SOURCES.md');
 assert.ok(license.includes('MIT License'));
 assert.ok(license.includes('Copyright (c) 2026 mmrahmanbappi'));
 assert.ok(license.includes('THE SOFTWARE IS PROVIDED "AS IS"'));
 assert.ok(docs.includes('Campusly'));
 assert.ok(docs.includes('MIT'));
});

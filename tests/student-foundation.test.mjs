import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('student routes use one shared Dashboard sidebar component',()=>{
 const shell=read('src/components/study/studio.tsx');
 const sidebar=read('src/features/student/shell/student-shell.tsx');
 const nav=read('src/features/student/shell/student-shell.tsx');
 assert.ok(shell.includes('ec-campusly')&&sidebar.includes('data-ec-student'));
 assert.ok(shell.includes('<StudentShell active={active}'));
 assert.ok(sidebar.includes('className="ec2-header"')&&shell.includes('className="ct"'));
 assert.ok(sidebar.includes('className="ec2-sidebar"'));
 assert.ok(sidebar.includes('studentShellGroups.map')&&sidebar.includes('visibleStudentRoutes(section.id)')&&read('src/features/student/shell/route-manifest.mjs').includes('studentShellRoutes.filter'));
 assert.ok(sidebar.includes('action={signOut}'));
 assert.ok(!shell.includes('YOUR WORKSPACES'));
 assert.ok(nav.includes("aria-current={route?.id===item.id?'page':undefined}"));
 assert.ok(nav.includes('ec2-nav-children')&&!nav.includes('initial=')&&!nav.includes('animate='));
 assert.ok(read('src/features/student/shell/student-shell.tsx').includes('ec2-menu-button')&&read('src/features/student/shell/student-shell.tsx').includes('ec2-mobile-dock'));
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

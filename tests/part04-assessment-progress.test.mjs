import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {examStatus,attemptStatus,averageScore,historyHref} from '../src/lib/study/assessment-state.mjs';
import {monthlyLessonCompletions,knownCompletions,taskSummary} from '../src/lib/study/progress-metrics.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const now=Date.parse('2026-12-29T12:00:00Z');
const exam={opens_at:'2026-12-29T10:00:00Z',closes_at:'2026-12-29T14:00:00Z'};
const active={deadline:'2026-12-29T13:00:00Z',submitted_at:null};
const elapsed={deadline:'2026-12-29T12:00:00Z',submitted_at:null};
test('exam windows and attempt deadlines produce one consistent status',()=>{
 assert.equal(examStatus(exam,null,now),'Available now');
 assert.equal(examStatus(exam,null,Date.parse(exam.opens_at)-1),'Upcoming');
 assert.equal(examStatus(exam,null,Date.parse(exam.closes_at)),'Closed');
 assert.equal(examStatus(exam,active,now),'In progress');
 assert.equal(examStatus(exam,elapsed,now),'Time elapsed');
 assert.equal(attemptStatus(elapsed,now),'Time elapsed');
 assert.equal(examStatus(exam,{...elapsed,submitted_at:'2026-12-29T11:30:00Z'},now),'Attempted');
 assert.equal(examStatus({...exam,closes_at:'bad'},undefined,now),'Unavailable');
 assert.equal(examStatus(exam,{deadline:null},now),'Unavailable');
});
test('average only includes scored submitted records, retains negative scores and no-data state',()=>{
 assert.equal(averageScore([]),null);
 const submitted_at='2026-12-29T11:00:00Z';
 assert.equal(averageScore([{submitted_at,score:-2,max_score:20},{submitted_at,score:14,max_score:20},{submitted_at:null,score:20,max_score:20},{submitted_at,score:null,max_score:20},{submitted_at,score:0,max_score:0}]),30);
 assert.equal(averageScore([{submitted_at,score:-2,max_score:20}]),-10);
});
test('history search survives status changes without parameter injection',()=>{
 const href=historyHref('Time elapsed','Physics & status=Submitted');
 const url=new URL(href,'https://example.invalid');
 assert.equal(url.searchParams.get('status'),'Time elapsed');
 assert.equal(url.searchParams.get('q'),'Physics & status=Submitted');
 assert.equal(historyHref('All attempts',''),'/test-history');
 assert.equal(historyHref('Submitted','',true,'filled'),'/qa/test-history?state=filled&status=Submitted');
});
test('monthly progress is IST-aligned at year boundary and excludes unknown, duplicate and future completions',()=>{
 const now='2026-12-31T19:00:00Z';
 const rows=[{lesson:'a',completedAt:'2026-12-31T18:29:00Z'},{lesson:'a',completedAt:'2026-12-31T18:31:00Z'},{lesson:'b',completedAt:'2026-12-31T18:31:00Z'},{lesson:'c',completedAt:'2027-01-02T00:00:00Z'},{lesson:'unknown',completedAt:'2026-12-29T00:00:00Z'},{lesson:'c',completedAt:'invalid'}];
 const months=monthlyLessonCompletions(rows,['a','b','c'],now);
 assert.equal(months.length,12);
 assert.deepEqual(months.slice(-2).map(({key,count})=>[key,count]),[['2026-12',1],['2027-01',1]]);
 assert.deepEqual([...knownCompletions(['a','a','unknown','b'],['a','b'])],['a','b']);
 assert.deepEqual(taskSummary([{done:true},{done:false}]),{done:1,total:2});
});
test('all published assessment pages share deadline logic and retain server scope',()=>{
 for(const path of ['src/app/tests/page.tsx','src/app/mock-tests/page.tsx','src/app/tests/[testId]/page.tsx','src/app/tests/[testId]/instructions/page.tsx']){
  const source=read(path);assert.ok(source.includes('examStatus('));assert.ok(source.includes("eq('user_id',user.id)"));assert.ok(source.includes('Finalize attempt'));assert.ok(source.includes("eq('published',true)"));
 }
 assert.ok(read('src/app/tests/page.tsx').includes('const exams=pageError?[]'));
 const history=read('src/components/study/student-test-history.tsx');assert.ok(history.includes('active="test-history"'));assert.ok(history.includes('statusHref(filter)'));
});
test('student progress distinguishes records unavailable from empty and uses account source status',()=>{
 const view=read('src/components/study/student-progress.tsx');
 for(const source of ['progress','tasks','courses'])assert.ok(view.includes('data.sources?.'+source));
 assert.ok(view.includes('Self-study progress unavailable.'));
 assert.ok(view.includes('Planner records unavailable'));
 assert.ok(view.includes('Course records unavailable.'));
 assert.ok(view.includes('monthlyLessonCompletions'));
 assert.ok(!view.includes('<main'));
});
test('legacy sample storage is preserved but production practice uses the authenticated bank',()=>{
 const hub=read('src/components/study/student-practice-hub.tsx'),bank=read('src/app/question-bank/page.tsx'),local=read('src/lib/academic-local.ts');
 assert.ok(hub.includes('/question-bank?mode=custom'));assert.ok(hub.includes('Timed sample assessments'));assert.ok(bank.includes('PracticePage')&&bank.includes('mode="bank"'));assert.ok(!bank.includes('DemoPage'));assert.ok(local.includes('writeLocal(keys.saved,next)?next:old'));assert.ok(local.includes('correct:isCorrect(q,r.answer)'));
});
test('preview fixtures are gated in production',()=>{
 for(const path of ['src/app/qa/test-history/page.tsx','src/app/qa/student-progress/page.tsx'])assert.ok(read(path).includes("process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1'"));
});

test('live exam UI preserves pending selections and blocks edits for invalid or elapsed timing',()=>{
 const cbt=read('src/components/academic/cbt.tsx');
 assert.ok(cbt.includes('draftChoices[next.id]??current[next.id]'));
 assert.ok(cbt.includes('seconds===0||timingUnavailable'));
 assert.ok(cbt.includes('Date.parse(deadline)<=Date.now()'));
 assert.ok(cbt.includes('key={item.id} disabled={busy}'));
 const routes=read('src/lib/route-policy.mjs');
 assert.ok(routes.includes("'/performance','/analysis','/reports'"));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('D005 Practice Center uses authenticated data while retaining isolated legacy QA',()=>{
 const route=read('src/app/practice/page.tsx');
 const hub=read('src/components/study/student-practice-hub.tsx');
 const local=read('src/lib/academic-local.ts');
 const shell=read('src/components/study/studio.tsx');
 assert.ok(shell.includes("process.env.EDUCORE_PLAYWRIGHT_PREVIEW==='1'")&&shell.includes('const workspace=allowPreview?'));
 const qa=read('src/app/qa/practice/page.tsx');
 assert.ok(route.includes('PracticePage')&&route.includes('mode="hub"'));assert.ok(read('src/features/student/practice/page.tsx').includes('await Promise.all([access(),searchParams])'));assert.ok(read('src/features/student/practice/data.ts').includes("from('ec_practice_items')"));
 for(const href of ['/question-bank','/dpp','/pyqs','/flashcards','/mistakes','/saved-questions','/formula-sheets','/revision','/ncert','/tests'])assert.ok(hub.includes(href),'missing P2 destination '+href);
 assert.ok(hub.includes('practiceHistory()')&&hub.includes('savedQuestions()')&&hub.includes('mistakes()'));
 assert.ok(local.includes('writeLocal(keys.practice')&&local.includes('writeLocal(keys.saved'));
 assert.ok(hub.includes('On this device')&&hub.includes('NOT PAST PAPERS')===false);
 assert.ok(qa.includes("process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1'")&&qa.includes('preview'));
});

test('P2 practice sessions check, explain, score, finish and retry missed questions',()=>{
 const library=read('src/components/study/academic-library.tsx');
 const start=library.indexOf('type CheckedPracticeResponse');
 const end=library.indexOf('export function QuestionBank',start);
 const session=library.slice(start,end);
 assert.ok(session.includes('recordPractice(question,answer)'));
 assert.ok(session.includes('toggleSaved(question.id)'));
 assert.ok(session.includes('isCorrect(question,answer)'));
 assert.ok(session.includes('question.explanation'));
 assert.ok(session.includes('const missed=sessionItems.filter'));
 assert.ok(session.includes('function retryWrong()')&&session.includes('setSessionItems(missed)'));
 assert.ok(session.includes('function restartSet()')&&session.includes('setSessionItems(items)'));
 assert.ok(session.includes('setFinished(true)'));
 assert.ok(session.includes('UNANSWERED')&&session.includes('ACCURACY'));
 assert.ok(session.includes('not an institution-issued result'));
 assert.ok(!session.includes('ec_exam_attempts')&&!session.includes('scoreExam'));
});

test('P2 Question Bank filters sample questions and keeps answer keys out of published-exam reads',()=>{
 const library=read('src/components/study/academic-library.tsx');
 const bank=library.slice(library.indexOf('export function QuestionBank'),library.indexOf('export function RevisionTools'));
 const demo=read('src/lib/academic-demo.ts');
 const tests=read('src/app/tests/page.tsx');
 assert.ok(bank.includes('subject')&&bank.includes('difficulty')&&bank.includes('chapter')&&bank.includes('query'));
 assert.ok(bank.includes('[5,10,20,30]')&&bank.includes('filtered.slice(0,count)'));
 assert.ok(bank.includes('Original EduCore sample academic questions; practice history is stored on this device.'));
 assert.ok(bank.includes('Your most recent incorrect answers from original EduCore sample practice'));
 assert.ok(bank.includes('Questions you saved from the original EduCore sample bank'));
 assert.ok(demo.includes('Original, small front-end demonstration bank'));
 assert.ok(tests.includes("from('ec_exams')")&&tests.includes(".eq('published',true)"));
 assert.ok(tests.includes("from('ec_exam_attempts')")&&tests.includes(".eq('user_id',user.id)"));
 assert.ok(!tests.includes("from('ec_questions')"));
});

test('P2 Test History is based on the signed-in account and only displays recorded score fields',()=>{
 const page=read('src/app/test-history/page.tsx');
 const view=read('src/components/study/student-test-history.tsx');
 assert.ok(page.includes("from('ec_exam_attempts')"));
 assert.ok(page.includes(".eq('user_id',user.id)"));
 assert.ok(page.includes("from('ec_exams')")&&page.includes(".in('id',examIds)"));
 assert.ok(view.includes('score:number|null')&&view.includes('max_score:number|null'));
 assert.ok(view.includes('item.score')&&view.includes('item.max_score'));
 assert.ok(view.includes("href={'/tests/'+item.exam_id+'/result'}"));
 assert.ok(view.includes('No exam attempts yet'));
 assert.ok(!page.includes("redirect('/tests?status=Attempted')"));
 assert.ok(view.includes('no scores have been estimated')&&view.includes("pageError"));
 assert.ok(read('src/app/qa/test-history/page.tsx').includes("process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1'"));
});

test('P2 live CBT review marks persist per attempt while answers remain server-saved',()=>{
 const cbt=read('src/components/academic/cbt.tsx');
 const actions=read('src/app/tests/actions.ts');
 assert.ok(cbt.includes("educore:exam-ui:v1:")&&cbt.includes('+attempt'));
 assert.ok(cbt.includes('readLocal<')&&cbt.includes('writeLocal(reviewStateKey'));
 assert.ok(cbt.includes('validIds.has(id)'));
 assert.ok(cbt.includes('This choice is not saved yet'));
 assert.ok(cbt.includes('seconds<=300')&&cbt.includes('Time expired'));
 assert.ok(cbt.includes('saveResponse(attempt,q.id,value)'));
 assert.ok(actions.includes("rpc('ec_answer_exam'")&&actions.includes("rpc('ec_clear_exam_answer'"));
 assert.ok(actions.includes("rpc('ec_submit_exam'")&&actions.includes("eq('user_id',user.id)"));
});

test('P2 practice and revision destinations select their exact item inside the Practice group',()=>{
 const navigation=read('src/components/study/student-navigation.ts');
 const expected=[['question-bank','question-bank'],['flashcards','flashcards'],['mistakes','mistakes'],['saved-questions','saved-questions'],['formula-sheets','formula-sheets'],['revision','revision'],['dpp','dpp']];
 for(const [route,active] of expected){
  const page=read('src/app/'+route+'/page.tsx');
  const modes={'question-bank':'bank',flashcards:'flashcards',mistakes:'mistakes','saved-questions':'saved',dpp:'dpp'};
  if(modes[route]){assert.ok(page.includes('mode="'+modes[route]+'"'));const contracts=read('src/features/student/practice/contracts.mjs');assert.ok(contracts.includes(modes[route]+":'/"+active+"'"));assert.ok(read('src/features/student/practice/page.tsx').includes('practicePaths[mode'));}else assert.ok(page.includes('active="'+active+'"'));
 }
 assert.ok(navigation.includes("flashcards:'flashcards'"));
 assert.ok(navigation.includes("'formula-sheets':'formulas'"));
 assert.ok(navigation.includes("'saved-questions':'savedQuestions'"));
 assert.ok(navigation.includes("mistakes:'mistakes'")&&navigation.includes("revision:'revision'"));
 assert.ok(navigation.includes("'dpp':'dpp'")&&navigation.includes("pyqs:'previousYear'"));
});
test('P2 revision tools preserve local learned state and distinguish official NCERT links',()=>{
 const library=read('src/components/study/academic-library.tsx');
 const tools=library.slice(library.indexOf('export function RevisionTools'));
 assert.ok(tools.includes("writeLocal(keys.cards,next)"));
 assert.ok(tools.includes("aria-pressed={known.includes(card.id)}"));
 assert.ok(tools.includes("aria-expanded={flip}"));
 assert.ok(tools.includes("https://ncert.nic.in/textbook.php"));
 assert.ok(tools.includes('OFFICIAL PUBLISHER SOURCE'));
 assert.ok(tools.includes('Original EduCore formula summaries'));
 assert.ok(tools.includes('stored locally in this browser on this device'));
});

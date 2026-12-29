'use client';
import {useEffect,useState,useRef} from 'react';
import Link from 'next/link';
import {Bookmark,Bell} from 'lucide-react';
import {MathText} from './lesson-content';
import {saveResponse,submitTest} from '@/app/tests/actions';
import {ActionButton} from './action-button';
import {readLocal,writeLocal} from '@/lib/student-local';
export type CbtQuestion={id:string;prompt:string;options:string[];points:number};
type PaletteFilter='all'|'review'|'unanswered';
export function Cbt({exam,attempt,title,questions,initialAnswers,deadline,negative}:{exam:string;attempt:string;title:string;questions:CbtQuestion[];initialAnswers:Record<string,number>;deadline:string;negative:number}){
 const [index,setIndex]=useState(0);
 const [answers,setAnswers]=useState(initialAnswers);
 const [draftChoices,setDraftChoices]=useState<Record<string,number>>({});
 const [choice,setChoice]=useState<number|null>(initialAnswers[questions[0]?.id]??null);
 const [review,setReview]=useState<string[]>([]);
 const [visited,setVisited]=useState<string[]>(questions[0]?[questions[0].id]:[]);
 const [reviewLoadedKey,setReviewLoadedKey]=useState<string|null>(null);
 const reviewStateKey='educore:exam-ui:v1:'+attempt;
 const [seconds,setSeconds]=useState<number|null>(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [confirm,setConfirm]=useState(false);
 const [paletteFilter,setPaletteFilter]=useState<PaletteFilter>('all');
 const locked=useRef(false);
 const q=questions[index];
 useEffect(()=>{
  const stored=readLocal<{review?:string[];visited?:string[]}>(reviewStateKey,{});
  const validIds=new Set(questions.map(item=>item.id));
  setReview(Array.isArray(stored.review)?stored.review.filter(id=>validIds.has(id)):[]);
  setVisited(Array.isArray(stored.visited)?stored.visited.filter(id=>validIds.has(id)):(questions[0]?[questions[0].id]:[]));
  setReviewLoadedKey(reviewStateKey);
 },[reviewStateKey,questions]);
 useEffect(()=>{
  if(reviewLoadedKey===reviewStateKey)writeLocal(reviewStateKey,{review,visited});
 },[reviewStateKey,review,visited,reviewLoadedKey]);
 useEffect(()=>{
  const stamp=Date.parse(deadline);if(!Number.isFinite(stamp)){setSeconds(null);return;}
  const tick=()=>setSeconds(Math.max(0,Math.ceil((stamp-Date.now())/1000)));
  tick();const timer=window.setInterval(tick,1000);return()=>window.clearInterval(timer);
 },[deadline]);
 const timingUnavailable=!Number.isFinite(Date.parse(deadline));
 const expired=seconds===0||timingUnavailable;
 const urgent=seconds!==null&&seconds>0&&seconds<=300;
 const unsaved=!!q&&choice!==(answers[q.id]??null);
 function go(i:number,current=answers){
  const next=questions[i];if(!next)return;
  setIndex(i);setChoice(draftChoices[next.id]??current[next.id]??null);setVisited(v=>v.includes(next.id)?v:[...v,next.id]);setError('');
 }
 async function save(mark=false,clear=false){
  if(!q||locked.current||expired||Date.parse(deadline)<=Date.now())return;
  if(choice===null&&!clear){setError('Select an answer or use Clear response.');return}
  locked.current=true;setBusy(true);setError('');
  try{
   const value=clear?null:choice;const result=await saveResponse(attempt,q.id,value);
   if(!result.ok){setError('Response not saved. Check your connection or exam deadline.');return}
   const next={...answers};if(value===null)delete next[q.id];else next[q.id]=value;
   setAnswers(next);setChoice(value);
   setDraftChoices(current=>{const updated={...current};delete updated[q.id];return updated});
   if(mark)setReview(old=>Array.from(new Set([...old,q.id])));
   if(!clear&&index<questions.length-1)go(index+1,next);
  }catch{setError('Unable to save. Try again.')}
  finally{locked.current=false;setBusy(false)}
 }
 function toggleReview(){
  if(!q)return;
  setReview(old=>old.includes(q.id)?old.filter(id=>id!==q.id):[...old,q.id]);
 }
 function firstMatching(filter:PaletteFilter){
  setPaletteFilter(filter);
  const candidate=questions.findIndex(item=>filter==='review'?review.includes(item.id):filter==='unanswered'?!Object.hasOwn(answers,item.id):true);
  if(candidate>=0)go(candidate);
 }
 if(!q)return <main id="main" className="ed-cbt-page"><div className="ed-cbt-empty">No questions in this attempt.</div></main>;
 const answered=questions.filter(item=>Object.hasOwn(answers,item.id)).length;
 const percent=questions.length?Math.round(answered/questions.length*100):0;
 const timerText=seconds===null?'--:--':Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 const visible=questions.map((item,i)=>({item,i})).filter(({item})=>paletteFilter==='all'||(paletteFilter==='review'?review.includes(item.id):!Object.hasOwn(answers,item.id)));
 return <div className="ed-cbt-page">
  <header className="ed-cbt-nav">
   <Link href="/home" className="ed-cbt-brand"><span>◧</span> EDUCORE</Link>
   <nav className="ed-cbt-menu" aria-label="Student tools">
    <Link href="/tests" aria-current="page">Assessment</Link><Link href="/test-history">My attempts</Link><Link href="/help">Help & support</Link>
   </nav>
   <div className="ed-cbt-user"><Link href="/notifications" aria-label="Notifications"><Bell size={17}/></Link><Link href="/profile">Student</Link></div>
  </header>
  <section className="ed-cbt-summary" aria-label="Exam summary">
   <div><small>Exam Type</small><strong>Online Test</strong></div>
   <div><small>Assessment</small><strong>{title}</strong></div>
   <div><small>Completed ({answered}/{questions.length})</small><div className="ed-cbt-progress"><div><i style={{width:percent+'%'}}/></div><strong>{percent}%</strong></div></div>
   <button className="ed-cbt-submit" type="button" disabled={busy} onClick={()=>setConfirm(true)}>Submit Answer</button>
  </section>
  <main id="main" className="ed-cbt-grid">
   <section className="ed-cbt-paper">
    <div className="ed-cbt-question-top"><span className="ed-cbt-q-pill">Question: {index+1}</span><button type="button" className="ed-cbt-bookmark" disabled={busy} aria-pressed={review.includes(q.id)} aria-label={review.includes(q.id)?'Remove bookmark':'Bookmark question'} onClick={toggleReview}><Bookmark size={19} fill={review.includes(q.id)?'currentColor':'none'}/></button></div>
    <h2><MathText text={q.prompt}/></h2>
    <div className="ed-cbt-options">{q.options.map((option,i)=><label key={i} className={choice===i?'chosen':''}><span>{String.fromCharCode(65+i)}</span><span><MathText text={option}/></span><input type="radio" name="response" checked={choice===i} disabled={busy||expired} onChange={()=>{setChoice(i);setDraftChoices(current=>({...current,[q.id]:i}))}}/></label>)}</div>
    {error&&<p role="alert" className="ed-cbt-error">{error}</p>}
    {expired&&<p role="status" className="ed-cbt-error">{timingUnavailable?'Exam timing is unavailable. Answer changes are disabled. Refresh or contact support.':'Time is up. Saved answers will be graded. Submit to finish your attempt.'}</p>}
    {unsaved&&!expired&&<p role="status" className="ed-cbt-unsaved">This choice is not saved yet. Save answer before leaving this question.</p>}
    <div className="ed-cbt-bottom-nav">
     <button type="button" disabled={busy||index===0} onClick={()=>go(0)}>First</button>
     <button type="button" disabled={busy||index===0} onClick={()=>go(index-1)}>Back</button>
     <button type="button" className="active" aria-current="step">{index+1} / {questions.length}</button>
     <button type="button" disabled={busy||index===questions.length-1} onClick={()=>go(index+1)}>Next</button>
     <button type="button" disabled={busy||index===questions.length-1} onClick={()=>go(questions.length-1)}>Last</button>
    </div>
    <div className="ed-cbt-bottom-nav">
     <button type="button" disabled={busy||expired||choice===null} onClick={()=>void save()}>{busy?'Saving…':'Save answer'}</button>
     <button type="button" disabled={busy||expired} onClick={()=>void save(false,true)}>Clear response</button>
     <button type="button" disabled={busy||expired} onClick={()=>{setReview(old=>old.includes(q.id)?old:[...old,q.id]);if(index<questions.length-1)go(index+1)}}>Mark for revision</button>
    </div>
    <small className="ed-cbt-small-note">Only saved responses count towards your result. Unsaved choices are not submitted. Marks for review and visited states are saved in this browser on this device.</small>
   </section>
   <aside className="ed-cbt-side">
    <section className={'ed-cbt-timer-card'+(urgent?' urgent':'')+(expired?' expired':'')}><div className="ed-cbt-clock" role="timer" aria-label={'Time remaining '+timerText}><strong>{timerText}</strong></div><p>{timingUnavailable?'Timing unavailable':expired?'Time expired':urgent?'Less than five minutes':'Time remaining'}</p></section>
    <section className="ed-cbt-tools-card">
     <button type="button" disabled={busy} className={paletteFilter==='review'?'active':''} onClick={()=>firstMatching('review')}>View Bookmarked ({review.length})</button>
     <button type="button" disabled={busy} className={paletteFilter==='unanswered'?'active':''} onClick={()=>firstMatching('unanswered')}>View Unanswered ({questions.length-answered})</button>
     <button type="button" disabled={busy} className={paletteFilter==='all'?'active':''} onClick={()=>firstMatching('all')}>All Questions</button>
     <div className="ed-cbt-palette">{visible.map(({item,i})=><button type="button" key={item.id} disabled={busy} aria-current={index===i?'step':undefined} aria-label={'Question '+(i+1)} className={review.includes(item.id)?'review':item.id===q.id&&unsaved?'unsaved':Object.hasOwn(answers,item.id)?'answered':visited.includes(item.id)?'visited':''} onClick={()=>go(i)}>{i+1}</button>)}</div>
     <div className="ed-cbt-legend"><span>Green · Answered</span><span>Purple · Bookmarked</span><span>Amber · Visited</span><span>White · Not visited</span></div>
     {confirm?<form action={submitTest} className="ed-cbt-confirm"><p>Submit {answered} saved responses? Any unsaved choices will not be counted.</p><input type="hidden" name="exam" value={exam}/><input type="hidden" name="attempt" value={attempt}/><ActionButton className="ed-cbt-submit" pending="Submitting…">Confirm submission</ActionButton><button type="button" onClick={()=>setConfirm(false)}>Continue test</button></form>:<button type="button" onClick={()=>setConfirm(true)}>Submit test</button>}
    </section>
   </aside>
  </main>
 </div>;
}

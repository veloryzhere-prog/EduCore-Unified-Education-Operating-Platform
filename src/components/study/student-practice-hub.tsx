'use client';

import Link from 'next/link';
import {useEffect,useMemo,useState} from 'react';
import {
 Activity,ArrowRight,BookOpen,Bookmark,BrainCircuit,Calculator,CheckCircle2,
 ClipboardList,FileText,Layers,Lightbulb,RotateCcw,Search,Target,TrendingUp
} from 'lucide-react';
import {lessons} from '@/lib/study/lessons.mjs';
import {questions,subjects,exams} from '@/lib/academic-demo';
import {mistakes,practiceHistory,savedQuestions} from '@/lib/academic-local';

type Module={
 title:string;
 description:string;
 href:string;
 group:'Practice'|'Revision'|'Reference';
 tag:string;
 icon:typeof BookOpen;
 count:string;
};

const modules:Module[]=[
 {title:'Question bank',description:'Build a focused set by subject, chapter and difficulty.',href:'/question-bank',group:'Practice',tag:'BUILD A SET',icon:Search,count:'FILTERABLE QUESTIONS'},
 {title:'Daily practice',description:'Work through chapter-sized practice sets at your own pace.',href:'/dpp',group:'Practice',tag:'CHAPTER BASED',icon:ClipboardList,count:'CHAPTER PRACTICE'},
 {title:'Previous-year papers',description:'Find institution-published papers and exam resources when your batch has access to them.',href:'/pyqs',group:'Practice',tag:'PUBLISHED RESOURCES',icon:FileText,count:'INSTITUTION UPLOADS'},
 {title:'Custom practice',description:'Choose how many questions to attempt and start a focused session.',href:'/question-bank?mode=custom',group:'Practice',tag:'YOUR SESSION',icon:Target,count:'5 · 10 · 20 · 30 QUESTIONS'},
 {title:'Flashcards',description:'Recall a concept, reveal the answer and mark what you know.',href:'/flashcards',group:'Revision',tag:'ACTIVE RECALL',icon:BrainCircuit,count:'SAMPLE DECKS'},
 {title:'Mistake notebook',description:'Revisit questions you most recently answered incorrectly.',href:'/mistakes',group:'Revision',tag:'REVIEW QUEUE',icon:RotateCcw,count:'YOUR RECENT MISTAKES'},
 {title:'Saved questions',description:'Keep useful questions together for a later review session.',href:'/saved-questions',group:'Revision',tag:'BOOKMARKS',icon:Bookmark,count:'SAVED ON THIS DEVICE'},
 {title:'Formula sheets',description:'Scan concise formula summaries by subject and chapter.',href:'/formula-sheets',group:'Reference',tag:'QUICK REFERENCE',icon:Calculator,count:'FORMULA COLLECTION'},
 {title:'Revision',description:'Move between flashcards, formulas, mistakes and your saved list.',href:'/revision',group:'Revision',tag:'STUDY ROUTINE',icon:Layers,count:'REVISION TOOLS'},
 {title:'NCERT resources',description:'Open the official NCERT textbook portal and companion notes.',href:'/ncert',group:'Reference',tag:'OFFICIAL SOURCE',icon:BookOpen,count:'NCERT PORTAL'}
];

type Snapshot={attempts:number;correct:number;accuracy:number|null;saved:number;mistakes:number};
function readSnapshot():Snapshot{
 const records=practiceHistory();
 const correct=records.filter(item=>item.correct).length;
 return {
  attempts:records.length,
  correct,
  accuracy:records.length?Math.round(correct/records.length*100):null,
  saved:savedQuestions().length,
  mistakes:mistakes().length
 };
}

export function StudentPracticeHub(){
 const [snapshot,setSnapshot]=useState<Snapshot|null>(null);
 const [query,setQuery]=useState('');
 const [group,setGroup]=useState<'All'|'Practice'|'Revision'|'Reference'>('All');
 useEffect(()=>{
  const refresh=()=>setSnapshot(readSnapshot());
  refresh();
  window.addEventListener('storage',refresh);
  window.addEventListener('focus',refresh);
  return()=>{window.removeEventListener('storage',refresh);window.removeEventListener('focus',refresh)};
 },[]);
 const filtered=useMemo(()=>modules.filter(item=>
  (group==='All'||item.group===group)&&
  (item.title+' '+item.description+' '+item.tag).toLowerCase().includes(query.trim().toLowerCase())
 ),[group,query]);
 const practiceCount=questions.length;
 const lessonCount=lessons.length;
 const subjectCounts=subjects.map(name=>({name,count:questions.filter(item=>item.subject===name).length}));
 return <div className="ec-campusly-page ec-p2-practice" data-p2-ready={snapshot!==null?"true":"false"}>
  <header className="ec-p2-practice-head">
   <div><span className="ec-p2-kicker">PRACTICE / BUILD YOUR UNDERSTANDING</span><h1>Practice & revision</h1><p>Choose a focused mode, check what you understand and keep the next useful thing close.</p></div>
   <Link className="ec-p2-head-link" href="/tests"><ClipboardList size={16}/> Published tests <ArrowRight size={14}/></Link>
  </header>

  <section className="ec-p2-practice-hero">
   <div className="ec-p2-practice-hero-copy">
    <span className="ec-p2-hero-label"><Lightbulb size={15}/> YOUR NEXT STUDY SESSION</span>
    <h2>Make every question<br/><em>count.</em></h2>
    <p>Start with one topic, learn from each answer and return to the questions that need another look.</p>
    <div className="ec-p2-practice-hero-actions">
     <Link href="/question-bank" className="ec-p2-primary-action">Open question bank <ArrowRight size={15}/></Link>
     <Link href="/dpp" className="ec-p2-secondary-action">Choose a chapter</Link>
    </div>
   </div>
   <div className="ec-p2-practice-hero-art" aria-hidden="true">
    <div className="ec-p2-orbit ec-p2-orbit-one"/>
    <div className="ec-p2-orbit ec-p2-orbit-two"/>
    <div className="ec-p2-practice-hero-mark"><Target size={42}/><span>FOCUS</span></div>
    <span className="ec-p2-float-card ec-p2-float-one"><CheckCircle2 size={15}/> Check understanding</span>
    <span className="ec-p2-float-card ec-p2-float-two"><RotateCcw size={15}/> Review & repeat</span>
   </div>
   
  </section>

  <section className="ec-p2-practice-stats" aria-label="Your practice activity">
   <article><span className="ec-p2-stat-icon"><Activity size={17}/></span><div><small>ANSWERS CHECKED</small><strong>{snapshot? snapshot.attempts:'—'}</strong><em>On this device</em></div></article>
   <article><span className="ec-p2-stat-icon"><TrendingUp size={17}/></span><div><small>PRACTICE ACCURACY</small><strong>{snapshot?.accuracy===null||snapshot===null?'—':snapshot.accuracy+'%'}</strong><em>From recorded sample practice</em></div></article>
   <article><span className="ec-p2-stat-icon"><RotateCcw size={17}/></span><div><small>TO REVISIT</small><strong>{snapshot?snapshot.mistakes:'—'}</strong><em>Most recent incorrect answers</em></div></article>
   <article><span className="ec-p2-stat-icon"><Bookmark size={17}/></span><div><small>SAVED QUESTIONS</small><strong>{snapshot?snapshot.saved:'—'}</strong><em>Saved on this device</em></div></article>
  </section>

  <div className="ec-p2-practice-section-head"><div><span className="ec-p2-kicker">CHOOSE YOUR METHOD</span><h2>Find the right way to practise</h2><p>Each tool has a different purpose. Start with the activity that fits your next study step.</p></div><span className="ec-p2-content-count">{practiceCount} SAMPLE QUESTIONS · {lessonCount} CHAPTERS</span></div>

  <section className="ec-p2-practice-browser">
   <div className="ec-p2-practice-tools">
    <label className="ec-p2-practice-search"><Search size={17}/><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search a tool or learning activity" aria-label="Search practice tools"/>{query&&<button type="button" onClick={()=>setQuery('')} aria-label="Clear search">×</button>}</label>
    <div className="ec-p2-practice-filters" role="group" aria-label="Filter practice tools">{(['All','Practice','Revision','Reference'] as const).map(item=><button type="button" key={item} aria-pressed={group===item} className={group===item?'active':''} onClick={()=>setGroup(item)}>{item}</button>)}</div>
   </div>
   <div className="ec-p2-practice-grid">
    {filtered.map(item=>{const Icon=item.icon;return <article className={'ec-p2-practice-card group-'+item.group.toLowerCase()} key={item.title}>
     <div className="ec-p2-practice-card-top"><span className="ec-p2-practice-card-icon"><Icon size={19}/></span></div>
     <span className="ec-p2-practice-tag">{item.tag}</span>
     <h3>{item.title}</h3><p>{item.description}</p>
     <div className="ec-p2-practice-card-foot"><small>{item.count}</small><Link href={item.href} aria-label={'Open '+item.title}><ArrowRight size={17}/></Link></div>
    </article>})}
   </div>
   {filtered.length===0&&<div className="ec-p2-practice-empty" role="status"><Search size={23}/><strong>No tools match this search.</strong><p>Try a different term or clear your filters.</p><button type="button" onClick={()=>{setQuery('');setGroup('All')}}>Clear filters</button></div>}
  </section>

  <section className="ec-p4-sample-tests" aria-labelledby="sample-tests-title"><div className="ec-p2-practice-section-head"><div><h2 id="sample-tests-title">Timed sample assessments</h2><p>Original self-study tests. Results and unfinished attempts are saved on this device, not in your institution record.</p></div><Link href="/performance" className="ec-p2-head-link">Device performance <ArrowRight size={15}/></Link></div><div className="ec-p4-sample-grid">{exams.map(exam=><article key={exam.id}><ClipboardList size={24}/><h3>{exam.title}</h3><p>{exam.minutes} min · {exam.questionIds.length} questions</p><Link href={'/tests/'+exam.id} className="ec-p3-action">View sample test <ArrowRight size={15}/></Link></article>)}</div></section>
  <section className="ec-p2-practice-bottom">
   <div><span className="ec-p2-kicker">SAMPLE CONTENT NOTE</span><h2>Practice honestly. Improve steadily.</h2><p>The current question sets are original EduCore samples. They are not official previous-year papers or publisher-synced institutional question banks. Your saved questions, flashcard progress and practice history are stored in this browser on this device.</p></div>
   <div className="ec-p2-subject-summary"><span>QUESTION DISTRIBUTION</span>{subjectCounts.map(item=><div key={item.name}><span>{item.name}</span><strong>{item.count}</strong></div>)}</div>
  </section>
 </div>;
}

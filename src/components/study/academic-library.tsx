'use client';
import {useEffect,useState} from 'react';import Link from 'next/link';import {BookOpen,FileText,Bookmark,ClipboardList,Layers,Search,ChevronRight,CheckCircle2,Download,ArrowRight,ArrowUpRight,GraduationCap,Sparkles,CalendarDays,RotateCcw,Target} from 'lucide-react';
import {lessons} from '@/lib/study/lessons.mjs';import {books,questions,subjects,formulaSheets,flashcards,getQuestion,isCorrect,type Question} from '@/lib/academic-demo';import {savedQuestions,toggleSaved,recordPractice,mistakes,markRead,readIds,keys} from '@/lib/academic-local';import {readLocal,writeLocal} from '@/lib/student-local';import {PageHeading,Surface,ActionLink,EmptyState} from './design';
import {categories,price,type BatchListing} from '@/lib/academic/batch-catalog';
const bookCoverImages:Record<string,string>={Physics:'https://images.unsplash.com/photo-1741699428220-65f37f3fbbcb?auto=format&fit=crop&w=1000&q=82',Chemistry:'https://images.unsplash.com/photo-1778735940467-1335c201966d?auto=format&fit=crop&w=1000&q=82',Mathematics:'https://images.unsplash.com/photo-1756032433560-56547efed550?auto=format&fit=crop&w=1000&q=82',Biology:'https://images.unsplash.com/photo-1741699428220-65f37f3fbbcb?auto=format&fit=crop&w=1000&q=82','Study skills':'https://images.unsplash.com/photo-1756032433560-56547efed550?auto=format&fit=crop&w=1000&q=82'};
const tools=[['Digital books','/books','Subject-wise reading'],['Notes','/notes','Chapter notes and downloads'],['PYQ-style practice','/py','Original exam-style questions'],['Daily practice','/dpp','Chapter practice sets'],['Question bank','/question-bank','Filter by topic and difficulty'],['Formula sheets','/formula-sheets','Quick reference'],['Flashcards','/flashcards','Active recall'],['NCERT resources','/ncert','Official textbook links'],['Revision','/revision','Review weak topics'],['Saved questions','/saved-questions','Your bookmarks'],['Mistake notebook','/mistakes','Retry incorrect questions'],['Custom practice','/practice','Build a practice session']] as const;
export function AcademicHub({initialQuery=''}:{initialQuery?:string}={}){
 const [query,Q]=useState(initialQuery);
 useEffect(()=>Q(initialQuery),[initialQuery]);
 const [subject,S]=useState('All');
 const [showChapters,C]=useState(false);
 const filtered=books.filter(book=>(subject==='All'||book.subject===subject)&&(!query||(book.title+' '+book.subject).toLowerCase().includes(query.toLowerCase())));
 const featuredBook=filtered[0]||books[0];
 return <div className="ed-library-page ed-library-v2">
  <header className="ed-library-topline">
   <div><span className="ed-library-kicker">YOUR KNOWLEDGE SPACE</span><h1>Digital library</h1><p>A considered collection of books, notes and resources for every stage of learning.</p></div>
   <span className="ed-library-collection-count"><BookOpen size={15}/>{books.length} collections</span>
  </header>
  <section className="ed-library-hero">
   <div className="ed-library-hero-copy">
    <span className="ed-library-hero-label"><Sparkles size={14}/> LEARN AT YOUR OWN PACE</span>
    <h2>Make room for<br/><em>new ideas.</em></h2>
    <p>Find a subject, open a chapter and keep the useful things close.</p>
    <label className="ed-library-search"><Search size={18}/><input type="search" value={query} onChange={e=>Q(e.target.value)} placeholder="Search books, subjects or topics" aria-label="Search books, subjects or topics"/><kbd>↵</kbd></label>
    <div className="ed-library-hero-subjects" aria-label="Popular subjects">{subjects.slice(0,4).map(item=><button type="button" key={item} className={subject===item?'active':''} onClick={()=>S(subject===item?'All':item)}>{item}</button>)}</div>
   </div>
   {featuredBook?<Link href={'/books/'+featuredBook.id} className="ed-library-featured-book">
    <span className="ed-library-featured-badge">FEATURED COLLECTION</span>
    <span className="ed-library-featured-cover" style={{backgroundColor:featuredBook.color,backgroundImage:'linear-gradient(180deg,rgba(19,31,28,.02),rgba(19,31,28,.72)),url('+(bookCoverImages[featuredBook.subject]||bookCoverImages.Physics)+')'}}><small>EDUCORE STUDY MODULE</small><strong>{featuredBook.title}</strong><em>{featuredBook.subject}</em></span>
    <span className="ed-library-featured-foot"><span><strong>{featuredBook.title}</strong><small>{featuredBook.lessons.length} chapters to explore</small></span><span className="ed-library-featured-arrow"><ArrowUpRight size={18}/></span></span>
   </Link>:<div className="ed-library-featured-book ed-library-featured-empty"><GraduationCap size={36}/><strong>Your next idea starts here.</strong><span>Explore subject collections below.</span></div>}
   <span className="ed-library-hero-orbit" aria-hidden="true"/>
  </section>

  <div className="ed-library-toolbar">
   <div><span className="ed-library-kicker">BROWSE BY SUBJECT</span><h2>Explore your collection</h2></div>
   <label>Chapter preview <select value={showChapters?'chapters':'cover'} onChange={e=>C(e.target.value==='chapters')}><option value="cover">Cover only</option><option value="chapters">Show chapters</option></select></label>
  </div>
  <div className="ed-library-layout">
   <aside className="ed-library-filters">
    <section><div className="ed-library-filter-title"><strong>Collection</strong><ChevronRight size={14}/></div><button type="button" className={subject==='All'?'active':''} onClick={()=>S('All')}>All titles <span>{books.length}</span></button>{subjects.map(item=><button type="button" key={item} className={subject===item?'active':''} onClick={()=>S(item)}>{item}<span>{books.filter(book=>book.subject===item).length}</span></button>)}</section>
    <section><div className="ed-library-filter-title"><strong>Learning format</strong><ChevronRight size={14}/></div><label className="ed-library-check"><input type="checkbox" checked readOnly/> Digital books</label><label className="ed-library-check"><input type="checkbox" checked={showChapters} onChange={e=>C(e.target.checked)}/> Chapter previews</label></section>
    <div className="ed-library-filter-note"><Sparkles size={14}/> EduCore original sample study modules. Publisher-issued eBooks and licensed past papers are not represented here.</div>
   </aside>
   <main className="ed-library-results">
    <div className="ed-library-results-head"><div><small>{subject==='All'?'ALL SUBJECTS':subject.toUpperCase()}</small><h2>{subject==='All'?'Your reading shelf':subject+' collection'}</h2><p>{filtered.length} {filtered.length===1?'collection':'collections'} available</p></div><span className="ed-library-result-count">{String(filtered.length).padStart(2,'0')} RESULTS</span></div>
    <div className="ed-library-book-grid">{filtered.map((book,i)=><article className="ed-library-book-card" key={book.id}>
     <Link href={'/books/'+book.id} className="ed-library-cover-link" aria-label={'Read '+book.title}><span className="ed-library-cover" style={{backgroundColor:book.color,backgroundImage:'linear-gradient(180deg,rgba(13,29,42,.04),rgba(13,29,42,.63)),url('+(bookCoverImages[book.subject]||bookCoverImages.Physics)+')'}}><small>EDUCORE STUDY MODULE</small><strong>{book.title}</strong><em>{book.subject}</em></span></Link>
     <div className="ed-library-book-info"><div><h3>{book.title}</h3><p>{book.subject} · {book.lessons.length} {book.lessons.length===1?'chapter':'chapters'}</p></div><span className="ed-library-book-count">{String(i+1).padStart(2,'0')}</span></div>
     {showChapters&&<div className="ed-library-chapters">{book.lessons.slice(0,3).map(id=>{const chapter=lessons.find(item=>item.id===id);return chapter?<span key={id}>{chapter.title}</span>:null})}</div>}
     <div className="ed-library-book-actions"><Link href={'/books/'+book.id}>Open book <ArrowRight size={14}/></Link><Link href={'/books/'+book.id}>Contents <ChevronRight size={14}/></Link></div>
    </article>)}</div>
    {!filtered.length&&<div className="ed-library-empty"><BookOpen size={28}/><strong>No matching books</strong><p>Try another title or subject.</p><button type="button" onClick={()=>{Q('');S('All');C(false)}}>Clear filters</button></div>}
   </main>
  </div>
 </div>;
}
export function Books({id}:{id?:string}){const b=books.find(b=>b.id===id);const [done,D]=useState<string[]>([]);useEffect(()=>D(readIds()),[]);return <div className="ec-app-page"><PageHeading title={b?.title||'Digital Books'} description="Original sample study modules." actions={b?<ActionLink variant="outline" href="/books">All books</ActionLink>:undefined}/>{b?<div className="ec-reader-grid"><aside className="ec-surface"><h2>Contents</h2>{b.lessons.map(id=><a className="ec-reader-anchor" key={id} href={'#'+id}>{lessons.find(l=>l.id===id)?.title}</a>)}</aside><div>{b.lessons.map(id=>{const l=lessons.find(x=>x.id===id);return l?<Surface id={id} key={id}><h2>{l.title}</h2>{l.sections.map(([h,t])=><section className="ec-reader-section" key={h}><h3>{h}</h3><p>{t}</p></section>)}<div className="ec-filter-row"><button className="ec-outline" onClick={()=>{markRead(id);D(readIds())}}><CheckCircle2 size={16}/> {done.includes(id)?'Read':'Mark read'}</button><a className="ec-outline" href={'/sample-notes/'+id}><Download size={16}/> PDF</a></div></Surface>:null})}</div></div>:<div className="ec-batch-grid">{books.map(x=><article className="ec-batch-card" key={x.id}><div className="ec-book-cover" style={{backgroundColor:x.color,backgroundImage:`linear-gradient(180deg,rgba(20,35,27,.32),rgba(20,35,27,.9)),url(${bookCoverImages[x.subject]||bookCoverImages.Physics})`}}><BookOpen size={44}/><small>EDUCOR STUDY MODULE</small><h2>{x.title}</h2><span>Sample edition</span></div><div className="ec-batch-copy"><h3>{x.subject}</h3><p>{x.lessons.length} chapters</p><ActionLink href={'/books/'+x.id}>Read book <ChevronRight size={16}/></ActionLink></div></article>)}</div>}</div>}
export function Notes({id}:{id?:string}){const [subject,S]=useState('All'),[query,Q]=useState(''),[read,R]=useState<string[]>([]);useEffect(()=>R(readIds()),[]);const l=lessons.find(x=>x.id===id);return <div className="ec-app-page"><PageHeading title={l?.title||'Notes'} description={l?l.subject+' · Original chapter notes':'Chapter-wise learning resources'} actions={<ActionLink variant="outline" href={l?'/notes':'/library'}>{l?'All notes':'Library'}</ActionLink>}/>{l?<div className="ec-reader-grid"><aside className="ec-surface"><h2>On this page</h2>{l.sections.map(([h],i)=><a key={i} href={'#note-'+i} className="ec-reader-anchor">{h}</a>)}</aside><Surface>{l.sections.map(([h,t],i)=><section id={'note-'+i} key={h} className="ec-reader-section"><h2>{h}</h2><p>{t}</p></section>)}<div className="ec-filter-row"><button className="ec-outline" onClick={()=>{markRead(l.id);R(readIds())}}>{read.includes(l.id)?'Read ✓':'Mark as read'}</button><a className="ec-outline" href={'/sample-notes/'+l.id}><Download size={16}/> Download PDF</a><ActionLink href={'/dpp/'+l.id}>Practise chapter</ActionLink></div></Surface></div>:<><div className="ec-catalog-search"><Search size={18}/><input type="search" aria-label="Search chapters" placeholder="Search notes" value={query} onChange={e=>Q(e.target.value)}/></div><div className="ec-filter-row">{['All',...subjects].map(s=><button className={subject===s?'selected':''} aria-pressed={subject===s} key={s} onClick={()=>S(s)}>{s}</button>)}</div><div className="ec-batch-grid">{lessons.filter(x=>(subject==='All'||x.subject===subject)&&x.title.toLowerCase().includes(query.toLowerCase())).map(x=><article className="ec-batch-card" key={x.id}><div className="ec-resource-art"><FileText size={32}/><span>{x.subject}</span></div><div className="ec-batch-copy"><h3>{x.title}</h3><p>{x.minutes} min · {read.includes(x.id)?'Read':'Chapter notes'}</p><ActionLink variant="outline" href={'/notes/'+x.id}>Read notes</ActionLink></div></article>)}</div>{!lessons.some(x=>(subject==='All'||x.subject===subject)&&x.title.toLowerCase().includes(query.toLowerCase()))&&<EmptyState title="No matching notes" action={<button className="ec-outline" onClick={()=>{S('All');Q('')}}>Clear filters</button>}/>}</>}</div>}
type CheckedPracticeResponse={answer:string;correct:boolean};
export function QuestionPractice({items,title}:{items:Question[];title:string}){
 const [sessionItems,setSessionItems]=useState(items);
 const [index,setIndex]=useState(0);
 const [answer,setAnswer]=useState('');
 const [drafts,setDrafts]=useState<Record<string,string>>({});
 const [checked,setChecked]=useState(false);
 const [saved,setSaved]=useState<string[]>([]);
 const [status,setStatus]=useState('');
 const [responses,setResponses]=useState<Record<string,CheckedPracticeResponse>>({});
 const [finished,setFinished]=useState(false);
 useEffect(()=>setSaved(savedQuestions()),[]);
 const question=sessionItems[index];
 const answered=Object.keys(responses).length;
 const correct=Object.values(responses).filter(item=>item.correct).length;
 const incorrect=answered-correct;
 const unanswered=sessionItems.length-answered;
 const accuracy=answered?Math.round(correct/answered*100):0;
 const progress=sessionItems.length?Math.round(answered/sessionItems.length*100):0;
 const missed=sessionItems.filter(item=>responses[item.id]&&!responses[item.id].correct);
 function go(nextIndex:number){
  const next=sessionItems[nextIndex];
  if(!next||nextIndex<0||nextIndex>=sessionItems.length)return;
  setIndex(nextIndex);
  setAnswer(responses[next.id]?.answer??drafts[next.id]??'');
  setChecked(!!responses[next.id]);
  setStatus('');
 }
 function checkAnswer(){
  if(!question||!answer.trim()||checked)return;
  const isAnswerCorrect=isCorrect(question,answer);
  const persisted=recordPractice(question,answer);
  setResponses(current=>({...current,[question.id]:{answer,correct:isAnswerCorrect}}));
  setDrafts(current=>({...current,[question.id]:answer}));
  setChecked(true);
  setStatus(persisted?'Saved to your practice history on this device.':'Your answer is checked for this session, but local history could not be saved.');
 }
 function retryWrong(){
  if(!missed.length)return;
  setSessionItems(missed);
  setIndex(0);
  setAnswer('');
  setDrafts({});
  setChecked(false);
  setResponses({});
  setFinished(false);
  setStatus('');
 }
 function restartSet(){
  setSessionItems(items);
  setIndex(0);
  setAnswer('');
  setDrafts({});
  setChecked(false);
  setResponses({});
  setFinished(false);
  setStatus('');
 }
 if(!question&&!finished)return <EmptyState title="No questions in this collection" description="Explore the question bank to begin." action={<ActionLink href="/question-bank">Question bank</ActionLink>}/>;
 if(finished)return <section className="ec-p2-session-complete" aria-labelledby="ec-p2-session-complete-title">
  <div className="ec-p2-session-complete-mark"><CheckCircle2 size={28}/></div>
  <span className="ec-p2-session-kicker">PRACTICE SESSION COMPLETE</span>
  <h2 id="ec-p2-session-complete-title">Good work. Keep the momentum.</h2>
  <p>You checked {answered} of {sessionItems.length} questions in this session.</p>
  <div className="ec-p2-session-result-grid">
   <article><small>CORRECT</small><strong>{correct}</strong></article>
   <article><small>INCORRECT</small><strong>{incorrect}</strong></article>
   <article><small>UNANSWERED</small><strong>{unanswered}</strong></article>
   <article><small>ACCURACY</small><strong>{answered?accuracy+'%':'—'}</strong></article>
  </div>
  <div className="ec-p2-session-complete-actions">
   {missed.length>0&&<button type="button" className="ec-p2-primary-action" onClick={retryWrong}>Retry {missed.length} missed <RotateCcw size={15}/></button>}
   <button type="button" className="ec-p2-secondary-action" onClick={restartSet}>Redo this set</button>
   <Link className="ec-p2-secondary-action" href="/question-bank">Back to question bank</Link>
  </div>
  <small className="ec-p2-local-disclaimer">Checked answers are recorded locally when storage is available. This session summary is not an institution-issued result.</small>
 </section>;
 return <section className="ec-p2-session" aria-label={title}>
  <header className="ec-p2-session-head">
   <div><span className="ec-p2-session-kicker">ORIGINAL SAMPLE QUESTIONS</span><h2>{title}</h2><p>Check each answer to record your local practice progress.</p></div>
   <span className="ec-p2-session-counter">{String(index+1).padStart(2,'0')} <i>/</i> {String(sessionItems.length).padStart(2,'0')}</span>
  </header>
  <div className="ec-p2-session-progress" aria-label={answered+' of '+sessionItems.length+' questions checked'}><span style={{width:progress+'%'}}/></div>
  <div className="ec-p2-session-meta"><span>{question.subject}</span><span>{question.chapter}</span><span>{question.difficulty}</span><span>{answered} checked</span></div>
  <div className="ec-p2-session-question">
   <div className="ec-p2-session-question-top"><span>QUESTION {String(index+1).padStart(2,'0')}</span><button type="button" className="ec-p2-save-question" aria-pressed={saved.includes(question.id)} onClick={()=>{const next=toggleSaved(question.id);if(next.includes(question.id)===saved.includes(question.id))setStatus('Saved question could not be updated on this device.');else setStatus(next.includes(question.id)?'Question saved on this device.':'Question removed from saved questions.');setSaved(next)}}><Bookmark size={15} fill={saved.includes(question.id)?'currentColor':'none'}/>{saved.includes(question.id)?'Saved':'Save question'}</button></div>
   <h3>{question.prompt}</h3>
   {question.type==='mcq'?<div className="ec-p2-session-options">{question.options.map((option,optionIndex)=>{
    const value=String(optionIndex),selected=answer===value,correctAnswer=checked&&value===question.answer,wrongAnswer=checked&&selected&&!correctAnswer;
    return <button type="button" key={optionIndex} disabled={checked} aria-pressed={selected} className={correctAnswer?'is-correct':wrongAnswer?'is-wrong':selected?'is-selected':''} onClick={()=>{setAnswer(value);setDrafts(current=>({...current,[question.id]:value}))}}><span>{String.fromCharCode(65+optionIndex)}</span><strong>{option}</strong>{correctAnswer?<CheckCircle2 size={17}/>:wrongAnswer?<Target size={17}/>:null}</button>;
   })}</div>:<label className="ec-p2-numerical-answer">Your answer<input aria-label="Numerical answer" inputMode="decimal" maxLength={24} disabled={checked} value={answer} onChange={event=>{setAnswer(event.target.value);setDrafts(current=>({...current,[question.id]:event.target.value}))}} placeholder="Enter a number"/></label>}
   {checked&&<div className={'ec-p2-session-feedback '+(responses[question.id]?.correct?'correct':'review')} role="status"><span className="ec-p2-session-feedback-icon">{responses[question.id]?.correct?<CheckCircle2 size={18}/>:<Target size={18}/>}</span><div><strong>{responses[question.id]?.correct?'Correct answer':'Let’s review this one'}</strong><p>{question.explanation}</p><Link href={'/notes/'+question.lesson}>Review the chapter notes <ArrowRight size={13}/></Link></div></div>}
   {!checked?<button type="button" className="ec-p2-check-answer" disabled={!answer.trim()} onClick={checkAnswer}>Check answer <ArrowRight size={15}/></button>:<button type="button" className="ec-p2-check-answer" onClick={()=>index===sessionItems.length-1?setFinished(true):go(index+1)}>{index===sessionItems.length-1?'Finish session':'Next question'} <ArrowRight size={15}/></button>}
   {status&&<small className="ec-p2-session-save-status" role="status">{status}</small>}
  </div>
  <footer className="ec-p2-session-footer">
   <button type="button" className="ec-p2-session-nav" disabled={index===0} onClick={()=>go(index-1)}>Previous</button>
   <div><strong>{answered}</strong><span>/{sessionItems.length} checked</span></div>
   {index===sessionItems.length-1?(checked?null:<button type="button" className="ec-p2-session-nav is-finish" onClick={()=>setFinished(true)}>Finish session <CheckCircle2 size={14}/></button>):<button type="button" className="ec-p2-session-nav" onClick={()=>go(index+1)}>Skip for now <ArrowRight size={14}/></button>}
  </footer>
  <small className="ec-p2-local-disclaimer">Original EduCore sample content · Practice history and saved questions remain on this device.</small>
 </section>;
}
export function QuestionBank({mode='bank',id}:{mode?:'bank'|'py'|'dpp'|'saved'|'mistakes'|'custom';id?:string}){const [subject,S]=useState('All'),[difficulty,D]=useState('All'),[chapter,H]=useState('All'),[query,Q]=useState(''),[count,N]=useState(10),[session,U]=useState<Question[]|null>(null),[ids,B]=useState<string[]>([]),[ready,setReady]=useState(false);useEffect(()=>{B(mode==='saved'?savedQuestions():mode==='mistakes'?mistakes():[]);setReady(true)},[mode]);const title=mode==='py'?'Previous Year Questions':mode==='dpp'?'Daily Practice Problems':mode==='saved'?'Saved Questions':mode==='mistakes'?'Mistake Notebook':mode==='custom'?'Custom Practice':'Question Bank';const source=questions.filter(q=>(!id||q.lesson===id||q.id===id)&&((mode!=='saved'&&mode!=='mistakes')||ids.includes(q.id)));const chapters=[...new Set(source.filter(q=>subject==='All'||q.subject===subject).map(q=>q.chapter))];const filtered=source.filter(q=>(subject==='All'||q.subject===subject)&&(difficulty==='All'||q.difficulty===difficulty)&&(chapter==='All'||q.chapter===chapter)&&[q.prompt,q.chapter,q.subject].join(' ').toLowerCase().includes(query.trim().toLowerCase()));return <div className="ec-app-page ec-p2-question-bank" data-p2-ready={ready?"true":"false"}><PageHeading title={title} description={mode==='py'?'Original exam-style sample questions — not authentic previous-year papers.':mode==='mistakes'?'Your most recent incorrect answers from original EduCore sample practice. This review queue is stored on this device.':mode==='saved'?'Questions you saved from the original EduCore sample bank. Your saved list is stored on this device.':'Original EduCore sample academic questions; practice history is stored on this device.'} actions={<ActionLink variant="outline" href="/library">Library</ActionLink>}/>{mode==='dpp'&&!id?<div className="ec-batch-grid">{lessons.map(l=><Surface key={l.id}><span className="ec-preview-tag">{l.subject}</span><h2>{l.title}</h2><p>{questions.filter(q=>q.lesson===l.id).length} questions · Chapter practice</p><ActionLink href={'/dpp/'+l.id}>Start DPP</ActionLink></Surface>)}</div>:session?<><button className="ec-outline" onClick={()=>{U(null);B(mode==='saved'?savedQuestions():mode==='mistakes'?mistakes():[])}}>← Back to filters</button><QuestionPractice key={session.map(q=>q.id).join()} items={session} title={title}/></>:<><Surface><div className="ec-catalog-search"><Search size={18}/><input type="search" aria-label="Search question or chapter" placeholder="Search question or chapter" value={query} onChange={e=>Q(e.target.value)}/></div><div className="ec-d-filters"><label>Subject<select value={subject} onChange={e=>{S(e.target.value);H('All')}}>{['All',...subjects].map(x=><option key={x}>{x}</option>)}</select></label><label>Chapter<select value={chapter} onChange={e=>H(e.target.value)}>{['All',...chapters].map(x=><option key={x}>{x}</option>)}</select></label><label>Difficulty<select value={difficulty} onChange={e=>D(e.target.value)}>{['All','Easy','Medium'].map(x=><option key={x}>{x}</option>)}</select></label><label>Questions<select value={count} onChange={e=>N(Number(e.target.value))}>{[5,10,20,30].map(x=><option key={x}>{x}</option>)}</select></label><button type="button" className="ec-p2-reset-filters" onClick={()=>{S('All');D('All');H('All');Q('');N(10)}}>Reset filters</button></div><div className="ec-d-pagination"><span>{ready?filtered.length+' matching questions · up to '+Math.min(count,filtered.length)+' in your set':'Loading collection…'}</span><button className="ec-action" disabled={!ready||!filtered.length} onClick={()=>U(filtered.slice(0,count))}>Start practice <ArrowRight size={16}/></button></div></Surface>{filtered.length?<Surface>{filtered.map(q=><div className="ec-lesson-row" key={q.id}><div><small>{q.subject} · {q.difficulty}</small><p>{q.prompt}</p></div><button className="ec-outline" onClick={()=>U([q])}>Practise</button></div>)}</Surface>:<EmptyState title="No matching questions" action={<button className="ec-outline" onClick={()=>{S('All');H('All');D('All');Q('');B(mode==='saved'?savedQuestions():mode==='mistakes'?mistakes():[])}}>Refresh collection</button>}/>}</>}</div>}
export function RevisionTools({mode}:{mode:'formula'|'flashcards'|'ncert'|'revision'}){
 const [subject,S]=useState('All');
 const [index,I]=useState(0);
 const [flip,setFlip]=useState(false);
 const [known,K]=useState<string[]>([]);
 const [ready,setReady]=useState(false);
 useEffect(()=>{K(readLocal<string[]>(keys.cards,[]));setReady(true)},[]);
 const cards=flashcards.filter(item=>subject==='All'||item.subject===subject);
 const card=cards[index];
 const heading={formula:'Formula Sheets',flashcards:'Flashcards',ncert:'NCERT Resources',revision:'Revision'}[mode];
 const description={
  formula:'Original EduCore formula summaries for quick study and recall.',
  flashcards:'Use active recall: think first, reveal the answer, then decide whether the concept feels secure.',
  ncert:'Open the official NCERT textbook source and find original EduCore companion notes.',
  revision:'A focused workspace for returning to the concepts and questions that need another look.'
 }[mode];
 function toggleKnown(){
  if(!card)return;
  const next=known.includes(card.id)?known.filter(id=>id!==card.id):[...known,card.id];
  K(next);writeLocal(keys.cards,next);
 }
 function changeSubject(value:string){S(value);I(0);setFlip(false)}
 return <div className="ec-app-page ec-p2-revision-tools" data-p2-ready={ready?"true":"false"}>
  <PageHeading title={heading} description={description} actions={<ActionLink variant="outline" href="/practice">Practice Center</ActionLink>}/>
  {mode==='ncert'?<Surface className="ec-p2-official-resource">
   <span className="ec-preview-tag">OFFICIAL PUBLISHER SOURCE</span><h2>NCERT textbooks</h2>
   <p>Open the official NCERT textbook portal. EduCore does not mirror the publisher's books or claim ownership of them.</p>
   <a className="ec-action" href="https://ncert.nic.in/textbook.php" target="_blank" rel="noopener noreferrer">Open NCERT textbook portal <ArrowUpRight size={15}/></a>
   <div className="ec-p2-revision-related"><strong>Continue with original EduCore companion notes</strong><ActionLink variant="outline" href="/notes">Browse chapter notes</ActionLink></div>
  </Surface>:mode==='revision'?<div className="ec-p2-revision-index">
   {tools.filter(item=>['/formula-sheets','/flashcards','/mistakes','/saved-questions','/question-bank','/notes'].includes(item[1])).map(([title,href,desc],i)=><Link key={href} href={href} className="ec-p2-revision-tile"><span>{String(i+1).padStart(2,'0')}</span><div><h2>{title}</h2><p>{desc}</p></div><ArrowRight size={17}/></Link>)}
   <aside className="ec-p2-revision-disclosure"><BookOpen size={17}/><p>Your mistake list, saved questions and flashcard progress are stored locally in this browser on this device. They are not institutional grades or cross-device records.</p></aside>
  </div>:<>
   <div className="ec-p2-revision-toolbar">
    <div className="ec-p2-revision-subjects" role="group" aria-label="Filter by subject">{['All',...subjects].map(value=><button type="button" key={value} className={subject===value?'active':''} aria-pressed={subject===value} onClick={()=>changeSubject(value)}>{value}</button>)}</div>
    <span>{mode==='flashcards'?known.length+' learned on this device':formulaSheets.filter(item=>subject==='All'||item.subject===subject).length+' subject sheets'}</span>
   </div>
   {mode==='formula'?<div className="ec-p2-formula-grid">
    {formulaSheets.filter(item=>subject==='All'||item.subject===subject).map(sheet=><Surface key={sheet.chapter} className="ec-p2-formula-sheet"><span className="ec-p2-formula-subject">{sheet.subject.toUpperCase()} / QUICK REFERENCE</span><h2>{sheet.chapter}</h2><div className="ec-p2-formula-list">{sheet.items.map(([label,formula])=><article key={label}><small>{label}</small><strong>{formula}</strong></article>)}</div></Surface>)}
   </div>:card?<Surface className="ec-p2-flashcard-workspace">
    <div className="ec-p2-flashcard-header"><div><span className="ec-p2-flashcard-kicker">ACTIVE RECALL / {card.subject.toUpperCase()}</span><h2>One idea at a time.</h2><p>Try to recall the answer before you reveal it.</p></div><span className="ec-p2-flashcard-counter">{String(index+1).padStart(2,'0')} / {String(cards.length).padStart(2,'0')}</span></div>
    <div className="ec-p2-flashcard-progress"><span style={{width:(cards.length?((index+1)/cards.length)*100:0)+'%'}}/></div>
    <button type="button" className={'ec-flashcard ec-p2-flashcard'+(flip?' is-revealed':'')} aria-label={flip?'Show question':'Reveal answer'} aria-expanded={flip} onClick={()=>setFlip(!flip)}>
     <small>{flip?'ANSWER':'QUESTION'}</small><strong>{flip?card.back:card.front}</strong>{flip&&<span>{card.explanation}</span>}<small>{flip?'Tap to return to question':'Tap to reveal answer'}</small>
    </button>
    <div className="ec-p2-flashcard-controls">
     <button type="button" className="ec-outline" disabled={index===0} onClick={()=>{I(value=>value-1);setFlip(false)}}>Previous</button>
     <button type="button" className={'ec-p2-mark-known'+(known.includes(card.id)?' is-known':'')} aria-pressed={known.includes(card.id)} onClick={toggleKnown}>{known.includes(card.id)?'Learned ✓':'Mark as learned'}</button>
     <button type="button" className="ec-action" disabled={index===cards.length-1} onClick={()=>{I(value=>value+1);setFlip(false)}}>Next card <ArrowRight size={14}/></button>
    </div>
    <small className="ec-p2-revision-disclosure">This sample flashcard deck and learned state are stored locally in this browser on this device.</small>
   </Surface>:<EmptyState title="No flashcards for this subject" description="Choose another subject to explore the available sample deck." action={<button className="ec-outline" type="button" onClick={()=>changeSubject('All')}>Show all subjects</button>}/>}
  </>}
 </div>;
}

import Link from 'next/link';
import {ArrowRight,BookOpen,MessageCircle,Search,Sparkles} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {StudentAiTutor} from '@/components/study/student-ai-tutor';
import {uiSession} from '@/lib/ui-session';
import {lessons} from '@/lib/study/lessons.mjs';
export const dynamic='force-dynamic';
export default async function AcademicAssistant({searchParams}:{searchParams:Promise<{q?:string}>}){
 const [session,p]=await Promise.all([uiSession(),searchParams]);
 const query=typeof p.q==='string'?p.q.trim().slice(0,180):'';
 const words=query.toLowerCase().split(/\s+/).filter(word=>word.length>2);
 const matches=query?lessons.filter(lesson=>words.some(word=>(lesson.title+' '+lesson.subject+' '+lesson.sections.flat().join(' ')).toLowerCase().includes(word))):lessons;
 const aiConfigured=process.env.EDUCORE_AI_ENABLED==='enabled'&&!!process.env.GEMINI_API_KEY;
 return <StudyFrame email={session.email||undefined} active="assistant"><div className="ec-campusly-page ec-study-assistant">
  <header className="ph"><div><div className="crumb">LEARNING SUPPORT <span aria-hidden="true">/</span> STUDY ASSISTANT</div><h1>Find a clear explanation.</h1><p>Search the verified EduCore study library by topic, subject or concept.</p></div></header>
  <section className="card ec-assistant-search-panel"><div className="ec-assistant-search-intro"><span><Sparkles size={20}/></span><div><h2>What are you working on?</h2><p>Search original chapter explanations and open the full lesson.</p></div></div>
   <form action="/ai" className="ec-assistant-search"><Search className="i"/><input name="q" type="search" maxLength={180} defaultValue={query} placeholder="Try acceleration, chemical bonding or algebra" aria-label="Search study topics"/><button className="btn pri" type="submit">Search lessons <ArrowRight className="i"/></button></form>
   <div className="ec-assistant-subjects"><span>Popular subjects</span>{['Physics','Chemistry','Mathematics','Biology'].map(subject=><Link key={subject} href={'/ai?q='+encodeURIComponent(subject)}>{subject}</Link>)}</div>
  </section>
  <section className="ec-assistant-results"><header><div><span className="ec-planner-section-kicker">{query?'SEARCH RESULTS':'YOUR STUDY LIBRARY'}</span><h2>{query?'Explanations related to “'+query+'”':'Explore explanations'}</h2><p>{matches.length} {matches.length===1?'lesson':'lessons'} available in the current study library</p></div>{query&&<Link href="/ai">Clear search</Link>}</header>
   {matches.length?<div className="ec-assistant-lesson-grid">{matches.map(lesson=><article className="card ec-assistant-lesson" key={lesson.id}><span className="ec-assistant-lesson-icon"><BookOpen size={19}/></span><div><span>{lesson.subject} · {lesson.minutes} min</span><h3>{lesson.title}</h3><p>{lesson.sections[0]?.[1]?.slice(0,150)||'Open this lesson for a structured explanation and practice question.'}</p></div><Link href={'/study/'+lesson.id}>Open explanation <ArrowRight className="i"/></Link></article>)}</div>:<section className="card ec-cp-empty"><Search className="i"/><strong>No matching lessons found.</strong><p>Try a shorter search term, subject name or related concept.</p><Link className="btn" href="/ai">Browse all lessons</Link></section>}
  </section>
  {aiConfigured?<StudentAiTutor/>:<section className="ec-assistant-disclosure"><MessageCircle size={18}/><p>This is EduCore lesson-library search. No question is sent to an external model from this page. The optional Gemini tutor remains off until a server-side key and the database usage-limit migration are configured.</p></section>}
 </div></StudyFrame>;
}

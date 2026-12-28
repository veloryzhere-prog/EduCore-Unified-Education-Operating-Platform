import {uiSession} from '@/lib/ui-session';
import Link from 'next/link';
import {notFound,redirect} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {Check} from '@/components/study/check';
import {findLesson,lessons} from '@/lib/study/lessons.mjs';
import {serverClient} from '@/lib/supabase/server';
import {ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,Clock3} from 'lucide-react';
export const dynamic='force-dynamic';
export default async function Lesson({params,searchParams}:{params:Promise<{lesson:string}>,searchParams:Promise<{notice?:string}>}){
 const {lesson}=await params,q=await searchParams;
 if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(lesson)){
  const c=await serverClient();const {data:{user}}=await c.auth.getUser();if(!user)redirect('/auth');
  const r=await c.from('ec_batches').select('id,org_id').eq('id',lesson).maybeSingle();if(r.error)throw Error('Classroom unavailable');if(!r.data)notFound();
  redirect('/learning?org='+r.data.org_id+'&batch='+r.data.id);
 }
 const l=findLesson(lesson);if(!l)notFound();
 const session=await uiSession(),user=session.signedIn?{email:session.email}:null;
 const next=lessons[lessons.findIndex(x=>x.id===l.id)+1];
 return <StudyFrame email={session.email} active="study">
  <div className="ec-v2-lesson-page">
   <nav className="ec-v2-lesson-breadcrumb"><Link href={session.signedIn?"/home#library":"/library"}><ArrowLeft size={14}/> Study library</Link><span>/</span><span>{l.subject}</span></nav>
   <header className="ec-v2-lesson-heading"><div><span className="ec-v2-eyebrow">LEARNING NOTE / {l.subject.toUpperCase()}</span><h1>{l.title}</h1><p>One concept at a time. Read through the lesson, then check your understanding.</p></div><span className="ec-v2-lesson-duration"><Clock3 size={15}/>{l.minutes} MIN</span></header>
   {q.notice&&<p role="status" className="ec-v2-form-status">{q.notice==='saved'?'Lesson completion saved.':'Unable to save progress.'}</p>}
   <div className="ec-v2-reader-layout"><article className="ec-v2-reader-paper">{l.sections.map(([title,body],i)=><section id={'section-'+i} key={title}><span className="ec-v2-reader-number">0{i+1} / SECTION</span><h2>{title}</h2><p>{body}</p></section>)}</article><aside className="ec-v2-reader-toc"><span className="ec-v2-eyebrow">IN THIS LESSON</span><h2>On this page</h2>{l.sections.map(([title],i)=><a key={title} href={'#section-'+i}>{String(i+1).padStart(2,'0')} <span>{title}</span></a>)}<a href="#practice">Check understanding <ArrowUpRight size={14}/></a></aside></div>
   <section className="ec-v2-check-section" id="practice"><div><span className="ec-v2-eyebrow">PAUSE & RECALL</span><h2>Check your understanding.</h2><p>Try the question before looking at the explanation.</p></div><Check id={l.id} question={l.question} options={l.options} correct={l.correct} explanation={l.explanation} signedIn={!!user}/></section>
   <footer className="ec-v2-lesson-footer"><Link href={session.signedIn?"/home#library":"/library"}><ArrowLeft size={14}/> All lessons</Link>{next&&<Link className="ec-v2-button ec-v2-button-dark" href={'/study/'+next.id}>Next lesson <ArrowRight size={15}/></Link>}</footer>
  </div>
 </StudyFrame>;
}
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {uiSession} from '@/lib/ui-session';
import {ArrowRight,BookOpen,GraduationCap,MessageCircle,MonitorPlay,NotebookPen,ClipboardCheck} from 'lucide-react';
import {PWNav,PWFooter} from '@/components/pw-reference/navigation';
import {LearningMotionScene} from '@/components/visual/learning-motion-scene';

export const dynamic='force-dynamic';

const courses=[
 {title:'IIT JEE',category:'ENGINEERING ENTRANCE',description:'Build concepts and prepare with a clear plan.',href:'/batches?category=jee',image:'https://images.unsplash.com/photo-1758270705172-07b53627dfcb?auto=format&fit=crop&w=900&q=82',alt:'Students studying together at a table'},
 {title:'NEET',category:'MEDICAL ENTRANCE',description:'Study carefully, practise consistently and revise.',href:'/batches?category=neet',image:'https://images.unsplash.com/photo-1681927819878-8911f99b4d45?auto=format&fit=crop&w=900&q=82',alt:'Student reading a book'},
 {title:'Class 11 & 12',category:'SCHOOL LEARNING',description:'Stay on top of school subjects and board preparation.',href:'/batches?category=class-11',image:'https://images.unsplash.com/photo-1682203533347-10b924b3c253?auto=format&fit=crop&w=900&q=82',alt:'Student studying in a library'}
];

const pathways=[
 {icon:MonitorPlay,label:'Classes',description:'Live and recorded lessons',href:'/lectures'},
 {icon:ClipboardCheck,label:'Practice',description:'Tests and daily questions',href:'/mock-tests'},
 {icon:NotebookPen,label:'Study material',description:'Notes, papers and revision',href:'/notes'},
 {icon:MessageCircle,label:'Doubt support',description:'Ask and discuss questions',href:'/doubts'}
];

export default async function Home(){
 const session=await uiSession();
 if(session.signedIn||session.preview)redirect('/home');

 return <div className="pw-reference ec-home">
  <PWNav/>
  <main id="main">
   <section className="ec-home-hero">
    <div className="ec-home-hero-inner">
     <div className="ec-home-copy">
      <p className="ec-home-kicker"><span/> A clearer way to learn</p>
      <h1>Make room for <em>what’s next.</em></h1>
      <p className="ec-home-intro">Classes, practice and study resources—brought together so you can focus on learning, one step at a time.</p>
      <div className="ec-home-actions">
       <Link href="/batches" className="ec-home-primary">Explore courses <ArrowRight size={16}/></Link>
       <Link href="/study" className="ec-home-text-link">Start with free learning</Link>
      </div>
      <div className="ec-home-audience"><span>JEE</span><i/><span>NEET</span><i/><span>Class 11 & 12</span></div>
     </div>
     <div className="ec-home-visual">
      <LearningMotionScene/>
      <p>One connected place for your next chapter.</p>
     </div>
    </div>
   </section>

   <section className="ec-home-courses" aria-labelledby="ec-home-courses-title">
    <div className="ec-home-section-heading">
     <div><span className="ec-home-overline">FIND YOUR STARTING POINT</span><h2 id="ec-home-courses-title">Choose your learning path.</h2></div>
     <Link href="/batches" className="ec-home-section-link">All courses <ArrowRight size={15}/></Link>
    </div>
    <div className="ec-home-course-grid">
     {courses.map(course=><article className="ec-home-course" key={course.title}>
      <Link href={course.href} className="ec-home-course-image" aria-label={'Explore '+course.title}>
       <img src={course.image} alt={course.alt} width="900" height="600" loading="lazy"/>
      </Link>
      <div className="ec-home-course-copy">
       <span>{course.category}</span><h3>{course.title}</h3><p>{course.description}</p>
       <Link href={course.href}>Explore <ArrowRight size={14}/></Link>
      </div>
     </article>)}
    </div>
   </section>

   <section className="ec-home-pathways" aria-labelledby="ec-home-pathways-title">
    <div className="ec-home-pathways-heading">
     <span className="ec-home-overline">YOUR STUDY SPACE</span>
     <h2 id="ec-home-pathways-title">Everything has its place.</h2>
    </div>
    <div className="ec-home-pathway-list">
     {pathways.map(({icon:Icon,label,description,href})=><Link href={href} key={label}>
      <span className="ec-home-pathway-icon"><Icon size={19}/></span>
      <span className="ec-home-pathway-text"><strong>{label}</strong><small>{description}</small></span>
      <ArrowRight size={15}/>
     </Link>)}
    </div>
   </section>

   <section className="ec-home-bottom">
    <div><span className="ec-home-overline">START WHERE YOU ARE</span><h2>A little progress adds up.</h2></div>
    <Link href="/batches" className="ec-home-primary">Find a course <ArrowRight size={16}/></Link>
   </section>
  </main>
  <PWFooter/>
 </div>;
}

import Link from 'next/link';
import {redirect} from 'next/navigation';
import {uiSession} from '@/lib/ui-session';
import {ArrowRight,BookOpen,CalendarDays,ClipboardCheck,FileText,GraduationCap,MonitorPlay,MessagesSquare,PlayCircle} from 'lucide-react';
import {PWNav,PWFooter} from '@/components/pw-reference/navigation';
import {LearningMotionScene} from '@/components/visual/learning-motion-scene';

export const dynamic='force-dynamic';

const image={
 hero:'https://images.unsplash.com/photo-1681927819878-8911f99b4d45?auto=format&fit=crop&w=1200&q=85',
 side:'https://images.unsplash.com/photo-1682203533347-10b924b3c253?auto=format&fit=crop&w=560&q=82',
 group:'https://images.unsplash.com/photo-1758270705172-07b53627dfcb?auto=format&fit=crop&w=900&q=82'
};
const courses=[
 {title:'IIT JEE',sub:'Build strong concepts. Practise with purpose.',tag:'ENGINEERING ENTRANCE',href:'/batches?category=jee',image:image.group,alt:'Students collaborating around a laptop in a university classroom',tone:'lilac'},
 {title:'NEET',sub:'Make every topic easier to understand and revise.',tag:'MEDICAL ENTRANCE',href:'/batches?category=neet',image:image.hero,alt:'Student reading a book in a library',tone:'peach'},
 {title:'School preparation',sub:'A steadier approach to Class 11, 12 and boards.',tag:'SCHOOL LEARNING',href:'/batches?category=class-11',image:image.side,alt:'Student studying with a book in a library',tone:'sage'}
];
const features=[
 {icon:MonitorPlay,title:'Live & scheduled classes',description:'Keep lessons and your timetable close.',href:'/lectures'},
 {icon:ClipboardCheck,title:'Practice & assessments',description:'Test your understanding as you go.',href:'/mock-tests'},
 {icon:MessagesSquare,title:'Doubts & discussions',description:'Find help when a concept needs another look.',href:'/doubts'},
 {icon:CalendarDays,title:'A clearer study plan',description:'Stay close to upcoming learning sessions.',href:'/calendar'}
];
const tools=[
 {icon:BookOpen,title:'Study notes',text:'Chapter-wise material and learning resources.',href:'/notes'},
 {icon:FileText,title:'Previous year papers',text:'Explore questions and prepare with context.',href:'/pyqs'},
 {icon:PlayCircle,title:'Video lectures',text:'Revisit concepts at your own pace.',href:'/video-lectures'},
 {icon:ClipboardCheck,title:'Mock tests',text:'Practise with the available test experience.',href:'/mock-tests'}
];
export default async function Home(){
 const session=await uiSession();
 if(session.signedIn||session.preview)redirect('/home');
 return <div className="pw-reference ec-editorial-site">
  <PWNav/>
  <main id="main">
   <section className="ec-cinematic-hero">
    <div className="ec-cinematic-grain" aria-hidden="true"/>
    <div className="ec-cinematic-hero-inner">
     <div className="ec-cinematic-copy">
      <p className="ec-cinematic-eyebrow"><span/> ONE SPACE. ENDLESS POSSIBILITIES.</p>
      <h1>Unlock the future <em>of your learning.</em></h1>
      <p className="ec-cinematic-intro">Bring classes, practice, study resources and your next goals into one connected space. Learn with curiosity. Move with confidence.</p>
      <div className="ec-cinematic-actions">
       <Link href="/batches" className="ec-cinematic-primary">Explore courses <ArrowRight size={17}/></Link>
       <Link href="/study" className="ec-cinematic-secondary">Enter the learning space <span>↗</span></Link>
      </div>
      <div className="ec-cinematic-proof">
       <span><BookOpen size={15}/> Learn at your pace</span><i/>
       <span><GraduationCap size={16}/> JEE · NEET · Boards</span>
      </div>
     </div>
     <LearningMotionScene/>
     <div className="ec-cinematic-bottomline"><span>EDUCORE / LEARNING, IN A NEW DIMENSION</span><span>SCROLL TO EXPLORE <b>↓</b></span></div>
    </div>
   </section>

   <section className="ec-editorial-courses">
    <div className="ec-editorial-section-heading">
     <div><p className="ec-editorial-eyebrow"><span/> FIND YOUR DIRECTION</p><h2>Popular courses</h2><p>Start with a learning path that feels right for you.</p></div>
     <Link href="/batches" className="ec-editorial-view-all">View all courses <ArrowRight size={15}/></Link>
    </div>
    <div className="ec-editorial-course-grid">
     {courses.map((course,index)=><article className={'ec-editorial-course-card '+course.tone} key={course.title}>
      <Link href={course.href} className="ec-course-image" aria-label={'Explore '+course.title}><img src={course.image} alt={course.alt} width="900" height="600" loading="lazy"/><span className="ec-course-number">0{index+1}</span><span className="ec-course-image-arrow"><ArrowRight size={17}/></span></Link>
      <div className="ec-course-copy"><small>{course.tag}</small><h3>{course.title}</h3><p>{course.sub}</p><Link href={course.href}>Explore course <ArrowRight size={15}/></Link></div>
     </article>)}
    </div>
   </section>

   <section className="ec-editorial-benefits">
    <div className="ec-benefits-heading"><p className="ec-editorial-eyebrow"><span/> THE LEARNING EXPERIENCE</p><h2>Everything you need to keep learning.</h2><p>Useful tools, connected in one calm and focused space.</p></div>
    <div className="ec-benefits-grid">{features.map(({icon:Icon,title,description,href},index)=><Link href={href} key={title} className="ec-benefit-item"><span className="ec-benefit-index">0{index+1}</span><span className="ec-benefit-icon"><Icon size={22}/></span><strong>{title}</strong><p>{description}</p><ArrowRight className="ec-benefit-arrow" size={17}/></Link>)}</div>
   </section>

   <section className="ec-editorial-tools">
    <div className="ec-tools-panel">
     <div><p className="ec-editorial-eyebrow"><span/> YOUR STUDY SPACE</p><h2>Make learning feel a little more <em>your own.</em></h2><p>Move between explanations, practice and revision without losing your rhythm.</p><Link href="/study" className="ec-editorial-light-link">Open study library <ArrowRight size={15}/></Link></div>
     <div className="ec-tools-list">{tools.map(({icon:Icon,title,text,href})=><Link href={href} key={title}><span><Icon size={19}/></span><div><strong>{title}</strong><small>{text}</small></div><ArrowRight size={15}/></Link>)}</div>
    </div>
   </section>
   <section className="ec-editorial-cta"><div><p className="ec-editorial-eyebrow"><span/> A GOOD PLACE TO BEGIN</p><h2>Your next step can start today.</h2><p>Explore available courses or begin with the free study library.</p></div><div><Link href="/batches" className="ec-editorial-primary">Find a course <ArrowRight size={16}/></Link><Link href="/study" className="ec-editorial-secondary">Browse free learning</Link></div></section>
  </main>
  <PWFooter/>
 </div>
}

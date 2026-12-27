import Link from 'next/link';
import {redirect} from 'next/navigation';
import {uiSession} from '@/lib/ui-session';
import {ArrowRight,BookOpen,CalendarDays,ClipboardCheck,GraduationCap,Headphones,MonitorPlay,MessagesSquare,PlayCircle,Sparkles} from 'lucide-react';
import {PWNav,PWFooter} from '@/components/pw-reference/navigation';

export const dynamic='force-dynamic';

const image={
 hero:'https://images.unsplash.com/photo-1681927819878-8911f99b4d45?auto=format&fit=crop&w=1200&q=85',
 side:'https://images.unsplash.com/photo-1769650796436-374ab20c856c?auto=format&fit=crop&w=560&q=82',
 group:'https://images.unsplash.com/photo-1758270705290-62b6294dd044?auto=format&fit=crop&w=900&q=82'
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
 {icon:FileTextIcon,title:'Previous year papers',text:'Explore questions and prepare with context.',href:'/pyqs'},
 {icon:PlayCircle,title:'Video lectures',text:'Revisit concepts at your own pace.',href:'/video-lectures'},
 {icon:ClipboardCheck,title:'Mock tests',text:'Practise with the available test experience.',href:'/mock-tests'}
];
function FileTextIcon({size=22}:{size?:number}){return <BookOpen size={size}/>}

export default async function Home(){
 const session=await uiSession();
 if(session.signedIn||session.preview)redirect('/home');
 return <div className="pw-reference ec-editorial-site">
  <PWNav/>
  <main id="main">
   <section className="ec-editorial-hero">
    <div className="ec-editorial-hero-inner">
     <div className="ec-editorial-copy">
      <p className="ec-editorial-eyebrow"><span/> A thoughtful way to learn</p>
      <h1>Learning with <em>EduCore.</em></h1>
      <p className="ec-editorial-intro">Make space for better learning. Discover courses, attend classes, practise what you know and keep moving towards your goals.</p>
      <div className="ec-editorial-actions">
       <Link href="/batches" className="ec-editorial-primary">Explore courses <ArrowRight size={16}/></Link>
       <Link href="/study" className="ec-editorial-secondary">Start with free learning</Link>
      </div>
      <div className="ec-editorial-proof">
       <span><BookOpen size={15}/> Learn at your pace</span>
       <i/>
       <span><GraduationCap size={16}/> JEE · NEET · Boards</span>
      </div>
     </div>
     <div className="ec-hero-collage" aria-label="Students learning and reading">
      <div className="ec-hero-blob" aria-hidden="true"/>
      <div className="ec-hero-photo ec-hero-photo-main"><img src={image.hero} alt="A smiling student reading a book in a library" width="900" height="1120" fetchPriority="high"/></div>
      <div className="ec-hero-photo ec-hero-photo-side"><img src={image.side} alt="A student reading in a library" width="560" height="700" loading="lazy"/></div>
      <div className="ec-hero-floating-note"><span className="ec-note-icon"><Sparkles size={16}/></span><div><small>YOUR NEXT CHAPTER</small><strong>Start with one good lesson.</strong></div></div>
      <div className="ec-hero-side-caption"><small>LEARN · PRACTISE · GROW</small><strong>A little progress, every day.</strong><span>Explore your learning path <ArrowRight size={13}/></span></div>
      <span className="ec-hero-doodle ec-doodle-star" aria-hidden="true">✳</span>
      <span className="ec-hero-doodle ec-doodle-wave" aria-hidden="true">〰</span>
      <span className="ec-hero-orbit" aria-hidden="true"/>
     </div>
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

import Link from 'next/link';
import {uiSession} from '@/lib/ui-session';
import {safeNextPath} from '@/lib/auth-redirect';
import {
  ArrowRight,ArrowUpRight,BookOpen,CalendarDays,ClipboardCheck,MessageCircle,
  MonitorPlay,NotebookPen,Phone,Send
} from 'lucide-react';
import {EduCoreLandingNav} from '@/components/public/landing-navigation';
import {LandingPromoBanner} from '@/components/public/landing-promo-banner';
import {LandingAuthGate} from '@/components/public/landing-auth-gate';
import {LandingPhoneLogin} from '@/components/public/landing-phone-login';
import {PWFooter} from '@/components/pw-reference/navigation';

export const dynamic='force-dynamic';

const exams=[
  {name:'IIT JEE',label:'ENGINEERING ENTRANCE',copy:'Build strong concepts and prepare with a focused study routine.',href:'/batches?category=jee',tone:'blue',image:'https://images.unsplash.com/photo-1758270705172-07b53627dfcb?auto=format&fit=crop&w=500&q=80',alt:'Students studying together'},
  {name:'NEET',label:'MEDICAL ENTRANCE',copy:'Bring lessons, revision and question practice together.',href:'/batches?category=neet',tone:'pink',image:'https://images.unsplash.com/photo-1681927819878-8911f99b4d45?auto=format&fit=crop&w=500&q=80',alt:'Student reading study material'},
  {name:'Class 11 & 12',label:'SCHOOL LEARNING',copy:'Stay on track with school subjects and board preparation.',href:'/batches?category=class-11',tone:'yellow',image:'https://images.unsplash.com/photo-1682203533347-10b924b3c253?auto=format&fit=crop&w=500&q=80',alt:'Student learning at a desk'},
  {name:'Study Resources',label:'LEARN AT YOUR PACE',copy:'Revisit notes, previous questions and recorded lessons.',href:'/notes',tone:'green',image:'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=500&q=80',alt:'Notebook and study materials'}
];

const tools=[
  {icon:MonitorPlay,title:'Live & recorded classes',copy:'Attend lessons and return to recordings whenever you need another look.',href:'/lectures'},
  {icon:ClipboardCheck,title:'Tests & practice',copy:'Check understanding with structured tests and question practice.',href:'/mock-tests'},
  {icon:NotebookPen,title:'Notes & resources',copy:'Keep revision material and previous questions close at hand.',href:'/notes'},
  {icon:MessageCircle,title:'Doubt support',copy:'Ask questions and get help when a concept needs more attention.',href:'/doubts'}
];

const resources=[
  {title:'Revision notes',copy:'Important concepts organised for quick revision.',href:'/notes',icon:NotebookPen},
  {title:'Previous year questions',copy:'Practise with exam-oriented question sets.',href:'/pyqs',icon:BookOpen},
  {title:'Mock tests',copy:'Build confidence through focused practice.',href:'/mock-tests',icon:ClipboardCheck}
];

export default async function Home({searchParams}:{searchParams:Promise<{verifyMobile?:string;next?:string;phone?:string;sent?:string;error?:string;authMode?:string;authError?:string;authNotice?:string}>}){
  const [session,q]=await Promise.all([uiSession(),searchParams]);
  const forceMobileVerification=q.verifyMobile==='1'&&session.signedIn&&!session.phoneVerified;
  const next=safeNextPath(q.next);
  const initialMode=q.authMode==='register'?'register':q.authMode==='phone'?'phone':'email';
  return <LandingAuthGate signedIn={session.signedIn} phoneVerified={session.phoneVerified} forceMobileVerification={forceMobileVerification} initialNext={next} initialMobile={q.phone||''} verificationSent={q.sent==='1'} verificationError={q.error} initialMode={initialMode} initialAuthError={q.authError} initialAuthNotice={q.authNotice}><div className="pw-reference ec-pw-home">
    <EduCoreLandingNav signedIn={session.signedIn}/>
    <main id="main">
      <LandingPromoBanner/>
      <section className="ec-pw-hero-wrap" aria-labelledby="ec-pw-hero-title">
        <div className="ec-pw-hero">
          <div className="ec-pw-hero-copy">
            <h1 id="ec-pw-hero-title">A MORE <em>CONNECTED</em><br/>LEARNING PLATFORM</h1>
            <p>Classes, practice and support—all in one learning space.</p>
            <LandingPhoneLogin/>
            <div className="ec-pw-app-badges" aria-label="EduCore app information">
              <span><b>▶</b><span><small>GET STARTED ON</small><strong>EduCore Web</strong></span></span>
              <span><b>◉</b><span><small>STUDY FROM</small><strong>Any device</strong></span></span>
            </div>
          </div>
          <div className="ec-pw-hero-visual">
            <div className="ec-pw-hero-glow"/>
            <div className="ec-pw-device" aria-label="Illustrative EduCore app interface">
              <div className="ec-pw-device-notch"/>
              <div className="ec-pw-device-head"><span>EduCore<span>.</span></span><i/></div>
              <div className="ec-pw-device-greeting">Good morning</div>
              <div className="ec-pw-device-course">Your learning today</div>
              <div className="ec-pw-device-subject"><span>PHYSICS</span><b>Motion in a straight line</b><small>Lesson 04 · 32 min</small></div>
              <div className="ec-pw-device-progress"><i/></div>
              <div className="ec-pw-device-bottom"><span><BookOpen size={12}/> Learn</span><span><ClipboardCheck size={12}/> Practice</span><span><CalendarDays size={12}/> Plan</span></div>
            </div>
            <div className="ec-pw-teacher">
              <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=90" alt="Educator standing confidently" width="900" height="1200"/>
            </div>
            <div className="ec-pw-visual-tag"><span/> LEARN · PRACTISE · PROGRESS</div>
          </div>
        </div>
      </section>

      <aside className="ec-pw-social-rail" aria-label="Quick learning links">
        <Link href="/lectures" aria-label="Video lectures"><MonitorPlay size={17}/></Link>
        <Link href="/notes" aria-label="Study resources"><BookOpen size={16}/></Link>
        <Link href="/doubts" aria-label="Ask a doubt"><Send size={16}/></Link>
        <Link href="/contact" aria-label="Contact EduCore"><MessageCircle size={16}/></Link>
      </aside>
      <Link href="/contact" className="ec-pw-call" aria-label="Contact EduCore support"><Phone size={21}/></Link>

      <section className="ec-pw-exams" aria-labelledby="ec-pw-exams-title">
        <div className="ec-pw-section-title"><h2 id="ec-pw-exams-title">Explore Exam <em>Categories</em></h2><Link href="/batches">View all <ArrowRight size={15}/></Link></div>
        <div className="ec-pw-exam-strip">
          <Link href="/batches" className="ec-pw-popular"><span>Most Popular</span><ArrowRight size={16}/></Link>
          {exams.map((exam,index)=><Link href={exam.href} className={`ec-pw-exam-card tone-${exam.tone}`} key={exam.name}>
            <div className="ec-pw-exam-card-copy"><strong>{exam.name}</strong><small>{exam.label}</small><span>Explore <ArrowUpRight size={13}/></span></div>
            <div className="ec-pw-exam-card-art"><img src={exam.image} alt={exam.alt} loading="lazy" width="500" height="400"/><b>{index===0?'JEE':index===1?'NEET':index===2?'11–12':'NOTES'}</b><i/></div>
          </Link>)}
        </div>
      </section>

      <section className="ec-pw-benefits">
        <div className="ec-pw-benefits-intro"><span className="ec-pw-eyebrow">YOUR LEARNING, CONNECTED</span><h2>Everything that supports your learning, in one place.</h2><p>Move between teaching, practice and support without losing sight of the goal you are working towards.</p><Link href="/study">Explore your learning space <ArrowRight size={15}/></Link></div>
        <div className="ec-pw-benefit-grid">{tools.map(({icon:Icon,title,copy,href},index)=><Link href={href} className="ec-pw-benefit" key={title}><span className="ec-pw-benefit-icon"><Icon size={20}/></span><small>0{index+1}</small><b>{title}</b><p>{copy}</p><ArrowUpRight className="ec-pw-benefit-arrow" size={16}/></Link>)}</div>
      </section>

      <section className="ec-pw-resources">
        <div className="ec-pw-resource-heading"><span className="ec-pw-eyebrow">STUDY ANYTIME, ANYWHERE</span><h2>Keep useful resources within reach.</h2><p>Return to the ideas that matter with a focused library of study material.</p></div>
        <div className="ec-pw-resource-cards">{resources.map(({title,copy,href,icon:Icon})=><Link href={href} key={href}><span><Icon size={21}/></span><b>{title}</b><p>{copy}</p><ArrowUpRight size={16}/></Link>)}</div>
      </section>

      <section className="ec-pw-final-cta"><div><span className="ec-pw-eyebrow">START WITH YOUR NEXT STEP</span><h2>Make your next study session count.</h2><p>Find a programme and build a learning routine that works for you.</p></div><Link href="/batches">Explore programmes <ArrowRight size={16}/></Link></section>
    </main>
    <PWFooter/>
  </div></LandingAuthGate>;
}

import Link from 'next/link';
import {redirect} from 'next/navigation';
import {uiSession} from '@/lib/ui-session';
import {
  ArrowRight,ArrowUpRight,BookOpen,CalendarDays,ChartNoAxesCombined,
  CircleHelp,ClipboardCheck,GraduationCap,MessageCircle,MonitorPlay,NotebookPen
} from 'lucide-react';
import {EduCoreLandingNav} from '@/components/public/landing-navigation';
import {PWFooter} from '@/components/pw-reference/navigation';

export const dynamic='force-dynamic';

const examPaths=[
  {
    title:'IIT JEE',
    eyebrow:'ENGINEERING ENTRANCE',
    description:'Build strong fundamentals and prepare with focused practice.',
    href:'/batches?category=jee',
    image:'https://images.unsplash.com/photo-1758270705172-07b53627dfcb?auto=format&fit=crop&w=1000&q=85',
    alt:'Students studying together at a table',
    tags:['Physics','Chemistry','Mathematics']
  },
  {
    title:'NEET',
    eyebrow:'MEDICAL ENTRANCE',
    description:'Bring concepts, revision and question practice into one routine.',
    href:'/batches?category=neet',
    image:'https://images.unsplash.com/photo-1681927819878-8911f99b4d45?auto=format&fit=crop&w=1000&q=85',
    alt:'Student reading and studying',
    tags:['Biology','Physics','Chemistry']
  },
  {
    title:'Class 11 & 12',
    eyebrow:'SCHOOL LEARNING',
    description:'Stay organised across school subjects and board preparation.',
    href:'/batches?category=class-11',
    image:'https://images.unsplash.com/photo-1682203533347-10b924b3c253?auto=format&fit=crop&w=1000&q=85',
    alt:'Student learning in a quiet study space',
    tags:['Class 11','Class 12','Boards']
  }
];

const learningTools=[
  {icon:MonitorPlay,title:'Live & recorded classes',copy:'Follow lessons and return to recordings when you need another look.',href:'/lectures'},
  {icon:ClipboardCheck,title:'Tests & daily practice',copy:'Use structured practice to check understanding and build consistency.',href:'/mock-tests'},
  {icon:NotebookPen,title:'Notes & study resources',copy:'Keep revision material, notes and previous questions close at hand.',href:'/notes'},
  {icon:MessageCircle,title:'Doubt support',copy:'Ask questions and continue learning when a concept needs more attention.',href:'/doubts'}
];

const learningSteps=[
  {number:'01',title:'Choose your path',copy:'Find a programme that matches your class, subject and preparation goal.'},
  {number:'02',title:'Learn with structure',copy:'Move through lessons, recordings and study materials in a clear sequence.'},
  {number:'03',title:'Practise and review',copy:'Use tests and practice to understand what is improving and what needs work.'}
];

export default async function Home(){
  const session=await uiSession();
  if(session.signedIn||session.preview)redirect('/home');

  return <div className="pw-reference ec-landing">
    <EduCoreLandingNav/>
    <main id="main">
      <section className="ec-landing-announcement" aria-label="EduCore introduction">
        <div className="ec-landing-announcement-inner">
          <span className="ec-landing-announcement-label">A CONNECTED LEARNING SPACE</span>
          <p>Make every study session a step forward.</p>
          <span className="ec-landing-announcement-mark" aria-hidden="true"><i/><i/><i/></span>
        </div>
      </section>

      <section className="ec-landing-hero-wrap" aria-labelledby="ec-landing-hero-title">
        <div className="ec-landing-hero">
          <div className="ec-landing-hero-copy">
            <p className="ec-landing-kicker"><span/> LEARN WITH CLARITY. PREPARE WITH PURPOSE.</p>
            <h1 id="ec-landing-hero-title">Your next chapter starts with a <em>clear plan.</em></h1>
            <p className="ec-landing-hero-intro">Classes, practice and study resources come together in one learning space—so you can focus on understanding more and moving forward with confidence.</p>
            <div className="ec-landing-hero-actions">
              <Link href="/batches" className="ec-landing-primary">Explore programmes <ArrowRight size={16}/></Link>
              <Link href="/login" className="ec-landing-secondary">Student login <ArrowUpRight size={15}/></Link>
            </div>
            <div className="ec-landing-audience" aria-label="Learning pathways">
              <span>IIT JEE</span><i/><span>NEET</span><i/><span>Class 11 & 12</span>
            </div>
          </div>

          <div className="ec-landing-hero-visual">
            <div className="ec-landing-photo-frame">
              <img src="https://images.unsplash.com/photo-1682203533347-10b924b3c253?auto=format&fit=crop&w=1400&q=88" alt="A student focused on learning" width="1400" height="1100" fetchPriority="high"/>
              <span className="ec-landing-photo-wash" aria-hidden="true"/>
              <div className="ec-landing-orbit" aria-hidden="true"><i/><i/></div>
            </div>
            <div className="ec-landing-phone" aria-label="Illustrative preview of the EduCore student learning space">
              <div className="ec-landing-phone-top"><span>EduCore<span>.</span></span><span className="ec-landing-phone-dot"/></div>
              <div className="ec-landing-phone-caption">YOUR LEARNING SPACE</div>
              <div className="ec-landing-phone-title">Pick up where you left off.</div>
              <div className="ec-landing-phone-lesson">
                <span className="ec-landing-phone-icon"><BookOpen size={16}/></span>
                <span><b>Physics</b><small>Concept lesson · 08</small></span>
                <ArrowRight size={14}/>
              </div>
              <div className="ec-landing-phone-progress"><span/></div>
              <div className="ec-landing-phone-footer"><span><CalendarDays size={13}/> Your plan</span><span><ChartNoAxesCombined size={13}/> Progress</span></div>
              <small className="ec-landing-phone-note">Illustrative interface preview</small>
            </div>
            <div className="ec-landing-visual-caption"><span/> LEARN · PRACTISE · REVIEW</div>
          </div>
        </div>
      </section>

      <section className="ec-landing-exams" aria-labelledby="ec-landing-exams-title">
        <div className="ec-landing-section-heading">
          <div><span className="ec-landing-overline">FIND YOUR STARTING POINT</span><h2 id="ec-landing-exams-title">Explore exam categories.</h2><p>Choose a learning path that fits your next goal.</p></div>
          <Link href="/batches" className="ec-landing-view-all">View all programmes <ArrowRight size={15}/></Link>
        </div>
        <div className="ec-landing-exam-grid">
          {examPaths.map(path=><article className="ec-landing-exam-card" key={path.title}>
            <Link href={path.href} className="ec-landing-exam-image" aria-label={'Explore '+path.title}>
              <img src={path.image} alt={path.alt} width="1000" height="620" loading="lazy"/>
              <span className="ec-landing-exam-image-arrow"><ArrowUpRight size={17}/></span>
            </Link>
            <div className="ec-landing-exam-copy">
              <span className="ec-landing-overline">{path.eyebrow}</span>
              <h3>{path.title}</h3>
              <p>{path.description}</p>
              <div className="ec-landing-tags">{path.tags.map(tag=><span key={tag}>{tag}</span>)}</div>
              <Link href={path.href}>Explore programme <ArrowRight size={14}/></Link>
            </div>
          </article>)}
        </div>
      </section>

      <section className="ec-landing-learning" aria-labelledby="ec-landing-learning-title">
        <div className="ec-landing-learning-heading">
          <span className="ec-landing-overline">ONE CONNECTED LEARNING EXPERIENCE</span>
          <h2 id="ec-landing-learning-title">Everything you need to keep learning, in its place.</h2>
          <p>Move between teaching, practice and support without losing sight of what you are working towards.</p>
          <Link href="/study" className="ec-landing-inline-link">Explore the learning space <ArrowRight size={15}/></Link>
        </div>
        <div className="ec-landing-tool-grid">
          {learningTools.map(({icon:Icon,title,copy,href},index)=><Link className="ec-landing-tool" href={href} key={title}>
            <span className="ec-landing-tool-index">0{index+1}</span>
            <span className="ec-landing-tool-icon"><Icon size={20} strokeWidth={1.7}/></span>
            <strong>{title}</strong><p>{copy}</p><span className="ec-landing-tool-arrow"><ArrowUpRight size={17}/></span>
          </Link>)}
        </div>
      </section>

      <section className="ec-landing-approach" aria-labelledby="ec-landing-approach-title">
        <div className="ec-landing-approach-visual">
          <img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85" alt="Students learning together" width="1200" height="900" loading="lazy"/>
          <div className="ec-landing-approach-note"><GraduationCap size={19}/><span>Learning built around understanding</span></div>
        </div>
        <div className="ec-landing-approach-copy">
          <span className="ec-landing-overline">A MORE THOUGHTFUL WAY TO PREPARE</span>
          <h2 id="ec-landing-approach-title">Strong concepts. Consistent practice. A clearer way forward.</h2>
          <p>Preparation is more than watching a class or completing a test. EduCore brings the parts of learning into one connected journey—so lessons, resources and practice can work together.</p>
          <ul>
            <li><BookOpen size={17}/> Learn through organised lessons and resources.</li>
            <li><ClipboardCheck size={17}/> Practise with tests and question sets.</li>
            <li><ChartNoAxesCombined size={17}/> Review progress and identify what to work on next.</li>
          </ul>
          <Link href="/batches" className="ec-landing-primary">Find your programme <ArrowRight size={15}/></Link>
        </div>
      </section>

      <section className="ec-landing-steps" aria-labelledby="ec-landing-steps-title">
        <div className="ec-landing-section-heading">
          <div><span className="ec-landing-overline">A CLEARER STUDY ROUTINE</span><h2 id="ec-landing-steps-title">A simple path from learning to progress.</h2></div>
          <span className="ec-landing-steps-aside">Built around the way students prepare.</span>
        </div>
        <div className="ec-landing-step-grid">
          {learningSteps.map(step=><article className="ec-landing-step" key={step.number}>
            <span>{step.number}</span><h3>{step.title}</h3><p>{step.copy}</p>
          </article>)}
        </div>
      </section>

      <section className="ec-landing-resources" aria-labelledby="ec-landing-resources-title">
        <div className="ec-landing-resources-copy">
          <span className="ec-landing-overline">STUDY BEYOND THE CLASSROOM</span>
          <h2 id="ec-landing-resources-title">Keep your learning resources close.</h2>
          <p>Find the material you need to revise, practise and return to the ideas that matter.</p>
          <Link href="/notes" className="ec-landing-inline-link">Browse study resources <ArrowRight size={15}/></Link>
        </div>
        <div className="ec-landing-resource-list">
          <Link href="/notes"><span><NotebookPen size={18}/></span><span><b>Notes & revision</b><small>Keep key ideas easy to revisit.</small></span><ArrowUpRight size={16}/></Link>
          <Link href="/pyqs"><span><BookOpen size={18}/></span><span><b>Previous year questions</b><small>Practise with exam-oriented questions.</small></span><ArrowUpRight size={16}/></Link>
          <Link href="/mock-tests"><span><ClipboardCheck size={18}/></span><span><b>Test series & practice</b><small>Check your understanding as you go.</small></span><ArrowUpRight size={16}/></Link>
          <Link href="/doubts"><span><CircleHelp size={18}/></span><span><b>Doubt support</b><small>Get help when a concept feels unclear.</small></span><ArrowUpRight size={16}/></Link>
        </div>
      </section>

      <section className="ec-landing-final-cta">
        <div><span className="ec-landing-overline">YOUR NEXT STEP STARTS HERE</span><h2>Ready to make your learning more focused?</h2><p>Explore programmes and find a place to begin.</p></div>
        <div className="ec-landing-final-actions"><Link href="/batches" className="ec-landing-cta-light">Explore programmes <ArrowRight size={15}/></Link><Link href="/contact" className="ec-landing-cta-outline">Talk to EduCore</Link></div>
      </section>
    </main>
    <PWFooter/>
  </div>;
}

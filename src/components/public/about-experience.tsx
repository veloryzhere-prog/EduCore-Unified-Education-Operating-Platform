'use client';

import {useEffect,useRef,type CSSProperties,type ReactNode} from 'react';
import {
  ArrowUpRight,BookOpen,CalendarDays,CheckCircle2,ClipboardCheck,
  FileText,LayoutDashboard,MessageCircle,PlayCircle,Search
} from 'lucide-react';
import styles from '@/app/about/about.module.css';

const capabilities = [
  {
    number:'01',
    title:'Classes and lessons',
    copy:'Follow live and recorded teaching, then return to the lesson when you need another explanation.',
    icon:PlayCircle
  },
  {
    number:'02',
    title:'Practice and assessments',
    copy:'Use question practice and tests to check understanding and make preparation active.',
    icon:ClipboardCheck
  },
  {
    number:'03',
    title:'Notes and revision',
    copy:'Keep notes and previous-year questions close to the topics you are working through.',
    icon:FileText
  },
  {
    number:'04',
    title:'Doubt support',
    copy:'Ask questions when a concept needs more attention and keep moving with clarity.',
    icon:MessageCircle
  }
];

const learningSteps = [
  {number:'01',title:'Learn',copy:'Build understanding through a clear lesson.',icon:BookOpen},
  {number:'02',title:'Practise',copy:'Work through questions and check your grasp.',icon:ClipboardCheck},
  {number:'03',title:'Revisit',copy:'Return to notes, lessons and previous questions.',icon:FileText},
  {number:'04',title:'Ask',copy:'Get help when a concept needs another look.',icon:MessageCircle}
];

function Reveal({children,className='',delay=0}:{children:ReactNode;className?:string;delay?:number}){
  const node = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const element = node.current;
    if(!element)return;
    element.dataset.revealReady = 'true';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      || document.documentElement.hasAttribute('data-ec-reduced-motion');
    if(reduced || !('IntersectionObserver' in window)){
      element.dataset.revealVisible = 'true';
      return;
    }
    const observer = new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){
        element.dataset.revealVisible = 'true';
        observer.disconnect();
      }
    },{threshold:0.12,rootMargin:'0px 0px -32px 0px'});
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);
  return <div
    ref={node}
    className={[styles.reveal,className].filter(Boolean).join(' ')}
    style={{transitionDelay:delay+'ms'} as CSSProperties}
  >
    {children}
  </div>;
}

function Wordmark(){
  return <span className={styles.wordmark} aria-label="EduCore">
    EduCore<span className={styles.wordmarkDot}>.</span>
  </span>;
}

function LearningWorkspacePreview(){
  return <div
    className={styles.previewFrame}
    role="img"
    aria-label="Illustrative EduCore learning workspace showing classes, practice, study resources and doubt support"
  >
    <div className={styles.previewTopbar}>
      <div className={styles.previewBrand}><span className={styles.previewBrandMark}>E</span><b>EduCore</b></div>
      <div className={styles.previewSearch}><Search size={13}/><span>Search your learning</span><kbd>⌘ K</kbd></div>
      <div className={styles.previewProfile}><span>EC</span></div>
    </div>
    <div className={styles.previewBody}>
      <aside className={styles.previewSidebar}>
        <small>LEARNING SPACE</small>
        <div className={styles.previewNavActive}><LayoutDashboard size={14}/><span>Overview</span></div>
        <div className={styles.previewNav}><PlayCircle size={14}/><span>Classes</span></div>
        <div className={styles.previewNav}><ClipboardCheck size={14}/><span>Practice</span></div>
        <div className={styles.previewNav}><FileText size={14}/><span>Study library</span></div>
        <div className={styles.previewNav}><MessageCircle size={14}/><span>Doubts</span></div>
        <div className={styles.previewSidebarBottom}><CalendarDays size={13}/><span>My schedule</span></div>
      </aside>
      <div className={styles.previewMain}>
        <div className={styles.previewPageHead}>
          <div>
            <span className={styles.previewKicker}>YOUR LEARNING SPACE</span>
            <h3>Make the next step count.</h3>
            <p>Classes, practice and study resources — together.</p>
          </div>
          <span className={styles.previewDate}>STUDENT WORKSPACE</span>
        </div>
        <div className={styles.previewSectionHead}><b>Pick up where you left off</b><span>YOUR LEARNING</span></div>
        <div className={styles.previewLesson}>
          <span className={styles.previewLessonIcon}><PlayCircle size={19}/></span>
          <div className={styles.previewLessonText}><small>LESSONS</small><b>Continue a class</b><span>Return to a live or recorded lesson.</span></div>
          <ArrowUpRight size={16}/>
        </div>
        <div className={styles.previewTileGrid}>
          <div className={styles.previewTile}>
            <span className={styles.previewTileIcon}><ClipboardCheck size={16}/></span>
            <b>Practice</b><small>Questions and tests</small>
          </div>
          <div className={styles.previewTile}>
            <span className={styles.previewTileIcon}><FileText size={16}/></span>
            <b>Study library</b><small>Notes and PYQs</small>
          </div>
          <div className={styles.previewTile}>
            <span className={styles.previewTileIcon}><MessageCircle size={16}/></span>
            <b>Doubt support</b><small>Ask and clarify</small>
          </div>
        </div>
      </div>
    </div>
    <div className={styles.previewCaption}><span/> A connected view of the learning experience</div>
  </div>;
}

export function AboutExperience(){
  return <div className={styles.page}>
    <a className={styles.skip} href="#about-main">Skip to the story</a>

    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Wordmark/>
        <div className={styles.headerRight}>
          <span>ABOUT EDUCORE</span>
          <a href="https://www.instagram.com/rahuldev.educore/" target="_blank" rel="noreferrer noopener">
            Follow the story <ArrowUpRight size={15}/>
          </a>
        </div>
      </div>
    </header>

    <main id="about-main">
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.heroCopy}>
          <Reveal>
            <p className={styles.eyebrow}><span/> THE EDUCORE STORY</p>
            <h1 id="about-title">Learning works better when it <em>connects.</em></h1>
            <p className={styles.heroIntro}>
              EduCore brings classes, practice, study resources and support into one considered learning experience — so students can focus on what they are here to do.
            </p>
            <div className={styles.heroActions}>
              <a href="#learning-flow" className={styles.primaryLink}>How the experience works <ArrowUpRight size={16}/></a>
              <span>BUILT AROUND THE LEARNING JOURNEY</span>
            </div>
          </Reveal>
        </div>
        <Reveal className={styles.heroVisual} delay={90}>
          <LearningWorkspacePreview/>
        </Reveal>
      </section>

      <section className={styles.introBand} aria-label="EduCore in brief">
        <Reveal className={styles.introLead}>
          <span className={styles.sectionIndex}>01 / THE IDEA</span>
          <h2>One place for the parts of learning that belong <em>together.</em></h2>
        </Reveal>
        <Reveal className={styles.introCopy} delay={80}>
          <p>Students move between teaching, questions, notes, revision and doubt-solving. EduCore is designed to bring those everyday parts of preparation closer together, with a clearer path from one to the next.</p>
        </Reveal>
      </section>

      <section className={styles.capabilities} aria-labelledby="capabilities-title">
        <Reveal className={styles.sectionHeading}>
          <div>
            <p className={styles.eyebrow}>WHAT COMES TOGETHER</p>
            <h2 id="capabilities-title">The tools students return to, in one place.</h2>
          </div>
          <p>Each part has a role. Together, they support a more continuous way to study.</p>
        </Reveal>
        <div className={styles.capabilityGrid}>
          {capabilities.map((item,index)=>{
            const Icon = item.icon;
            return <Reveal className={styles.capability} delay={index*55} key={item.number}>
              <div className={styles.capabilityTop}><span>{item.number}</span><Icon size={20} strokeWidth={1.7}/></div>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
              <span className={styles.capabilityArrow}><ArrowUpRight size={16}/></span>
            </Reveal>;
          })}
        </div>
      </section>

      <section className={styles.learningFlow} id="learning-flow" aria-labelledby="flow-title">
        <Reveal className={styles.flowHeading}>
          <div>
            <p className={styles.eyebrow}>A SIMPLE, CONNECTED FLOW</p>
            <h2 id="flow-title">From first lesson to confident revision.</h2>
          </div>
          <p>Learning rarely happens in a straight line. The experience should make it easy to move forward — and just as easy to return.</p>
        </Reveal>
        <div className={styles.flowGrid}>
          {learningSteps.map((step,index)=>{
            const Icon = step.icon;
            return <Reveal className={styles.flowStep} delay={index*60} key={step.number}>
              <div className={styles.flowStepTop}><span>{step.number}</span><Icon size={19}/></div>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </Reveal>;
          })}
        </div>
      </section>

      <section className={styles.principles} aria-labelledby="principles-title">
        <Reveal className={styles.principlesCopy}>
          <p className={styles.eyebrow}>WHAT GUIDES THE EXPERIENCE</p>
          <h2 id="principles-title">Clarity in the interface. <em>Purpose in every step.</em></h2>
          <p>Good education technology should make the work easier to understand, not add another layer to manage. That belief shapes how EduCore brings learning activities together.</p>
        </Reveal>
        <div className={styles.principleList}>
          <Reveal className={styles.principleRow}>
            <span>01</span><div><b>Keep learning connected</b><p>Move between classes, practice and resources without losing the thread.</p></div><CheckCircle2 size={18}/>
          </Reveal>
          <Reveal className={styles.principleRow} delay={65}>
            <span>02</span><div><b>Make the next step clear</b><p>Give students a useful place to continue, revisit or ask.</p></div><CheckCircle2 size={18}/>
          </Reveal>
          <Reveal className={styles.principleRow} delay={130}>
            <span>03</span><div><b>Respect the student's focus</b><p>Keep the experience organised, readable and centred on learning.</p></div><CheckCircle2 size={18}/>
          </Reveal>
        </div>
      </section>

      <section className={styles.closing} aria-labelledby="closing-title">
        <Reveal>
          <p className={styles.eyebrow}>THE EDUCORE STORY</p>
          <h2 id="closing-title">A clearer way to keep <em>moving forward.</em></h2>
          <p>Follow the EduCore journey and the work being shared through its official profile.</p>
          <a href="https://www.instagram.com/rahuldev.educore/" target="_blank" rel="noreferrer noopener">
            @rahuldev.educore <ArrowUpRight size={17}/>
          </a>
        </Reveal>
        <div className={styles.closingMark} aria-hidden="true"><span>E</span><i/><i/><i/></div>
      </section>
    </main>

    <footer className={styles.footer}>
      <Wordmark/>
      <span>LEARN WITH DIRECTION.</span>
      <p>© EduCore. A connected learning experience.</p>
    </footer>
  </div>;
}
'use client';

import {useEffect,useRef,type CSSProperties,type ReactNode} from 'react';
import {
  ArrowDown,ArrowUpRight,BookOpen,Check,ClipboardCheck,GraduationCap,
  Instagram,MessageCircle,NotebookPen,Play,Target,Users
} from 'lucide-react';
import styles from '@/app/about/about.module.css';

const learningSteps=[
  {number:'01',title:'Understand',copy:'Start with a clear explanation and a lesson that gives each concept a place.',icon:BookOpen},
  {number:'02',title:'Practise',copy:'Work through questions and tests to turn familiarity into understanding.',icon:ClipboardCheck},
  {number:'03',title:'Revisit',copy:'Return to notes, previous questions and recorded lessons when a topic needs another look.',icon:NotebookPen},
  {number:'04',title:'Move forward',copy:'Use what you have learned to choose a more confident next step.',icon:Target}
];

const capabilities=[
  {title:'Classes that stay within reach',copy:'Live and recorded lessons give learners a way to follow the teaching and return to important ideas.',icon:Play},
  {title:'Practice with a purpose',copy:'Tests and question practice help make understanding active, not just passive.',icon:ClipboardCheck},
  {title:'Resources worth returning to',copy:'Notes and previous-year questions keep revision material close to the work.',icon:NotebookPen},
  {title:'Support when a concept gets difficult',copy:'Doubt support gives learners a place to ask, clarify and keep going.',icon:MessageCircle}
];

const principles=[
  {number:'01',title:'Learning comes first',copy:'Every screen and every feature should make the next learning step easier to see.'},
  {number:'02',title:'Clarity over clutter',copy:'A calm, organised experience helps students focus on the subject in front of them.'},
  {number:'03',title:'Progress is personal',copy:'Preparation is not a race between learners. It is a series of better-informed steps.'},
  {number:'04',title:'Trust is part of the experience',copy:'Student information deserves careful handling, clear permissions and responsible access.'}
];

function Reveal({children,className='',delay=0}:{children:ReactNode;className?:string;delay?:number}){
  const node=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const element=node.current;
    if(!element)return;
    element.dataset.revealReady='true';
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.hasAttribute('data-ec-reduced-motion');
    if(reduced||!('IntersectionObserver' in window)){
      element.dataset.revealVisible='true';
      return;
    }
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){
        element.dataset.revealVisible='true';
        observer.disconnect();
      }
    },{threshold:0.12,rootMargin:'0px 0px -36px 0px'});
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);
  return <div ref={node} className={[styles.reveal,className].filter(Boolean).join(' ')} style={{transitionDelay:delay+'ms'} as CSSProperties}>{children}</div>;
}

function Wordmark(){
  return <div className={styles.wordmark} aria-label="EduCore">
    <span className={styles.wordmarkMark}><GraduationCap size={21} strokeWidth={1.8}/></span>
    <span>EduCore<span className={styles.wordmarkDot}>.</span></span>
  </div>;
}

export function AboutExperience(){
  return <div className={styles.page}>
    <a className={styles.skip} href="#about-main">Skip to the story</a>
    <header className={styles.header}>
      <Wordmark/>
      <div className={styles.headerLabel}><span/> ABOUT EDUCORE <b>—</b> A LEARNING PLATFORM</div>
    </header>

    <main id="about-main">
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.heroCopy}>
          <Reveal>
            <p className={styles.eyebrow}><span/> THE EDUCORE STORY</p>
            <h1 id="about-title">Learning with <em>direction.</em></h1>
            <p className={styles.heroIntro}>A clearer, more connected way to learn — bringing classes, practice, study resources and support into one considered experience.</p>
            <div className={styles.heroFoot}>
              <span className={styles.heroRule}/>
              <p>Understand the idea.<br/><strong>Make the next step count.</strong></p>
            </div>
          </Reveal>
        </div>
        <div className={styles.heroVisual}>
          <div className={styles.heroAura}/>
          <figure className={styles.heroImage}>
            <img src="https://images.unsplash.com/photo-1758270705172-07b53627dfcb?auto=format&fit=crop&w=1600&q=88" alt="Students studying together around a table" width="1600" height="1100" fetchPriority="high"/>
          </figure>
          <div className={styles.heroImageTag}><span/> LEARN TOGETHER, MOVE FORWARD</div>
          <div className={styles.heroImageIndex}>EDUCORE <b>01 / 04</b></div>
          <div className={styles.heroNote}>
            <span>THE IDEA</span>
            <p>Good learning is not about doing more at once. It is about knowing what to do next.</p>
          </div>
        </div>
        <div className={styles.heroBottom}>
          <span>BUILT AROUND THE LEARNING JOURNEY</span>
          <span className={styles.scrollHint}>SCROLL TO EXPLORE <ArrowDown size={14}/></span>
        </div>
      </section>

      <section className={styles.manifesto} aria-labelledby="manifesto-title">
        <Reveal className={styles.manifestoLabel}>
          <p className={styles.eyebrow}>WHY EDUCORE EXISTS</p>
          <span className={styles.manifestoIndex}>01 — THE BELIEF</span>
        </Reveal>
        <Reveal className={styles.manifestoMain}>
          <h2 id="manifesto-title">Learning should feel like a <em>journey,</em> not a collection of disconnected tasks.</h2>
          <p>Students move between lessons, questions, notes, revision and doubt-solving every day. EduCore brings those important parts closer together, so learners can spend less energy finding their next step and more energy taking it.</p>
        </Reveal>
      </section>

      <section className={styles.photoStory} aria-label="Learning in practice">
        <Reveal className={styles.photoStoryLarge}>
          <figure>
            <img src="https://images.unsplash.com/photo-1681927819878-8911f99b4d45?auto=format&fit=crop&w=1200&q=88" alt="A student reading and working through study material" width="1200" height="1000" loading="lazy"/>
            <figcaption><span>THE WORK OF LEARNING</span><b>Time to understand.</b></figcaption>
          </figure>
        </Reveal>
        <div className={styles.photoStorySide}>
          <Reveal>
            <p className={styles.eyebrow}>SMALL STEPS, REAL MOMENTUM</p>
            <h2>Make room for focus. Make progress visible.</h2>
            <p>From a first explanation to the final round of revision, the experience should stay organised, useful and easy to return to.</p>
          </Reveal>
          <Reveal className={styles.photoStorySmall} delay={100}>
            <figure>
              <img src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=85" alt="Notebook and study materials prepared for a focused study session" width="900" height="700" loading="lazy"/>
              <figcaption><span>ONE STEP AT A TIME</span><b>Keep going.</b></figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className={styles.journey} aria-labelledby="journey-title">
        <Reveal className={styles.sectionHeading}>
          <div><p className={styles.eyebrow}>A MORE CONNECTED WAY TO PREPARE</p><h2 id="journey-title">The learning loop.</h2></div>
          <p>Learning becomes more meaningful when every step supports the next — and when it is easy to return to the steps that matter.</p>
        </Reveal>
        <div className={styles.stepGrid}>
          {learningSteps.map((step,index)=>{
            const Icon=step.icon;
            return <Reveal className={styles.stepCard} delay={index*75} key={step.number}>
              <div className={styles.stepTop}><span>{step.number}</span><Icon size={21} strokeWidth={1.65}/></div>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
              <div className={styles.stepLine}><span/></div>
            </Reveal>;
          })}
        </div>
      </section>

      <section className={styles.platform} aria-labelledby="platform-title">
        <div className={styles.platformIntro}>
          <Reveal>
            <p className={styles.eyebrow}>WHAT COMES TOGETHER</p>
            <h2 id="platform-title">The parts of learning, in one place.</h2>
            <p>EduCore is shaped around the things students return to throughout their preparation — not around a long list of disconnected tools.</p>
          </Reveal>
          <Reveal className={styles.platformImage} delay={100}>
            <img src="https://images.unsplash.com/photo-1682203533347-10b924b3c253?auto=format&fit=crop&w=1100&q=88" alt="A student learning at a desk" width="1100" height="850" loading="lazy"/>
            <span>SPACE TO LEARN, ROOM TO GROW</span>
          </Reveal>
        </div>
        <div className={styles.capabilityGrid}>
          {capabilities.map((item,index)=>{
            const Icon=item.icon;
            return <Reveal className={styles.capability} delay={index*65} key={item.title}>
              <span className={styles.capabilityIcon}><Icon size={21} strokeWidth={1.7}/></span>
              <small>0{index+1}</small>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
              <Check className={styles.capabilityCheck} size={17}/>
            </Reveal>;
          })}
        </div>
      </section>

      <section className={styles.principles} aria-labelledby="principles-title">
        <div className={styles.principlesHead}>
          <Reveal>
            <p className={styles.eyebrow}>THE PRINCIPLES BEHIND THE PRODUCT</p>
            <h2 id="principles-title">A thoughtful platform starts with <em>what matters.</em></h2>
          </Reveal>
          <Reveal className={styles.principlesAside} delay={100}>
            <span className={styles.principleMark}><Target size={24}/></span>
            <p>Technology should make the learning experience feel more human, more understandable and more dependable.</p>
          </Reveal>
        </div>
        <div className={styles.principleList}>
          {principles.map(item=><Reveal className={styles.principleRow} key={item.number}>
            <span>{item.number}</span><h3>{item.title}</h3><p>{item.copy}</p><ArrowUpRight size={18}/>
          </Reveal>)}
        </div>
      </section>

      <section className={styles.closing} aria-labelledby="closing-title">
        <Reveal className={styles.closingCopy}>
          <p className={styles.eyebrow}>THE DIRECTION WE ARE BUILDING TOWARD</p>
          <h2 id="closing-title">Every lesson should lead <em>somewhere.</em></h2>
          <p>EduCore is being built around a simple idea: when teaching, practice, resources and support work together, students can give more attention to what matters most — learning.</p>
        </Reveal>
        <Reveal className={styles.closingVisual} delay={100}>
          <div className={styles.closingOrbit}/>
          <div className={styles.closingCore}><GraduationCap size={46} strokeWidth={1.3}/><span>EDUCORE</span></div>
          <div className={styles.closingChip+' '+styles.chipOne}><BookOpen size={17}/><span>Understand</span></div>
          <div className={styles.closingChip+' '+styles.chipTwo}><ClipboardCheck size={17}/><span>Practise</span></div>
          <div className={styles.closingChip+' '+styles.chipThree}><Users size={17}/><span>Progress</span></div>
        </Reveal>
      </section>
    </main>

    <footer className={styles.footer}>
      <Wordmark/>
      <div className={styles.footerStatement}>LEARN WITH DIRECTION. <span>BUILD WITH PURPOSE.</span></div>
      <div className={styles.footerSocial}>
        <span>THE PROFILE SHARED FOR EDUCORE</span>
        <a href="https://www.instagram.com/rahuldev.educore/" target="_blank" rel="noreferrer noopener" aria-label="Open Rahul Dev EduCore Instagram profile">
          <Instagram size={16}/><b>@rahuldev.educore</b><ArrowUpRight size={14}/>
        </a>
      </div>
      <p className={styles.copyright}>© EduCore. A connected learning experience.</p>
    </footer>
  </div>;
}

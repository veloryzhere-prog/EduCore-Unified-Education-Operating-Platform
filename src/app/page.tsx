import Link from 'next/link';
import {ArrowRight,ArrowUpRight,Atom,BookOpen,CalendarDays,ClipboardCheck,GraduationCap,MessageCircle,MonitorPlay,NotebookPen,Search,Stethoscope} from 'lucide-react';
import {uiSession} from '@/lib/ui-session';
import {safeNextPath} from '@/lib/auth-redirect';
import {getListings} from '@/lib/consumer/catalog';
import {trustLinks} from '@/lib/trust-content';
import {EduCoreLandingNav} from '@/components/public/landing-navigation';
import {LandingPromoBanner} from '@/components/public/landing-promo-banner';
import {LandingAuthGate} from '@/components/public/landing-auth-gate';
import {LandingPhoneLogin} from '@/components/public/landing-phone-login';
import {LandingCatalogue} from '@/components/public/landing-catalogue';

export const dynamic='force-dynamic';

const pathways=[
 {title:'IIT JEE',copy:'Engineering entrance preparation',href:'/batches?category=jee',Icon:Atom,tone:'lilac'},
 {title:'NEET',copy:'Medical entrance preparation',href:'/batches?category=neet',Icon:Stethoscope,tone:'yellow'},
 {title:'Class 11',copy:'Build strong school fundamentals',href:'/batches?category=class-11',Icon:BookOpen,tone:'peach'},
 {title:'Class 12',copy:'Board preparation and revision',href:'/batches?category=class-12',Icon:GraduationCap,tone:'cream'}
] as const;
const resources=[
 {title:'Learn',copy:'Return to recorded lessons and explore published learning material.',href:'/video-lectures',Icon:MonitorPlay},
 {title:'Practise',copy:'Find tests and structured question practice.',href:'/mock-tests',Icon:ClipboardCheck},
 {title:'Revise',copy:'Find notes, previous questions and revision resources.',href:'/notes',Icon:NotebookPen},
 {title:'Plan & connect',copy:'Organise your study routine and reach course support.',href:'/study',Icon:CalendarDays}
] as const;
const footerGroups=[
 {title:'Discover',links:[['All courses','/courses'],['All batches','/batches'],['Programmes','/programmes'],['Study centres','/centres'],['Admissions','/admission'],['Scholarships','/scholarships']]},
 {title:'Study',links:[['Notes','/notes'],['Previous year questions','/pyqs'],['Recorded lessons','/video-lectures'],['Mock tests','/mock-tests'],['Ask a doubt','/doubts'],['Study store','/store']]},
 {title:'EduCore',links:[['About us','/about'],['Faculty','/faculty'],['Results','/results'],['Contact','/contact'],['Help centre','/help'],['My applications','/admissions']]}
];

export default async function Home({searchParams}:{searchParams:Promise<{next?:string;authMode?:string;authError?:string;authNotice?:string}>}){
 const [session,q,catalog]=await Promise.all([uiSession(),searchParams,getListings('other')]);
 const next=safeNextPath(q.next);
 const initialMode=q.authMode==='register'?'register':'login';
 return <LandingAuthGate signedIn={session.signedIn} initialNext={next} initialMode={initialMode} initialAuthError={q.authError} initialAuthNotice={q.authNotice}><div className="ec-public-editorial">
  <EduCoreLandingNav signedIn={session.signedIn}/>
  <main id="main" className="ec-public-main">
   <section className="ec-public-hero" aria-labelledby="ec-public-title">
    <div className="ec-public-hero-copy">
     <span className="ec-public-overline"><span aria-hidden="true"/> Your next chapter starts here</span>
     <h1 id="ec-public-title">Learn with<br/>direction.<br/><em>Go further.</em></h1>
     <p>Find the right programme, build your study routine and stay connected to the people and resources that help you progress.</p>
     <div className="ec-public-hero-actions"><Link className="ec-public-button ec-public-primary" href="/courses">Explore courses <ArrowUpRight size={18}/></Link><Link className="ec-public-button ec-public-outline" href={session.signedIn?'/home':'/auth?mode=register'} data-auth-modal={session.signedIn?undefined:'true'}>{session.signedIn?'My learning':'Create account'} <ArrowRight size={17}/></Link></div>
     <form className="ec-public-search" role="search" action="/courses" method="get"><Search size={20} aria-hidden="true"/><input type="search" name="q" aria-label="Find a course" placeholder="Search for a course or subject" maxLength={100}/><button type="submit" aria-label="Search courses"><ArrowRight size={21}/></button></form>
    </div>
    <figure className="ec-public-hero-art"><img src="/brand/educore-learning-hero.webp" width={1200} height={800} alt="Two illustrated learners exploring ideas with books and a telescope" fetchPriority="high"/><figcaption><span>Make curiosity your advantage.</span><span aria-hidden="true">✳</span></figcaption></figure>
   </section>
   <section className="ec-public-pathways" aria-labelledby="ec-public-pathways-title">
    <div className="ec-public-section-head"><div><h2 id="ec-public-pathways-title">Choose your <em>learning path.</em></h2><p>Start with the goal that matters to you.</p></div><Link className="ec-public-text-link" href="/batches">Browse all batches <ArrowUpRight size={17}/></Link></div>
    <div className="ec-public-path-grid">{pathways.map(({title,copy,href,Icon,tone})=><Link key={href} href={href} className={'ec-public-path-card ec-public-tone-'+tone}><span className="ec-public-path-icon"><Icon size={31} strokeWidth={1.65}/></span><div><h3>{title}</h3><p>{copy}</p></div><ArrowUpRight className="ec-public-card-arrow" size={23}/></Link>)}</div>
   </section>
   <LandingCatalogue items={catalog.items} unavailable={catalog.unavailable}/>
   <LandingPromoBanner/>
   <section className="ec-public-resources" aria-labelledby="ec-public-resources-title">
    <div className="ec-public-section-head"><div><h2 id="ec-public-resources-title">A little progress,<br/><em>every day.</em></h2><p>One learning space for lessons, practice, planning and revision.</p></div><Link className="ec-public-text-link" href="/study">Open study space <ArrowUpRight size={17}/></Link></div>
    <div className="ec-public-resource-grid">{resources.map(({title,copy,href,Icon})=><Link className="ec-public-resource-card" href={href} key={href}><Icon size={30} strokeWidth={1.7}/><h3>{title}</h3><p>{copy}</p><ArrowUpRight size={19}/></Link>)}</div>
   </section>
   <section className="ec-public-account" aria-labelledby="ec-public-account-title"><div><h2 id="ec-public-account-title">{session.signedIn?'Pick up where you left off.':'Ready for your next step?'}</h2><p>{session.signedIn?'Return to your personal learning dashboard.':'One EduCore account connects your classes, resources and study tools.'}</p><Link className="ec-public-button ec-public-primary" href={session.signedIn?'/home':'/auth?mode=register'} data-auth-modal={session.signedIn?undefined:'true'}>{session.signedIn?'Open dashboard':'Create account'} <ArrowRight size={17}/></Link></div><div className="ec-public-account-form"><h3>{session.signedIn?'Continue learning':'Already have an account?'}</h3><LandingPhoneLogin signedIn={session.signedIn}/></div></section>
  </main>
  <footer className="ec-public-footer"><div className="ec-public-footer-main"><div><Link href="/" className="ec-public-wordmark" aria-label="EduCore home">EduCore<span>.</span></Link><p>Learn with direction.</p><Link href="/help" className="ec-public-text-link"><MessageCircle size={17}/> Help centre</Link></div>{footerGroups.map(group=><div key={group.title}><h3>{group.title}</h3>{group.links.map(([label,href])=><Link key={href} href={href}>{label}</Link>)}</div>)}</div><nav aria-label="Policies and support" className="ec-public-policy">{trustLinks.map(link=><Link href={link.href} key={link.href}>{link.title}</Link>)}<Link href="/sitemap">Sitemap</Link></nav><div className="ec-public-footer-bottom"><span>EduCore · VÉLORYZ Studio</span><span>Original illustration for EduCore</span></div></footer>
 </div></LandingAuthGate>;
}

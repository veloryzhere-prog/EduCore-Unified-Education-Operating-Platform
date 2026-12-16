import {PersistentRail} from './persistent-rail';
import {PreviewLabel} from './design';
import Link from 'next/link';
import {BookOpen,CalendarDays,FileCheck2,Compass,ArrowUpRight,GraduationCap,Settings,LogOut,NotebookPen,Video,MessageCircle,Library,ClipboardList,UserRound,ChevronDown,ChevronRight,Headphones} from 'lucide-react';
import {type ReactNode} from 'react';

import {endPreview} from '@/app/demo/actions';
import {signOut} from '@/app/auth/actions';

const groups=[
 {label:'LEARN ONLINE',links:[{id:'home',href:'/home',label:'Home',icon:GraduationCap},{id:'study',href:'/study',label:'Study',icon:NotebookPen},{id:'doubts',href:'/doubts',label:'My Doubts',icon:MessageCircle},{id:'community',href:'/community',label:'Community',icon:MessageCircle},{id:'assistant',href:'/ai',label:'Study assistant',icon:BookOpen},{id:'library',href:'/library',label:'Library',icon:Library}]},
 {label:'STUDY PACKS',links:[{id:'courses',href:'/batches',label:'Batches',icon:Compass},{id:'my-batches',href:'/my-batches',label:'My Batches',icon:GraduationCap},{id:'lectures',href:'/lectures',label:'All classes',icon:Video},{id:'tests',href:'/tests',label:'Test series',icon:ClipboardList},{id:'practice',href:'/mock-tests',label:'My tests',icon:FileCheck2},{id:'notes',href:'/notes',label:'Notes',icon:BookOpen},{id:'dpp',href:'/dpp',label:'Daily Practice',icon:ClipboardList},{id:'performance',href:'/performance',label:'My Performance',icon:FileCheck2},{id:'pyqs',href:'/py',label:'Previous year papers',icon:FileCheck2}]},
 {label:'MY ACCOUNT',links:[{id:'profile',href:'/profile',label:'Profile',icon:UserRound},{id:'events',href:'/events',label:'Upcoming events',icon:CalendarDays},{id:'admissions',href:'/admissions',label:'My applications',icon:GraduationCap},{id:'support',href:'/help',label:'Support',icon:Settings}]}
];
export function StudyFrame({children,email,active='home',preview=false}:{children:ReactNode;email?:string;active?:string;preview?:boolean}){
 const navGroups=preview?groups:groups.map(g=>({...g,links:g.links.filter(l=>l.id!=='doubts'&&l.id!=='community')}));
 const title=navGroups.flatMap(g=>g.links).find(n=>n.id===active)?.label||'Study';
 return <div className="studio studio-reference">
 <header className="studio-global-header"><Link href="/home" className="studio-global-brand" aria-label="EduCore home"><span className="studio-brand-mark"><GraduationCap size={21}/></span><strong>EduCore</strong></Link><Link href="/batches" className="studio-global-goal">Explore batches <ChevronRight size={15}/></Link><div className="studio-global-account">{preview&&!email?<Link href="/profile"><span className="studio-avatar"><UserRound size={17}/></span>Demo student <ChevronDown size={15}/></Link>:email?<Link href="/profile"><span className="studio-avatar"><UserRound size={17}/></span><span className="studio-account-email">{email}</span><ChevronDown size={15}/></Link>:<Link href="/auth">Log in <ArrowUpRight size={15}/></Link>}</div></header>
 <PersistentRail><nav aria-label="Learning studio">{navGroups.map(g=><div className="studio-nav-group" key={g.label}><span className="studio-nav-label">{g.label}</span>{g.links.map(({id,href,label,icon:Icon})=><Link href={href} key={id} aria-current={active===id?'page':undefined}><Icon size={18} strokeWidth={1.65}/><span>{label}</span></Link>)}</div>)}</nav><div className="studio-rail-end"><Link href="/help"><Headphones size={18}/> Help centre</Link>{preview&&!email?<form action={endPreview}><button><LogOut size={17}/> Exit demo</button></form>:email?<form action={signOut}><button><LogOut size={17}/> Sign out</button></form>:null}</div></PersistentRail>
 <div className="studio-main"><div className="studio-top"><span>{title}</span><div className="flex items-center gap-3">{preview&&<PreviewLabel/>}<Link href="/events">Events <CalendarDays size={17}/></Link></div></div><main id="main" className="studio-content">{children}</main></div></div>
}
export function StudyCard({id,subject,title,minutes,completed=false}:{id:string;subject:string;title:string;minutes:number;completed?:boolean}){return <Link href={'/study/'+id} className="studio-lesson"><div className={'studio-cover cover-'+id}><BookOpen size={32} strokeWidth={1.5}/><span>{subject}</span></div><div className="studio-lesson-text"><small>{minutes} min · Lesson & practice</small><h3>{title}</h3><span>{completed?'Completed — review':'Start lesson'} <ArrowUpRight size={16}/></span></div></Link>}

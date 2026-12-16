import Link from 'next/link';
import {BookOpen,CalendarDays,FileCheck2,Compass,ArrowUpRight,GraduationCap,Settings,LogOut,NotebookPen,Video,MessageCircle,Library,ClipboardList,UserRound,ChevronDown,ChevronRight,Headphones} from 'lucide-react';
import type {ReactNode} from 'react';
import {signOut} from '@/app/auth/actions';

const groups=[
 {label:'LEARN ONLINE',links:[{id:'home',href:'/workspaces',label:'Study',icon:NotebookPen},{id:'assistant',href:'/ai',label:'Study assistant',icon:MessageCircle},{id:'study',href:'/study',label:'Library',icon:Library}]},
 {label:'STUDY PACKS',links:[{id:'courses',href:'/batches',label:'Batches',icon:Compass},{id:'lectures',href:'/video-lectures',label:'All classes',icon:Video},{id:'tests',href:'/tests',label:'Test series',icon:ClipboardList},{id:'practice',href:'/mock-tests',label:'My tests',icon:FileCheck2},{id:'notes',href:'/notes',label:'Notes',icon:BookOpen},{id:'pyqs',href:'/pyqs',label:'Previous year papers',icon:FileCheck2}]},
 {label:'MY ACCOUNT',links:[{id:'profile',href:'/profile',label:'Profile',icon:UserRound},{id:'planner',href:'/workspaces#planner',label:'Study planner',icon:CalendarDays},{id:'admissions',href:'/admissions',label:'My applications',icon:GraduationCap},{id:'settings',href:'/workspaces#settings',label:'Preferences',icon:Settings}]}
];
export function StudyFrame({children,email,active='home'}:{children:ReactNode;email?:string;active?:string}){
 const title=groups.flatMap(g=>g.links).find(n=>n.id===active)?.label||'Study';
 return <div className="studio studio-reference">
 <header className="studio-global-header"><Link href="/" className="studio-global-brand" aria-label="EduCore home"><span className="studio-brand-mark"><GraduationCap size={21}/></span><strong>EduCore</strong></Link><Link href="/batches" className="studio-global-goal">Explore batches <ChevronRight size={15}/></Link><div className="studio-global-account">{email?<Link href="/profile"><span className="studio-avatar"><UserRound size={17}/></span><span className="studio-account-email">{email}</span><ChevronDown size={15}/></Link>:<Link href="/auth">Log in <ArrowUpRight size={15}/></Link>}</div></header>
 <aside className="studio-rail"><nav aria-label="Learning studio">{groups.map(g=><div className="studio-nav-group" key={g.label}><span className="studio-nav-label">{g.label}</span>{g.links.map(({id,href,label,icon:Icon})=><Link href={href} key={id} aria-current={active===id?'page':undefined}><Icon size={18} strokeWidth={1.65}/><span>{label}</span></Link>)}</div>)}</nav><div className="studio-rail-end"><Link href="/help"><Headphones size={18}/> Help centre</Link>{email?<form action={signOut}><button><LogOut size={17}/> Sign out</button></form>:null}</div></aside>
 <div className="studio-main"><div className="studio-top"><span>{title}</span><Link href="/workspaces#planner">My planner <CalendarDays size={17}/></Link></div><main id="main" className="studio-content">{children}</main></div></div>
}
export function StudyCard({id,subject,title,minutes,completed=false}:{id:string;subject:string;title:string;minutes:number;completed?:boolean}){return <Link href={'/study/'+id} className="studio-lesson"><div className={'studio-cover cover-'+id}><BookOpen size={32} strokeWidth={1.5}/><span>{subject}</span></div><div className="studio-lesson-text"><small>{minutes} min · Lesson & practice</small><h3>{title}</h3><span>{completed?'Completed — review':'Start lesson'} <ArrowUpRight size={16}/></span></div></Link>}

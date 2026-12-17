import type {ReactNode} from 'react';
import Link from 'next/link';
import {BookOpen,FileCheck2,PenTool,MessagesSquare,CalendarDays,GraduationCap,ChevronDown,Compass,ShieldCheck} from 'lucide-react';
import {InstituteFrame,InstituteHeading} from './institute-frame';
import {scopedLink} from '@/lib/os-registry.mjs';

const links=[{href:'/classes',label:'Classes',icon:CalendarDays},{href:'/learning',label:'Courses & lessons',icon:BookOpen},{href:'/assessments',label:'Tests & assignments',icon:FileCheck2},{href:'/calendar',label:'Schedule',icon:CalendarDays},{href:'/discussions',label:'Doubts & discussions',icon:MessagesSquare},{href:'/whiteboard',label:'Whiteboards',icon:PenTool}];
type Batch={id:string;title:string};
export function WorkspaceFrame({org,batch,batches=[],active,title,description,staff=false,admin=false,home,name,children}:{org:string;batch?:string;batches?:Batch[];active:string;title:string;description:string;staff?:boolean;admin?:boolean;home?:string;name:string;children:ReactNode}){
 const landing=home||scopedLink(admin?'/admin':staff?'/teacher':'/student',org);
 const role=landing.startsWith('/admin')?'admin':landing.startsWith('/teacher')?'teacher':'student';
 const roleName=role==='admin'?'Institute Admin OS':role==='teacher'?'Teacher OS':'Student OS';
 return <InstituteFrame role={role} org={org} batch={batch} name={name} active={active}><div className="ec-academic-workspace"><div className="ec-academic-breadcrumb"><Link href={landing}>{roleName}</Link><span aria-hidden="true">/</span><span>{title}</span></div><InstituteHeading title={title} description={description}>{batches.length>0&&<details className="academy-switch"><summary>{batches.find(x=>x.id===batch)?.title||'Choose a batch'}<ChevronDown size={16}/></summary><div>{batches.map(x=><Link key={x.id} aria-current={x.id===batch?'page':undefined} href={scopedLink(active,org,x.id)}>{x.title}</Link>)}</div></details>}</InstituteHeading><nav className="ec-academic-tabs" aria-label="Academic tools">{links.map(({href,label,icon:Icon})=><Link key={href} aria-current={active===href?'page':undefined} href={scopedLink(href,org,batch)}><Icon size={17}/>{label}</Link>)}</nav><div className="academy-body">{children}</div></div></InstituteFrame>
}
export function MetricStrip({items}:{items:{label:string;value:number|string;detail?:string}[]}){return <div className="academy-metrics">{items.map(item=><div key={item.label}><span>{item.label}</span><strong>{item.value}</strong>{item.detail&&<small>{item.detail}</small>}</div>)}</div>}
export function Chapter({title,subtitle,children,expanded=false}:{title:string;subtitle:string;children:ReactNode;expanded?:boolean}){return <details className="academy-chapter" open={expanded}><summary><div><strong>{title}</strong><small>{subtitle}</small></div><ChevronDown size={20}/></summary><div className="academy-chapter-content">{children}</div></details>}


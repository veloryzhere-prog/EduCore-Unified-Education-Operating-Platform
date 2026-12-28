import type {ReactNode} from 'react';
import Link from 'next/link';
import {BookOpen,FileCheck2,PenTool,MessagesSquare,CalendarDays,GraduationCap,ChevronDown,Compass,ShieldCheck} from 'lucide-react';
import {Brand} from '@/components/consumer/navigation';
import {signOut} from '@/app/auth/actions';
import {StudyFrame} from '@/components/study/studio';
import {Accordion,AccordionContent,AccordionItem,AccordionTrigger} from '@/components/ui/accordion';

const links=[{href:'/classes',label:'Classes',icon:CalendarDays},{href:'/learning',label:'Courses & lessons',icon:BookOpen},{href:'/assessments',label:'Tests & assignments',icon:FileCheck2},{href:'/calendar',label:'Schedule',icon:CalendarDays},{href:'/discussions',label:'Doubts & discussions',icon:MessagesSquare},{href:'/whiteboard',label:'Whiteboards',icon:PenTool}];
type Batch={id:string;title:string};
const studentActive:Record<string,string>={
 '/learning':'courses',
 '/classes':'schedule',
 '/assessments':'tests',
 '/calendar':'schedule',
 '/discussions':'practice',
 '/whiteboard':'practice',
};
export function WorkspaceFrame({org,batch,batches=[],active,title,description,staff=false,admin=false,home,name,children}:{org:string;batch?:string;batches?:Batch[];active:string;title:string;description:string;staff?:boolean;admin?:boolean;home?:string;name?:string;children:ReactNode}){
 const scope='?org='+encodeURIComponent(org)+(batch?'&batch='+encodeURIComponent(batch):'');
 const selected=batches.find(x=>x.id===batch);
 if(!staff&&!admin){
  const activeKey=studentActive[active]||'courses';
  return <StudyFrame active={activeKey}>
   <div className="ec-academic-student-context">
    <div><span>MY LEARNING</span><strong>{title}</strong></div>
    {batches.length>0&&<details className="ec-academic-student-batch"><summary><span>ACTIVE BATCH</span><strong>{selected?.title||'Choose a batch'}</strong><ChevronDown size={15}/></summary><div>{batches.map(x=><Link key={x.id} aria-current={x.id===batch?'page':undefined} href={active+'?org='+encodeURIComponent(org)+'&batch='+encodeURIComponent(x.id)}>{x.title}</Link>)}</div></details>}
   </div>
   <header className="ec-academic-student-heading"><span>COURSE WORKSPACE</span><h1>{title}</h1><p>{description}</p></header>
   <div className="academy-body ec-academic-student-body">{children}</div>
  </StudyFrame>;
 }
 return <div className="academy-shell"><aside className="academy-rail"><Brand/><Link className="academy-home" href={home||"/home"}><GraduationCap size={20}/> {admin?"Administration":staff?"Teaching":"My learning"}</Link><p className="academy-nav-label">ACADEMIC WORKSPACE</p><nav aria-label="Academic tools">{links.map(({href,label,icon:Icon})=><Link key={href} className={active===href?'academy-current':''} aria-current={active===href?'page':undefined} href={href+scope}><Icon size={19}/><span>{label}</span>{active===href&&<i aria-hidden="true"/>}</Link>)}{admin&&<><Link href={'/admin?org='+org}><ShieldCheck size={19}/> Administration</Link><Link href={'/admin/catalog?org='+org}>Public course catalog</Link></>}</nav><div className="academy-rail-bottom"><Link href="/courses"><Compass size={19}/> Explore courses</Link><form action={signOut}><button className="academy-signout">Sign out</button></form></div></aside><div className="academy-main"><header className="academy-top"><div className="academy-top-brandline"><Link href={home||"/home"}>{admin?"Administration":staff?"Teaching":"My learning"}</Link><span aria-hidden="true">/</span><strong>{title}</strong></div>{batches.length>0&&<details className="academy-switch"><summary>{selected?.title||'Choose a batch'}<ChevronDown size={16}/></summary><div>{batches.map(x=><Link key={x.id} aria-current={x.id===batch?'page':undefined} href={active+'?org='+org+'&batch='+x.id}>{x.title}</Link>)}</div></details>}</header><main id="main" className="academy-content"><section className="academy-heading"><div><span className="academy-kicker">{staff?'Teaching studio':'Learning workspace'}</span><h1>{title}</h1><p>{description}</p></div><span className="academy-role">{staff?'Staff workspace':'Learner workspace'}</span></section><div className="academy-body">{children}</div></main></div></div>;
}
export function MetricStrip({items}:{items:{label:string;value:number|string;detail?:string}[]}){return <div className="academy-metrics">{items.map(item=><div key={item.label}><span>{item.label}</span><strong>{item.value}</strong>{item.detail&&<small>{item.detail}</small>}</div>)}</div>}
export function Chapter({title,subtitle,children,expanded=false}:{title:string;subtitle:string;children:ReactNode;expanded?:boolean}){return <Accordion type="single" collapsible defaultValue={expanded?'chapter':undefined} className="academy-chapter"><AccordionItem value="chapter"><AccordionTrigger><span><strong>{title}</strong><small>{subtitle}</small></span></AccordionTrigger><AccordionContent><div className="academy-chapter-content">{children}</div></AccordionContent></AccordionItem></Accordion>}

import Link from 'next/link';
import {BookOpen,FileCheck2,PenTool,MessagesSquare,ArrowUpRight} from 'lucide-react';
import {CourseRegister} from '@/components/academic/course-register';
import {notFound,redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {allowedWorkspace,requiresMfa,workspaces} from '@/lib/workspaces.mjs';
import {signOut} from '@/app/auth/actions';
export const dynamic='force-dynamic';
export default async function Workspace({params,searchParams}:{params:Promise<{workspace:string}>,searchParams:Promise<{org?:string}>}){
 const {workspace}=await params;const query=await searchParams;
 if(!Object.hasOwn(workspaces,workspace))notFound();
 const ws=workspaces[workspace as keyof typeof workspaces];const {organizations,aal,supabase,user}=await access();
 const org=organizations.find(o=>o.id===query.org&&allowedWorkspace(workspace,o.roles))||(!query.org?organizations.find(o=>allowedWorkspace(workspace,o.roles)):undefined);
 if(!org)redirect('/workspaces');
 if(requiresMfa(org.roles)&&aal!=='aal2')redirect('/security');
 const {data:institution,error}=await supabase.from('ec_organizations').select('name').eq('id',org.id).single();
 if(error||!institution)throw new Error('Institution unavailable');
 const courseResult=workspace==='student'||workspace==='teacher'||workspace==='admin'?await supabase.from('ec_courses').select('id,title,status').eq('org_id',org.id).order('title'):null;
 if(courseResult?.error)throw new Error('Unable to load authorized courses');
 return <div className="shell academy-legacy-shell"><aside className="rail"><Link className="brand" href="/home"><span className="brandmark">E</span> EduCore</Link><p className="rail-label">{institution.name}</p><nav aria-label="Workspace"><Link className="active" href={'/'+workspace+'?org='+org.id}>Overview</Link>{(workspace==='student'||workspace==='teacher')&&<><Link href={'/learning?org='+org.id}>Curriculum & resources</Link><Link href={'/assessments?org='+org.id}>Assessments & grades</Link><Link href={'/discussions?org='+org.id}>Discussions & doubts</Link><Link href={'/whiteboard?org='+org.id}>Teaching whiteboards</Link><Link href={'/calendar?org='+org.id}>Schedule</Link><Link href={'/classes?org='+org.id}>Classroom schedule</Link></>}{!courseResult&&ws.sections.map(s=><span className="unavailable" key={s}>{s}<small>Planned</small></span>)}</nav><div className="rail-bottom"><Link href="/home">Home</Link><form action={signOut}><button className="text-button">Sign out</button></form></div></aside><div className="main-panel"><header className="workspace-header"><span>{ws.label}</span><span className="muted small">{user.email}</span></header><main id="main" className="dashboard academy-legacy-content"><p className="eyebrow">{institution.name} / Overview</p><h1>{ws.label}</h1><p className="muted">{ws.description}.</p><div className="dashboard-bar"><strong>Workspace overview</strong><span className="small muted">Institution workspace</span></div>{courseResult&&<div className="ec-quick-grid">{[{href:'/learning',title:'Curriculum',icon:BookOpen,detail:'Lessons and resources'},{href:'/assessments',title:'Assessments',icon:FileCheck2,detail:'Exams, assignments and grades'},{href:'/discussions',title:'Discussions',icon:MessagesSquare,detail:'Questions and replies'},{href:'/whiteboard',title:'Whiteboards',icon:PenTool,detail:'Saved teaching canvas'}].map(({href,title,icon:Icon,detail})=><Link key={href} className="ec-quick-card" href={href+'?org='+org.id}><Icon size={24}/><strong>{title}</strong><span>{detail}</span><ArrowUpRight size={17}/></Link>)}</div>}{courseResult?<section className="panel"><h2>{workspace==='admin'?'Institution courses':'Accessible courses'}</h2>{courseResult.data?.length?<CourseRegister courses={courseResult.data} org={org.id}/>:<div className="empty"><h3>No courses available</h3><p>Courses will appear here when authorized academic records are added.</p></div>}</section>:<section className="panel empty"><h2>Workspace established</h2><p>Domain-specific operations are not yet implemented. No simulated records are shown.</p></section>}{!courseResult&&<section className="panel"><h2>Planned workspace tools</h2><div className="course-list">{ws.sections.map(s=><div key={s}><span>{s}</span><span className="small muted">Not yet available</span></div>)}</div></section>}</main></div></div>
}


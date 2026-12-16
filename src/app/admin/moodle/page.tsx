import Link from 'next/link';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {getMoodleOverview,getMoodleCourseOutline} from '@/lib/moodle/client.mjs';
export const dynamic='force-dynamic';
export const revalidate=0;
type Overview=Awaited<ReturnType<typeof getMoodleOverview>>;
type Outline=Awaited<ReturnType<typeof getMoodleCourseOutline>>;
export default async function MoodleAdmin({searchParams}:{searchParams:Promise<{org?:string;course?:string}>}){
 const q=await searchParams;
 const {organizations,aal}=await access();
 const org=q.org?organizations.find(o=>o.id===q.org&&o.roles.includes('owner')):organizations.find(o=>o.roles.includes('owner'));
 if(!org)redirect('/workspaces');
 if(aal!=='aal2')redirect('/security');
 const base=process.env.MOODLE_BASE_URL,token=process.env.MOODLE_SERVICE_TOKEN,scope=process.env.MOODLE_ORG_ID;
 const configured=Boolean(base&&token&&scope===org.id);
 let overview:Overview|null=null,outline:Outline|null=null,error=false;
 if(base&&token&&configured){
  try{const config={base,token};overview=await getMoodleOverview(config);if(q.course&&/^\d+$/.test(q.course))outline=await getMoodleCourseOutline(config,Number(q.course));}
  catch{error=true;}
 }
 return <main id="main" className="dashboard"><Link className="button secondary" href={'/admin?org='+encodeURIComponent(org.id)}>Back to administration</Link><p className="eyebrow" style={{marginTop:24}}>Academic engine / Moodle</p><h1>Moodle integration</h1><p className="muted">Owner-only, read-only connection to the actual Moodle academic engine.</p><section className="panel"><h2>Connection status</h2>{!configured?<p className="notice">Not connected. Configure the institution-scoped Moodle HTTPS URL, service token and organization ID on the Worker. No simulated courses are displayed.</p>:error?<p role="alert" className="notice">Moodle request failed. Check the external service, HTTPS URL, account permissions and token in the Moodle administrator console.</p>:overview?<><p>Connected: {overview.site||'Moodle'} · {overview.release||'Release not reported'}</p>{overview.missing.length>0?<><p>Required web services are missing:</p><ul>{overview.missing.map(fn=><li key={fn}><code>{fn}</code></li>)}</ul></>:<p>Read-only academic service available.</p>}</>:null}<p className="small muted">The service credential stays server-side. No student identity synchronization or writes have been enabled.</p></section>{overview&&overview.missing.length===0&&<section className="panel"><h2>Service account courses</h2><div className="course-list">{overview.courses.map(c=><div key={c.id}><div><strong>{c.name}</strong><p className="small muted">{c.shortname} · {c.visible?'Visible':'Hidden'}</p></div><Link href={'/admin/moodle?org='+encodeURIComponent(org.id)+'&course='+c.id}>View outline</Link></div>)}</div>{overview.courses.length===0&&<p>No courses assigned to the dedicated Moodle service account.</p>}</section>}{outline&&<section className="panel"><h2>Course outline</h2>{outline.map((s,i)=><div key={i}><h3>{s.name||'Section'}</h3><div className="course-list">{s.modules.map((m,j)=><div key={j}><span>{m.name}</span><span>{m.type}</span></div>)}</div></div>)}</section>}</main>;
}

import Link from 'next/link';
import {ArrowUpRight,BookOpen,GraduationCap,Presentation,Users,Building2,ShieldCheck,LogOut,Compass} from 'lucide-react';
import {access} from '@/lib/access';
import {workspaceEntries,osNames} from '@/lib/os-registry.mjs';
import {allowedWorkspace} from '@/lib/workspaces.mjs';
import {signOut} from '@/app/auth/actions';
export const dynamic='force-dynamic';
const cards={
 student:{icon:GraduationCap,description:'Your enrolled batches, lessons, assignments and academic progress.'},
 teacher:{icon:Presentation,description:'Assigned batches, curriculum, classes, attendance and assessments.'},
 parent:{icon:Users,description:'Verified linked learners, attendance and progress reports.'},
 admin:{icon:Building2,description:'Institution records, courses, membership, access and oversight.'}
};
export default async function Workspaces({searchParams}:{searchParams:Promise<{notice?:string;study?:string}>}){
 const q=await searchParams,{organizations,user,supabase,aal}=await access();
 const entries=workspaceEntries(organizations,aal);
 const names=organizations.length?await supabase.from('ec_organizations').select('id,name').in('id',organizations.map(o=>o.id)):null;
 if(names?.error)throw Error('Institution names unavailable');
 const label=(id:string)=>names?.data?.find(o=>o.id===id)?.name||'Institution';
 const financeOnly=organizations.filter(o=>allowedWorkspace('commerce',o.roles)&&!allowedWorkspace('admin',o.roles));
 return <div className="ec-launch"><header className="ec-launch-top"><Link href="/" className="ei-brand"><GraduationCap size={25}/>EduCore</Link><span>{user.email}</span><form action={signOut}><button type="submit"><LogOut size={17}/> Sign out</button></form></header><main id="main" className="ec-launch-main"><div className="ec-launch-heading"><div><h1>Your workspaces</h1><p>Open your personal learning space or select an institution and authorized role.</p></div><Link href="/help">Help centre <ArrowUpRight size={16}/></Link></div>{q.notice==='password'&&<p role="status" className="ei-notice">Password updated.</p>}<section className="ec-launch-personal"><div className="ec-launch-icon"><BookOpen size={26}/></div><div><h2>Personal learning</h2><p>Free lessons, study planner and your own learning preferences.</p></div><Link href="/student">Open Student OS <ArrowUpRight size={18}/></Link></section><section><h2 className="ec-launch-section-title">Institution workspaces</h2>{!entries.length?<div className="ec-launch-empty"><h3>No institution workspace assigned</h3><p>Your personal learning space is available now. Contact your institution to arrange enrollment or a verified staff or guardian role.</p><Link href="/courses">Explore courses <Compass size={16}/></Link></div>:<div className="ec-launch-grid">{entries.map(e=>{const {icon:Icon,description}=cards[e.role as keyof typeof cards];return <article key={e.org+':'+e.role} className="ec-launch-card"><div className="ec-launch-card-top"><span className={'ec-launch-icon ec-os-'+e.role}><Icon size={25}/></span><small>{label(e.org)}</small></div><h3>{osNames[e.role as keyof typeof osNames]}</h3><p>{description}</p><Link href={e.href}>{e.verificationRequired?<><ShieldCheck size={16}/> Verify & open</>:<>Open workspace <ArrowUpRight size={16}/></>}</Link></article>})}</div>}</section>{financeOnly.length>0&&<section><h2 className="ec-launch-section-title">Authorized operations</h2>{financeOnly.map(o=><Link className="ec-launch-operation" key={o.id} href={'/commerce?org='+encodeURIComponent(o.id)}>Admissions & commerce · {label(o.id)} <ArrowUpRight size={16}/></Link>)}</section>}<footer className="ec-launch-foot"><span>Looking for the sample platform?</span><Link href="/home?demo=1">Explore the development demo <ArrowUpRight size={15}/></Link></footer></main></div>
}

import Link from 'next/link';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {workspaceEntries,osNames} from '@/lib/os-registry.mjs';
import {signOut} from '@/app/auth/actions';
import {BoltShell} from '@/components/bolt/shell';
export const dynamic='force-dynamic';
export default async function Workspaces({searchParams}:{searchParams:Promise<{notice?:string;study?:string}>}){
 const q=await searchParams;
 // Preserve former planner deep links.
 if(q.study||q.notice){const params=new URLSearchParams();if(q.study)params.set('study',q.study);if(q.notice)params.set('notice',q.notice);redirect('/home?'+params.toString()+(q.study?'#planner':''));}
 const {supabase,organizations,aal}=await access();
 const entries=workspaceEntries(organizations,aal).filter(entry=>entry.role!=='student');
 const finance=organizations.filter(org=>org.roles.includes('finance')).map(org=>({role:'commerce',org:org.id,href:'/commerce?org='+encodeURIComponent(org.id),verificationRequired:aal!=='aal2'}));
 const assigned=[...entries,...finance];
 const orgIds=[...new Set(assigned.map(item=>item.org))];
 const names=orgIds.length?await supabase.from('ec_organizations').select('id,name').in('id',orgIds):null;
 const institutionNames=new Map((names?.data||[]).map(row=>[row.id,row.name]));
 return <BoltShell active="workspaces"><div className="ec-campusly-page"><header className="ph"><div><h1>Choose your workspace</h1><p>Access is determined by your active institution memberships. Switching does not change your role.</p></div><form action={signOut}><button className="btn">Sign out</button></form></header>
 <section className="card ec-cp-private-state"><div><h2>Personal learning</h2><p>Open your study dashboard and personal learning tools.</p><Link className="btn pri" href="/home">Open learning dashboard</Link></div></section>
 <section aria-label="Assigned institution workspaces"><h2>Institution workspaces</h2>{assigned.length?<div className="ec-course-grid">{assigned.map(entry=>{const label=entry.role==='commerce'?'Finance & operations':osNames[entry.role as keyof typeof osNames];const url=entry.verificationRequired?'/security?next='+encodeURIComponent(entry.href):entry.href;return <article className="card ec-course-card" key={entry.role+':'+entry.org}><div className="ec-course-card-copy"><span>{institutionNames.get(entry.org)||'Assigned institution'}</span><h3>{label}</h3><p>{entry.verificationRequired?'Authenticator verification required.':'Access your assigned institution workspace.'}</p><Link className="btn pri" href={url}>{entry.verificationRequired?'Verify and open':'Open workspace'}</Link></div></article>})}</div>:<div className="card ec-cp-empty"><strong>No institution workspaces assigned</strong><p>You can use personal learning tools. Contact your institution for approved access.</p><Link href="/help">Get help</Link></div>}</section>
 </div></BoltShell>;
}

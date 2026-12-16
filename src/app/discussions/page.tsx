import {DemoPage} from '@/components/study/demo-page';
import {DemoCommunity} from '@/components/study/demo-learning';
import {WorkspaceFrame,MetricStrip,Chapter} from '@/components/academic/workspace-frame';
import {ActionButton} from '@/components/academic/action-button';
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {discussionAction} from './actions';
export const dynamic='force-dynamic';
export default async function Discussions({searchParams}:{searchParams:Promise<{org?:string;batch?:string;notice?:string}>}){
 const q=await searchParams;if(process.env.EDUCORE_LIVE_STUDENT_DATA!=='1'&&!q.org&&!q.batch)return <DemoPage active="assistant"><DemoCommunity/></DemoPage>;const {supabase,organizations,aal,user}=await access();
 const org=organizations.find(o=>(!q.org||q.org===o.id)&&o.roles.some(r=>['owner','admin','teacher','student'].includes(r)));
 if(!org)redirect('/workspaces');
 if(org.roles.some(r=>['owner','admin','teacher','finance','support','moderator'].includes(r))&&aal!=='aal2')redirect('/security');
 const br=await supabase.from('ec_batches').select('id,title').eq('org_id',org.id).order('title').limit(200);if(br.error)throw Error('Batch access unavailable');
 const batches=br.data||[],batch=q.batch?batches.find(b=>b.id===q.batch):batches[0];
 if(!batch)return <main className="dashboard"><Link href="/learning">← Learning</Link><h1>Discussions</h1><p>No authorized batch selected.</p></main>;
 const o=org.id,b=batch.id;
 let manage=org.roles.some(r=>r==='owner'||r==='admin');
 if(!manage&&org.roles.includes('teacher')){const r=await supabase.from('ec_teacher_assignments').select('batch_id').eq('org_id',o).eq('batch_id',b).eq('user_id',user.id).maybeSingle();if(r.error)throw Error('Teacher access unavailable');manage=!!r.data}
 const [dr,rr]=await Promise.all([supabase.from('ec_discussions').select('*').eq('org_id',o).eq('batch_id',b).order('created_at',{ascending:false}).limit(100),supabase.from('ec_discussion_replies').select('*').eq('org_id',o).eq('batch_id',b).order('created_at').limit(1000)]);
 if(dr.error||rr.error)throw Error('Discussion records unavailable');
 function Fields({op,id}:{op:string;id?:string}){return <><input type="hidden" name="org" value={o}/><input type="hidden" name="batch" value={b}/><input type="hidden" name="op" value={op}/>{id&&<input type="hidden" name="id" value={id}/>}</>}
 return <WorkspaceFrame org={o} batch={b} batches={batches} active="/discussions" title="Discussions & doubts" description="Ask a question, review replies and learn with your batch." staff={manage} admin={org.roles.some(r=>r==="owner"||r==="admin")}><MetricStrip items={[{label:"Threads",value:dr.data?.length||0},{label:"Replies",value:rr.data?.length||0},{label:"Open discussions",value:(dr.data||[]).filter(d=>!d.locked).length}]}/>{q.notice&&<p role="status" className="notice">{q.notice==='saved'?'Saved.':'Operation rejected.'}</p>}<section className="panel"><h2>Start discussion</h2><form action={discussionAction} className="fields"><Fields op="create"/><label>Subject<input name="title" required maxLength={180}/></label><label>Message<textarea name="body" required maxLength={10000}/></label><ActionButton pending="Posting…">Post discussion</ActionButton></form></section>{(dr.data||[]).map(d=><section className="panel" key={d.id}><h2>{d.title}</h2><p className="small muted">{d.author_id===user.id?'You':'Batch member'} · {new Date(d.created_at).toISOString()} · {d.locked?'Locked':'Open'}</p><p style={{whiteSpace:'pre-wrap'}}>{d.body}</p>{(rr.data||[]).filter(r=>r.discussion_id===d.id).map(r=><div className="panel" key={r.id}><p className="small muted">{r.author_id===user.id?'You':'Batch member'} · {new Date(r.created_at).toISOString()}</p><p style={{whiteSpace:'pre-wrap'}}>{r.body}</p></div>)}{!d.locked&&<form action={discussionAction} className="fields"><Fields op="reply" id={d.id}/><label>Reply<textarea name="body" required maxLength={10000}/></label><ActionButton pending="Posting…">Post reply</ActionButton></form>}{manage&&<form action={discussionAction}><Fields op="lock" id={d.id}/><input type="hidden" name="locked" value={String(!d.locked)}/><button className="button secondary">{d.locked?'Reopen discussion':'Lock discussion'}</button></form>}</section>)}</WorkspaceFrame>
}
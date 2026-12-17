import {WorkspaceFrame,MetricStrip,Chapter} from '@/components/academic/workspace-frame';
import {ActionButton} from '@/components/academic/action-button';
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {academicContext} from '@/lib/academic/context';
import {boardAction} from './actions';
import {BoardCanvas} from './canvas';
export const dynamic='force-dynamic';
export default async function Whiteboard({searchParams}:{searchParams:Promise<{org?:string;batch?:string;board?:string;notice?:string}>}){
 const q=await searchParams,{supabase,org,admin,manage,batches,batch,home,name}=await academicContext(q);
 if(!batch)return <WorkspaceFrame name={name} org={org.id} batches={batches} active="/whiteboard" title="Whiteboards" description="Choose an authorized batch." home={home} staff={manage} admin={admin}><section className="panel">No authorized batch selected.</section></WorkspaceFrame>;
 const o=org.id,b=batch.id;
 const list=await supabase.from('ec_whiteboards').select('id,title,published,revision').eq('org_id',o).eq('batch_id',b).order('created_at',{ascending:false}).limit(100);
 if(list.error)throw Error('Boards unavailable');
 const boards=list.data||[],selected=q.board?boards.find(x=>x.id===q.board):boards[0];
 const row=selected?await supabase.from('ec_whiteboards').select('elements').eq('org_id',o).eq('batch_id',b).eq('id',selected.id).single():null;if(row?.error)throw Error('Drawing unavailable');
 return <WorkspaceFrame name={name} org={o} batch={b} batches={batches} active="/whiteboard" title={manage?"Teaching canvas":"Whiteboards"} description="Visual explanations and saved classroom diagrams." staff={manage} admin={admin} home={home}><MetricStrip items={[{label:"Available boards",value:boards.length},{label:"Published",value:boards.filter(x=>x.published).length}]}/>{q.notice&&<p role="status" className="notice">{q.notice==='saved'?'Saved.':'Save rejected or revision changed. Reload before retrying.'}</p>}{manage&&<form className="panel fields" action={boardAction}><input type="hidden" name="org" value={o}/><input type="hidden" name="batch" value={b}/><input type="hidden" name="op" value="create"/><label>Board title<input name="title" required maxLength={180}/></label><ActionButton pending="Creating board…">Create whiteboard</ActionButton></form>}<div className="panel course-list">{boards.map(x=><Link key={x.id} href={'/whiteboard?org='+o+'&batch='+b+'&board='+x.id}>{x.title} {manage?(x.published?'· Published':'· Draft'):''}</Link>)}{!boards.length&&<p>No boards yet.</p>}</div>{selected&&<section className="panel"><h2>{selected.title}</h2><BoardCanvas key={selected.id+':'+selected.revision} id={selected.id} org={o} batch={b} revision={selected.revision} elements={row?.data?.elements} editable={manage}/>{manage&&<form action={boardAction}><input type="hidden" name="org" value={o}/><input type="hidden" name="batch" value={b}/><input type="hidden" name="id" value={selected.id}/><input type="hidden" name="revision" value={selected.revision}/><input type="hidden" name="op" value="publish"/><input type="hidden" name="published" value={String(!selected.published)}/><button className="button secondary">{selected.published?'Hide from students':'Publish saved snapshot'}</button></form>}</section>}</WorkspaceFrame>
}

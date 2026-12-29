import {redirect} from 'next/navigation';
import {connectQuery} from '@/features/student/connect/contracts.mjs';
import {WorkspaceFrame} from '@/components/academic/workspace-frame';
import {StudyFrame} from '@/components/study/studio';
import {ActionButton} from '@/components/academic/action-button';
import Link from 'next/link';
import {Search,MessageCircle,Plus,Filter,ArrowUpRight,ShieldCheck} from 'lucide-react';
import {academicContext} from '@/lib/academic/context';
import {discussionAction} from './actions';
export const dynamic='force-dynamic';
type Thread={id:string;title:string;body:string;created_at:string;author_id:string;locked:boolean;};
function displayDate(value:string){return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'}).format(new Date(value))}
function displayAge(value:string){return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}).format(new Date(value))}
export default async function Discussions({searchParams}:{searchParams:Promise<{org?:string;batch?:string;notice?:string;thread?:string;search?:string;sort?:string;status?:string;compose?:string;mine?:string}>}){
 const q=await searchParams;
 if(!q.org&&!q.batch)redirect('/community');
 const {supabase,user,org,admin,manage,batches,batch,home,name}=await academicContext(q);
 if(!batch)return <WorkspaceFrame name={name} org={org.id} batches={batches} active="/discussions" title="Discussions" description="Choose an authorized batch." home={home} staff={manage} admin={admin}><section className="panel">No authorized batch selected.</section></WorkspaceFrame>;
 const o=org.id,b=batch.id;
 const [dr,rr]=await Promise.all([
  supabase.from('ec_discussions').select('*').eq('org_id',o).eq('batch_id',b).order('created_at',{ascending:false}).limit(100),
  supabase.from('ec_discussion_replies').select('*').eq('org_id',o).eq('batch_id',b).order('created_at').limit(1000)
 ]);
 if(dr.error||rr.error)throw Error('Discussion records unavailable');
 const threads=(dr.data||[]) as Thread[];
 const replies=rr.data||[];
 const search=connectQuery(q.search,180).toLowerCase();
 const status=['unanswered','answered','locked'].includes(q.status||'')?q.status!:'all';
 const mine=q.mine==='1';
 const scopedThreads=mine?threads.filter(thread=>thread.author_id===user.id):threads;
 const sort=q.sort==='active'?'active':'newest';
 const visible=scopedThreads.filter(thread=>{
  const count=replies.filter(reply=>reply.discussion_id===thread.id).length;
  const matches=!search||(thread.title+' '+thread.body).toLowerCase().includes(search);
  const statusMatches=status==='unanswered'?count===0&&!thread.locked:status==='answered'?count>0:status==='locked'?thread.locked:true;
  return matches&&statusMatches;
 }).sort((a,b)=>sort==='active'?replies.filter(reply=>reply.discussion_id===b.id).length-replies.filter(reply=>reply.discussion_id===a.id).length:b.created_at.localeCompare(a.created_at));
 const selected=visible.find(thread=>thread.id===q.thread)||visible[0]||null;
 const selectedReplies=selected?replies.filter(reply=>reply.discussion_id===selected.id):[];
 const counts={all:scopedThreads.length,unanswered:scopedThreads.filter(thread=>!thread.locked&&!replies.some(reply=>reply.discussion_id===thread.id)).length,answered:scopedThreads.filter(thread=>replies.some(reply=>reply.discussion_id===thread.id)).length,locked:scopedThreads.filter(thread=>thread.locked).length};
 const href=(params:Record<string,string|undefined>)=>{const values={org:o,batch:b,sort,status,search:search||undefined,mine:mine?'1':undefined,...params};const queryString=Object.entries(values).filter((entry):entry is [string,string]=>!!entry[1]).map(([key,value])=>encodeURIComponent(key)+'='+encodeURIComponent(value)).join('&');return '/discussions?'+queryString};
 function Fields({op,id}:{op:string;id?:string}){return <><input type="hidden" name="org" value={o}/><input type="hidden" name="batch" value={b}/>{mine&&<input type="hidden" name="mine" value="1"/>}<input type="hidden" name="op" value={op}/>{id&&<input type="hidden" name="id" value={id}/>}</>}
 return <StudyFrame active={mine?"doubts":"community"} email={user.email||undefined} compact><div id="discussions-content" className="ed-discussion-reference-page ec6-discussion">
  <header className="ed-discussion-reference-heading"><div><h1>{mine?'My doubts':'Discussions'}</h1><p>{batch.title} · {mine?'Questions you started in this course':'Course Q&A and student conversations'}</p></div><Link href={home||'/home'}>Back to learning space</Link></header>
  <p className="ec6-note"><ShieldCheck size={18}/> Course posts can be read by permitted course members and teaching staff. Do not share personal contact details or private records. <Link href={'/account/records?org='+encodeURIComponent(o)+'#support'}>Report a concern</Link>.</p>
  <p className="ec6-note">Showing up to 100 recent threads and 1,000 recorded replies. Counts and filters apply to the loaded records.</p>
  {q.notice&&<p role="status" className="notice">{q.notice==='saved'?'Your discussion was saved.': 'That action could not be completed.'}</p>}
  <section className="ed-discussion-workspace">
   <aside className="ed-discussion-left">
    <a href={href({compose:"1"})+"#new-thread"} className="ed-discussion-new"><Plus size={17}/>{mine?'Ask a doubt':'New Thread'}</a>
    <details className="ed-discussion-compose" id="new-thread" open={q.compose==='1'}>
     <summary>Write a new thread</summary>
     <form action={discussionAction}><Fields op="create"/><label>Subject<input name="title" required maxLength={180} placeholder="What would you like to ask?"/></label><label>Message<textarea name="body" required maxLength={10000} placeholder="Add context to your question…"/></label><button type="submit">Post discussion</button></form>
    </details>
    <h3>COURSES</h3>
    {batches.map(item=><Link key={item.id} href={href({batch:item.id,thread:undefined})} aria-current={item.id===b?'page':undefined}>{item.title}<span>{item.id===b?threads.length:''}</span></Link>)}
    <h3>CATEGORIES</h3>
    <Link href={href({status:'all',mine:undefined,thread:undefined})} aria-current={!mine&&status==='all'?'page':undefined}>All discussions <span>{threads.length}</span></Link>
    <Link href={href({status:'all',mine:'1',thread:undefined})} aria-current={mine?'page':undefined}>My doubts <span>{threads.filter(thread=>thread.author_id===user.id).length}</span></Link>
    <Link href={href({status:'unanswered',thread:undefined})} aria-current={status==='unanswered'?'page':undefined}>Unanswered <span>{counts.unanswered}</span></Link>
    <Link href={href({status:'answered',thread:undefined})} aria-current={status==='answered'?'page':undefined}>Answered <span>{counts.answered}</span></Link>
    <Link href={href({status:'locked',thread:undefined})} aria-current={status==='locked'?'page':undefined}>Locked <span>{counts.locked}</span></Link>
   </aside>
   <section className="ed-discussion-list" aria-label="Discussion thread list">
    <form method="get" action="/discussions" className="ed-discussion-search"><Search size={17}/><input type="hidden" name="org" value={o}/><input type="hidden" name="batch" value={b}/><input type="hidden" name="status" value={status}/><input type="hidden" name="sort" value={sort}/>{mine&&<input type="hidden" name="mine" value="1"/>}<input name="search" maxLength={180} defaultValue={search} placeholder="Search discussions…" aria-label="Search discussions"/><button type="submit" aria-label="Search"><Search size={15}/></button></form>
    <div className="ed-discussion-tabs"><div><Link href={href({sort:'newest',thread:undefined})} aria-current={sort==='newest'?'page':undefined}>Newest</Link><Link href={href({sort:'active',thread:undefined})} aria-current={sort==='active'?'page':undefined}>Active</Link></div><details><summary><Filter size={13}/> Filter</summary><div><Link href={href({status:'all',thread:undefined})}>All threads</Link><Link href={href({status:'unanswered',thread:undefined})}>Unanswered</Link><Link href={href({status:'answered',thread:undefined})}>Answered</Link></div></details></div>
    {visible.length?visible.map((thread,index)=><div key={thread.id}>{(index===0||displayDate(visible[index-1].created_at)!==displayDate(thread.created_at))&&<div className="ed-discussion-date">{displayDate(thread.created_at)}</div>}<Link className="ed-discussion-thread" href={href({thread:thread.id})} aria-current={selected?.id===thread.id?'page':undefined}><strong>{thread.title}</strong><small>{thread.author_id===user.id?'You':'Course member'} · {displayAge(thread.created_at)}</small><span>{replies.filter(reply=>reply.discussion_id===thread.id).length} {replies.filter(reply=>reply.discussion_id===thread.id).length===1?'Answer':'Answers'} · {thread.locked?'Locked':'Open'}</span></Link></div>):<div className="ed-discussion-empty">{mine?'You have not asked a question in this course yet. Start a thread and follow the replies here.':'No discussion threads match this filter. Try another category or start a new thread.'}</div>}
   </section>
   <article className="ed-discussion-detail">
    {selected?<><h2>{selected.title}</h2><div className="ed-discussion-author"><span className="ed-discussion-avatar">{selected.author_id===user.id?'Y':'S'}</span><div><strong>{selected.author_id===user.id?'You':'Course member'}</strong><small>{displayAge(selected.created_at)} in {batch.title}</small></div></div><div className="ed-discussion-body">{selected.body}</div><h3 className="ed-discussion-replies-title">{selectedReplies.length} {selectedReplies.length===1?'Answer':'Answers'}</h3>
     {selectedReplies.map(reply=><div className="ed-discussion-reply" key={reply.id}><strong>{reply.author_id===user.id?'You':'Course member'}</strong><small>{displayAge(reply.created_at)}</small><p>{reply.body}</p></div>)}
     {selected.locked?<p className="ed-discussion-locked">This discussion is locked. New replies are not being accepted.</p>:<form action={discussionAction} className="ed-discussion-reply-form"><Fields op="reply" id={selected.id}/><label htmlFor="ed-discussion-reply">Your answer</label><textarea id="ed-discussion-reply" name="body" required maxLength={10000} placeholder="Write a helpful answer…"/><ActionButton pending="Posting…">Post reply</ActionButton></form>}
     {manage&&<form action={discussionAction} className="ed-discussion-moderation"><Fields op="lock" id={selected.id}/><input type="hidden" name="locked" value={String(!selected.locked)}/><button type="submit">{selected.locked?'Reopen discussion':'Lock discussion'}</button></form>}
    </>:<div className="ed-discussion-empty"><MessageCircle size={28}/><h2>No discussion selected</h2><p>Select a thread from the list or start a new discussion.</p><Link href="#new-thread">Create a thread <ArrowUpRight size={14}/></Link></div>}
   </article>
  </section>
 </div></StudyFrame>;
}


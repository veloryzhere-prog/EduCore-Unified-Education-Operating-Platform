'use client';
import {FavoriteButton} from '@/features/student/favorites/button';
import {useEffect,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {FilePlus2,FileText,Plus,Search,Trash2,Cloud,CloudOff,Check} from 'lucide-react';
import {readLocal,writeLocal} from '@/lib/student-local';
import {deletePersonalNote,syncPersonalNotes} from '@/app/my-notes/actions';
type Note={id:string;title:string;subject:string;body:string;createdAt:number;updatedAt:number};
type SyncState='local'|'loading'|'pending'|'syncing'|'synced'|'error';
const legacyKey='educore:private-notebook:v1';
const subjects=['General','Physics','Chemistry','Mathematics','Biology','Exam preparation'];
function safeNotes(value:unknown):Note[]{
 if(!Array.isArray(value))return [];
 return value.filter((item):item is Note=>!!item&&typeof item==='object'&&typeof item.id==='string'&&typeof item.title==='string'&&typeof item.subject==='string'&&subjects.includes(item.subject)&&typeof item.body==='string'&&typeof item.createdAt==='number'&&typeof item.updatedAt==='number'&&Number.isFinite(item.createdAt)&&Number.isFinite(item.updatedAt)).slice(0,200);
}
function mergeNotes(...groups:Note[][]):Note[]{
 const map=new Map<string,Note>();
 for(const note of groups.flat()){
  const previous=map.get(note.id);
  if(!previous||note.updatedAt>=previous.updatedAt)map.set(note.id,note);
 }
 return [...map.values()].sort((a,b)=>b.updatedAt-a.updatedAt).slice(0,200);
}
function stamp(value:number){return new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}).format(new Date(value))}
export function StudentNotebook({cloudAvailable=false,initialNotes=[],accountId,initialNoteId,favoriteNoteIds=null}:{cloudAvailable?:boolean;initialNotes?:Note[];accountId?:string;initialNoteId?:string;favoriteNoteIds?:string[]|null}){
 const key=accountId?legacyKey+':'+accountId:legacyKey;
 const [legacyAvailable,setLegacyAvailable]=useState(false);
 const [noteFavorites,setNoteFavorites]=useState(favoriteNoteIds??[]);
 const [notes,setNotes]=useState<Note[]>([]);
 const [selected,setSelected]=useState('');
 const [mobileEditor,setMobileEditor]=useState(false);
 const [query,setQuery]=useState('');
 const [ready,setReady]=useState(false);
 const [saved,setSaved]=useState(true);
 const [sync,setSync]=useState<SyncState>(cloudAvailable?'loading':'local');
 const syncRevision=useRef(0);
 useEffect(()=>{
  const local=safeNotes(readLocal<unknown>(key,[])),remote=safeNotes(initialNotes);
  const combined=mergeNotes(local,remote);
  setNotes(combined);setSelected(selected=>combined.some(n=>n.id===initialNoteId)?initialNoteId!:combined.some(n=>n.id===selected)?selected:combined[0]?.id||'');setReady(true);
  if(initialNoteId&&combined.some(n=>n.id===initialNoteId))setMobileEditor(true);
  setLegacyAvailable(!!accountId&&safeNotes(readLocal<unknown>(legacyKey,[])).length>0);
  setSync(cloudAvailable?'pending':'local');
 },[cloudAvailable,initialNotes,key,initialNoteId,accountId]);
 useEffect(()=>{if(ready)setSaved(writeLocal(key,notes))},[ready,notes,key]);
 useEffect(()=>{
  if(!ready||!cloudAvailable)return;
  const revision=++syncRevision.current;
  if(!notes.length){setSync('synced');return}
  setSync('pending');
  const timer=window.setTimeout(async()=>{
   if(revision!==syncRevision.current)return;
   setSync('syncing');
   const result=await syncPersonalNotes(notes);
   if(revision===syncRevision.current)setSync(result.ok?'synced':'error');
  },850);
  return ()=>{window.clearTimeout(timer);syncRevision.current++};
 },[ready,notes,cloudAvailable]);
 const current=notes.find(note=>note.id===selected)||null;
 const filtered=useMemo(()=>notes.filter(note=>(note.title+' '+note.subject+' '+note.body).toLowerCase().includes(query.toLowerCase())).sort((a,b)=>b.updatedAt-a.updatedAt),[notes,query]);
 function patch(id:string,values:Partial<Note>){setNotes(items=>items.map(item=>item.id===id?{...item,...values,updatedAt:Date.now()}:item))}
 function create(){const note:Note={id:crypto.randomUUID(),title:'Untitled note',subject:'General',body:'',createdAt:Date.now(),updatedAt:Date.now()};setNotes(items=>[note,...items]);setSelected(note.id);setMobileEditor(true)}
 async function remove(){
  if(!current)return;
  if(cloudAvailable){
   setSync('syncing');
   const result=await deletePersonalNote(current.id);
   if(!result.ok){setSync('error');return}
  }
  setNotes(items=>items.filter(item=>item.id!==current.id));
  setSelected(notes.find(item=>item.id!==current.id)?.id||'');
 }
 const syncLabel=!ready?'Loading notes':!saved?'Local backup unavailable':!cloudAvailable?'Saved on this device':sync==='synced'?'Synced to your private account':sync==='syncing'?'Syncing your private notes':sync==='error'?'Sync unavailable — device copy retained':'Changes will sync shortly';
 return <div className="ec-campusly-page ec-student-notebook ec-desk-learn" data-mobile-editor={mobileEditor?'true':'false'} data-notebook-ready={ready?'true':'false'} data-notebook-cloud={cloudAvailable?'enabled':'local'}>
  <header className="ph"><div><div className="crumb">LEARNING <span aria-hidden="true">/</span> MY NOTES</div><h1>My notes</h1><p>Capture your own explanations, revision points and questions as you study.</p></div><button className="btn pri" onClick={create}><Plus className="i"/> New note</button></header>
  <div className="ec-notebook-disclosure">
   <FileText size={17}/>
   <p>{cloudAvailable?'Your notes are private to your EduCore account. A backup is also kept in this browser; teachers and institution staff cannot view this personal notebook.':'Private notes are saved in this browser on this device. Account sync is not enabled for this installation yet. Institution-published notes are in'} {!cloudAvailable&&<Link href="/notes">Published notes</Link>}</p>
   <span className="ec-notebook-sync-status" role="status">{cloudAvailable?<Cloud size={15}/>:<CloudOff size={15}/>} {syncLabel}</span>
  </div>
  {legacyAvailable&&<div className="ec-notebook-disclosure"><p>Older notes are stored on this device, outside your account. Import only if these notes belong to you.</p><button type="button" className="btn" onClick={()=>{if(!window.confirm('Import older browser notes into this private account? Confirm only if they are yours.'))return;setNotes(current=>mergeNotes(current,safeNotes(readLocal<unknown>(legacyKey,[]))));setLegacyAvailable(false)}}>Import older notes</button></div>}
  <section className="ec-notebook-layout">
   <aside className="card ec-notebook-sidebar">
    <form className="ec-notebook-search" onSubmit={e=>e.preventDefault()}><Search size={16}/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your notes" aria-label="Search notes"/></form>
    <div className="ec-notebook-list-head"><span>YOUR NOTEBOOK</span><small>{notes.length} notes</small></div>
    {filtered.length?filtered.map(note=><button key={note.id} type="button" className={'ec-notebook-item'+(current?.id===note.id?' active':'')} onClick={()=>{setSelected(note.id);setMobileEditor(true)}}><strong>{note.title||'Untitled note'}</strong><span>{note.subject} · {stamp(note.updatedAt)}</span><small>{note.body.trim().slice(0,95)||'No text yet'}</small></button>):<div className="ec-notebook-empty">{notes.length?'No notes match this search.':'Your notebook is empty.'}</div>}
    <button type="button" className="ec-notebook-new" onClick={create}><FilePlus2 size={16}/> Create a note</button>
   </aside>
   <section className="card ec-notebook-editor" aria-label="Note editor"><button type="button" className="btn ec-notebook-back" onClick={()=>setMobileEditor(false)}>Back to notes</button>
    {current?<><header><div><span className="ec-planner-section-kicker">PERSONAL STUDY NOTE</span><span className="ec-notebook-save" role="status"><Check size={13}/> {syncLabel}</span></div><FavoriteButton key={current.id} kind="note" id={current.id} saved={noteFavorites.includes(current.id)} label={current.title||'Untitled note'} disabled={!cloudAvailable||sync!=='synced'||favoriteNoteIds===null} refresh={false} onSaved={value=>setNoteFavorites(ids=>value?[...new Set([...ids,current.id])]:ids.filter(id=>id!==current.id))}/><button type="button" className="ec-notebook-delete" onClick={()=>void remove()} aria-label="Delete note"><Trash2 size={17}/> Delete</button></header>
     <input className="ec-notebook-title" value={current.title} onChange={e=>patch(current.id,{title:e.target.value.slice(0,120)})} aria-label="Note title" maxLength={120}/>
     <div className="ec-notebook-meta"><label>Subject<select value={current.subject} onChange={e=>patch(current.id,{subject:e.target.value})}>{subjects.map(subject=><option key={subject}>{subject}</option>)}</select></label><small>Last edited {stamp(current.updatedAt)}</small></div>
     <textarea className="ec-notebook-body" value={current.body} onChange={e=>patch(current.id,{body:e.target.value.slice(0,30000)})} placeholder="Start writing your notes here…&#10;&#10;You can add definitions, solved examples, formulas, doubts and revision reminders." aria-label="Note content"/>
     <footer><span>{current.body.length.toLocaleString('en-IN')} / 30,000 characters</span><span>Changes save automatically</span></footer>
    </>:<div className="ec-notebook-welcome"><span><FileText size={27}/></span><h2>Make a note of it.</h2><p>Create a note to collect your own explanations, examples and revision reminders.</p><button className="btn pri" onClick={create}><Plus className="i"/> Create your first note</button></div>}
   </section>
  </section>
 </div>;
}

'use client';
import {useEffect,useMemo,useState} from 'react';
import Link from 'next/link';
import {FilePlus2,FileText,Plus,Search,Trash2} from 'lucide-react';
import {readLocal,writeLocal} from '@/lib/student-local';
type Note={id:string;title:string;subject:string;body:string;createdAt:number;updatedAt:number};
const key='educore:private-notebook:v1';
const subjects=['General','Physics','Chemistry','Mathematics','Biology','Exam preparation'];
function safeNotes(value:unknown):Note[]{
 if(!Array.isArray(value))return [];
 return value.filter((item):item is Note=>!!item&&typeof item==='object'&&typeof item.id==='string'&&typeof item.title==='string'&&typeof item.subject==='string'&&typeof item.body==='string'&&typeof item.createdAt==='number'&&typeof item.updatedAt==='number').slice(0,200);
}
function stamp(value:number){return new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}).format(new Date(value))}
export function StudentNotebook(){
 const [notes,setNotes]=useState<Note[]>([]);
 const [selected,setSelected]=useState('');
 const [query,setQuery]=useState('');
 const [ready,setReady]=useState(false);
 const [saved,setSaved]=useState(true);
 useEffect(()=>{const loaded=safeNotes(readLocal<unknown>(key,[]));setNotes(loaded);setSelected(loaded[0]?.id||'');setReady(true)},[]);
 useEffect(()=>{if(!ready)return;const ok=writeLocal(key,notes);setSaved(ok)},[ready,notes]);
 const current=notes.find(note=>note.id===selected)||null;
 const filtered=useMemo(()=>notes.filter(note=>(note.title+' '+note.subject+' '+note.body).toLowerCase().includes(query.toLowerCase())).sort((a,b)=>b.updatedAt-a.updatedAt),[notes,query]);
 function patch(id:string,values:Partial<Note>){setNotes(items=>items.map(item=>item.id===id?{...item,...values,updatedAt:Date.now()}:item))}
 function create(){const note:Note={id:crypto.randomUUID(),title:'Untitled note',subject:'General',body:'',createdAt:Date.now(),updatedAt:Date.now()};setNotes(items=>[note,...items]);setSelected(note.id)}
 function remove(){if(!current)return;setNotes(items=>items.filter(item=>item.id!==current.id));setSelected(notes.find(item=>item.id!==current.id)?.id||'')}
 return <div className="ec-campusly-page ec-student-notebook">
  <header className="ph"><div><div className="crumb">LEARNING <span aria-hidden="true">/</span> MY NOTES</div><h1>My notes</h1><p>Capture your own explanations, revision points and questions as you study.</p></div><button className="btn pri" onClick={create}><Plus className="i"/> New note</button></header>
  <div className="ec-notebook-disclosure"><FileText size={17}/><p>Private notes are saved in this browser on this device. They do not sync to another device or appear to your teachers. Institution-published notes are in <Link href="/notes">Published notes</Link>.</p></div>
  <section className="ec-notebook-layout">
   <aside className="card ec-notebook-sidebar">
    <form className="ec-notebook-search" onSubmit={e=>e.preventDefault()}><Search size={16}/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your notes" aria-label="Search notes"/></form>
    <div className="ec-notebook-list-head"><span>YOUR NOTEBOOK</span><small>{notes.length} notes</small></div>
    {filtered.length?filtered.map(note=><button key={note.id} type="button" className={'ec-notebook-item'+(current?.id===note.id?' active':'')} onClick={()=>setSelected(note.id)}><strong>{note.title||'Untitled note'}</strong><span>{note.subject} · {stamp(note.updatedAt)}</span><small>{note.body.trim().slice(0,95)||'No text yet'}</small></button>):<div className="ec-notebook-empty">{notes.length?'No notes match this search.':'Your notebook is empty.'}</div>}
    <button type="button" className="ec-notebook-new" onClick={create}><FilePlus2 size={16}/> Create a note</button>
   </aside>
   <main className="card ec-notebook-editor">
    {current?<><header><div><span className="ec-planner-section-kicker">PERSONAL STUDY NOTE</span><span className="ec-notebook-save" role="status">{!ready?'Loading notes':saved?'Saved on this device':'Could not save to this browser'}</span></div><button type="button" className="ec-notebook-delete" onClick={remove} aria-label="Delete note"><Trash2 size={17}/> Delete</button></header>
     <input className="ec-notebook-title" value={current.title} onChange={e=>patch(current.id,{title:e.target.value.slice(0,120)})} aria-label="Note title" maxLength={120}/>
     <div className="ec-notebook-meta"><label>Subject<select value={current.subject} onChange={e=>patch(current.id,{subject:e.target.value})}>{subjects.map(subject=><option key={subject}>{subject}</option>)}</select></label><small>Last edited {stamp(current.updatedAt)}</small></div>
     <textarea className="ec-notebook-body" value={current.body} onChange={e=>patch(current.id,{body:e.target.value.slice(0,30000)})} placeholder="Start writing your notes here…&#10;&#10;You can add definitions, solved examples, formulas, doubts and revision reminders." aria-label="Note content"/>
     <footer><span>{current.body.length.toLocaleString('en-IN')} / 30,000 characters</span><span>Changes save automatically</span></footer>
    </>:<div className="ec-notebook-welcome"><span><FileText size={27}/></span><h2>Make a note of it.</h2><p>Create a note to collect your own explanations, examples and revision reminders.</p><button className="btn pri" onClick={create}><Plus className="i"/> Create your first note</button></div>}
   </main>
  </section>
 </div>;
}

import {readLocal,writeLocal} from './student-local';
export type ThreadKind='doubts'|'community';
export type Reply={id:string;text:string;created:number};
export type Thread={id:string;kind:ThreadKind;subject:string;title:string;body:string;created:number;own:boolean;resolved:boolean;liked:boolean;replies:Reply[];image?:string};
export const THREAD_KEY='educore:engagement:threads:v1';
export const categories=['Physics','Chemistry','Mathematics','Biology','Study skills','General'] as const;
export const sampleThreads:Thread[]=[
 {id:'sample-motion',kind:'doubts',subject:'Physics',title:'When should I use each equation of motion?',body:'I understand the formulas, but how do I choose an equation when time is not given?',created:Date.UTC(2026,11,15,9),own:false,resolved:false,liked:false,replies:[]},
 {id:'sample-revision',kind:'community',subject:'Study skills',title:'How do you review mistakes after a mock test?',body:'Share your revision method. Try the mistake notebook and topic analysis to identify where to practise next.',created:Date.UTC(2026,11,15,10),own:false,resolved:false,liked:false,replies:[]}
];
function validReply(v:unknown):v is Reply{if(!v||typeof v!=='object')return false;const r=v as Reply;return typeof r.id==='string'&&typeof r.text==='string'&&Number.isFinite(r.created)}
function validThread(v:unknown):v is Thread{if(!v||typeof v!=='object')return false;const t=v as Thread;return typeof t.id==='string'&&['doubts','community'].includes(t.kind)&&categories.some(c=>c===t.subject)&&typeof t.title==='string'&&typeof t.body==='string'&&Number.isFinite(t.created)&&typeof t.own==='boolean'&&typeof t.resolved==='boolean'&&typeof t.liked==='boolean'&&Array.isArray(t.replies)&&t.replies.every(validReply)&&(!t.image||isSafeImage(t.image))}
export function isSafeImage(v:unknown):v is string{return typeof v==='string'&&v.length<=360000&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v)}
export function threads(){const stored=readLocal<unknown>(THREAD_KEY,null);if(!Array.isArray(stored))return sampleThreads.map(t=>({...t,replies:[]}));return stored.filter(validThread).slice(0,100)}
function update(id:string,fn:(t:Thread)=>Thread){const all=threads();if(!all.some(t=>t.id===id))return false;return writeLocal(THREAD_KEY,all.map(t=>t.id===id?fn(t):t))}
export function createThread(kind:ThreadKind,subject:string,title:string,body:string,image?:string){title=title.trim();body=body.trim();if(!['doubts','community'].includes(kind)||!categories.some(c=>c===subject)||title.length<5||title.length>120||body.length<10||body.length>2000||(image!==undefined&&!isSafeImage(image)))return null;const t:Thread={id:crypto.randomUUID(),kind,subject,title,body,created:Date.now(),own:true,resolved:false,liked:false,replies:[],...(image?{image}:{})};return writeLocal(THREAD_KEY,[t,...threads()].slice(0,100))?t:null}
export function addReply(id:string,text:string){text=text.trim();if(text.length<2||text.length>1000)return false;return update(id,t=>({...t,replies:[...t.replies,{id:crypto.randomUUID(),text,created:Date.now()}].slice(-100)}))}
export function toggleLike(id:string){return update(id,t=>({...t,liked:!t.liked}))}
export function setResolved(id:string,resolved:boolean){const t=threads().find(t=>t.id===id);if(!t?.own||t.kind!=='doubts')return false;return update(id,t=>({...t,resolved}))}

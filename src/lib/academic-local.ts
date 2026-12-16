import {readLocal,writeLocal} from './student-local';
import {getExam,getQuestion,hasAnswer,isCorrect,type Exam,type Question} from './academic-demo';
export const keys={saved:'educore:academic:saved:v1',practice:'educore:academic:practice:v1',attempts:'educore:academic:attempts:v1',drafts:'educore:academic:drafts:v1',read:'educore:academic:read:v1',cards:'educore:academic:cards:v1'} as const;
export type PracticeRecord={id:string;answer:string;correct:boolean;at:number};
export type Attempt={id:string;examId:string;answers:Record<string,string>;marked:string[];started:number;deadline:number;submitted:number;seconds:Record<string,number>};
export type Draft=Omit<Attempt,'submitted'>&{index:number;visited:string[]};
function array<T>(key:string){const v=readLocal<unknown>(key,[]);return Array.isArray(v)?v as T[]:[]}
export function savedQuestions(){return array<string>(keys.saved).filter(id=>!!getQuestion(id))}
export function toggleSaved(id:string){const old=savedQuestions();const next=old.includes(id)?old.filter(x=>x!==id):[...old,id];writeLocal(keys.saved,next);return next}
export function practiceHistory(){return array<PracticeRecord>(keys.practice).filter(r=>r&&typeof r.answer==='string'&&!!getQuestion(r.id)&&Number.isFinite(r.at))}
export function recordPractice(q:Question,answer:string){const next=[...practiceHistory(),{id:q.id,answer,correct:isCorrect(q,answer),at:Date.now()}].slice(-2000);return writeLocal(keys.practice,next)}
export function history(){return array<Attempt>(keys.attempts).filter(r=>r&&typeof r.id==='string'&&!!getExam(r.examId)&&r.answers&&Number.isFinite(r.submitted))}
export function mistakes(){const latest=new Map<string,{correct:boolean;at:number}>();function add(id:string,correct:boolean,at:number){const old=latest.get(id);if(!old||at>=old.at)latest.set(id,{correct,at})}for(const r of practiceHistory())add(r.id,r.correct,r.at);for(const a of history())for(const [id,v] of Object.entries(a.answers)){const q=getQuestion(id);if(q&&hasAnswer(v))add(id,isCorrect(q,v),a.submitted)}return [...latest].filter(([,r])=>!r.correct).map(([id])=>id)}
export function getDraft(id:string){const d=readLocal<Record<string,Draft>>(keys.drafts,{});const x=d?.[id];return x&&x.examId===id&&typeof x.id==='string'&&Number.isFinite(x.deadline)&&Number.isFinite(x.started)&&Number.isInteger(x.index)&&x.answers&&x.seconds&&Array.isArray(x.marked)&&Array.isArray(x.visited)?x:null}
export function saveDraft(d:Draft){const all=readLocal<Record<string,Draft>>(keys.drafts,{});return writeLocal(keys.drafts,{...all,[d.examId]:d})}
export function newDraft(e:Exam):Draft{const started=Date.now();return {id:crypto.randomUUID(),examId:e.id,answers:{},marked:[],started,deadline:started+e.minutes*60000,seconds:{},index:0,visited:[e.questionIds[0]]}}
export function finishDraft(d:Draft){const previous=history();if(previous.some(a=>a.id===d.id)){const all=readLocal<Record<string,Draft>>(keys.drafts,{});if(all[d.examId]?.id===d.id){delete all[d.examId];writeLocal(keys.drafts,all)}return true;}const {index,visited,...rest}=d;const a:Attempt={...rest,submitted:Math.min(Date.now(),d.deadline)};const ok=writeLocal(keys.attempts,[...previous,a].slice(-250));if(ok){const all=readLocal<Record<string,Draft>>(keys.drafts,{});delete all[d.examId];writeLocal(keys.drafts,all)}return ok}
export function readIds(){return array<string>(keys.read)}
export function markRead(id:string){return writeLocal(keys.read,[...new Set([...readIds(),id])])}

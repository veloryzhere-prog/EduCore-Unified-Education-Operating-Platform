import {readLocal,writeLocal} from './student-local';
import {getExam,getQuestion,hasAnswer,isCorrect,type Exam,type Question} from './academic-demo';
export const keys={saved:'educore:academic:saved:v1',practice:'educore:academic:practice:v1',attempts:'educore:academic:attempts:v1',drafts:'educore:academic:drafts:v1',read:'educore:academic:read:v1',cards:'educore:academic:cards:v1'} as const;
export type PracticeRecord={id:string;answer:string;correct:boolean;at:number};
export type Attempt={id:string;examId:string;answers:Record<string,string>;marked:string[];started:number;deadline:number;submitted:number;seconds:Record<string,number>};
export type Draft=Omit<Attempt,'submitted'>&{index:number;visited:string[]};
function array<T>(key:string){const v=readLocal<unknown>(key,[]);return Array.isArray(v)?v as T[]:[]}
export function savedQuestions(){return [...new Set(array<string>(keys.saved).filter(id=>typeof id==='string'&&!!getQuestion(id)))]}
export function toggleSaved(id:string){const old=savedQuestions();if(!getQuestion(id))return old;const next=old.includes(id)?old.filter(x=>x!==id):[...old,id];return writeLocal(keys.saved,next)?next:old}
export function practiceHistory(){return array<PracticeRecord>(keys.practice).flatMap(r=>{const q=r&&typeof r.id==='string'?getQuestion(r.id):undefined;if(!q||!hasAnswer(r.answer)||!Number.isFinite(r.at)||r.at<0||r.at>Date.now())return [];return [{...r,correct:isCorrect(q,r.answer)}]})}
export function recordPractice(q:Question,answer:string){if(!getQuestion(q.id)||!hasAnswer(answer))return false;const next=[...practiceHistory(),{id:q.id,answer,correct:isCorrect(q,answer),at:Date.now()}].slice(-2000);return writeLocal(keys.practice,next)}
function record(value:unknown):value is Record<string,unknown>{return !!value&&typeof value==='object'&&!Array.isArray(value)}
function validBase(r:unknown):r is Omit<Attempt,'submitted'>{
 if(!record(r)||typeof r.id!=='string'||typeof r.examId!=='string'||!getExam(r.examId)||typeof r.started!=='number'||typeof r.deadline!=='number'||!Number.isFinite(r.started)||!Number.isFinite(r.deadline)||r.deadline<r.started||!record(r.answers)||!record(r.seconds)||!Array.isArray(r.marked))return false;
 return Object.values(r.answers).every(v=>typeof v==='string')&&Object.values(r.seconds).every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0)&&r.marked.every(v=>typeof v==='string');
}
export function history(){return array<Attempt>(keys.attempts).filter(r=>validBase(r)&&Number.isFinite(r.submitted)&&r.submitted>=r.started&&r.submitted<=r.deadline)}
export function mistakes(){const latest=new Map<string,{correct:boolean;at:number}>();function add(id:string,correct:boolean,at:number){const old=latest.get(id);if(!old||at>=old.at)latest.set(id,{correct,at})}for(const r of practiceHistory())add(r.id,r.correct,r.at);for(const a of history())for(const [id,v] of Object.entries(a.answers)){const q=getQuestion(id);if(q&&hasAnswer(v))add(id,isCorrect(q,v),a.submitted)}return [...latest].filter(([,r])=>!r.correct).map(([id])=>id)}
export function getDraft(id:string){const d=readLocal<Record<string,Draft>>(keys.drafts,{});const x=d?.[id];return validBase(x)&&x.examId===id&&Number.isInteger(x.index)&&Array.isArray(x.visited)&&x.visited.every(v=>typeof v==='string')&&!history().some(a=>a.id===x.id)?x:null}
export function saveDraft(d:Draft){if(!validBase(d)||history().some(a=>a.id===d.id))return false;const all=readLocal<Record<string,Draft>>(keys.drafts,{});const existing=all[d.examId];if(validBase(existing)&&existing.id!==d.id&&!history().some(a=>a.id===existing.id))return false;return writeLocal(keys.drafts,{...all,[d.examId]:d})}
export function newDraft(e:Exam):Draft{const started=Date.now();return {id:crypto.randomUUID(),examId:e.id,answers:{},marked:[],started,deadline:started+e.minutes*60000,seconds:{},index:0,visited:[e.questionIds[0]]}}
export function finishDraft(d:Draft){if(!validBase(d))return false;const previous=history();if(previous.some(a=>a.id===d.id)){const all=readLocal<Record<string,Draft>>(keys.drafts,{});if(all[d.examId]?.id===d.id){delete all[d.examId];writeLocal(keys.drafts,all)}return true;}const {index,visited,...rest}=d;const a:Attempt={...rest,submitted:Math.max(d.started,Math.min(Date.now(),d.deadline))};const ok=writeLocal(keys.attempts,[...previous,a].slice(-250));if(ok){const all=readLocal<Record<string,Draft>>(keys.drafts,{});if(all[d.examId]?.id===d.id){delete all[d.examId];writeLocal(keys.drafts,all)}}return ok}
export function readIds(){return array<string>(keys.read)}
export function markRead(id:string){return writeLocal(keys.read,[...new Set([...readIds(),id])])}

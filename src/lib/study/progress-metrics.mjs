import {indiaDate} from './planning.mjs';
/** @param {readonly {lesson:string,completedAt:string}[]} activity @param {readonly string[]} validIds @param {string|Date} now */
export function monthlyLessonCompletions(activity,validIds,now=new Date()){
 const today=indiaDate(now), allowed=new Set(validIds);
 if(!today)return [];
 const anchor=new Date(today.slice(0,7)+'-01T00:00:00Z');
 const byLesson=new Map();
 for(const record of activity){
  const day=indiaDate(record.completedAt);
  if(!allowed.has(record.lesson)||!day||day>today)continue;
  const previous=byLesson.get(record.lesson);
  if(!previous||day<previous)byLesson.set(record.lesson,day);
 }
 return Array.from({length:12},(_,index)=>{
  const d=new Date(anchor);d.setUTCMonth(anchor.getUTCMonth()-(11-index));
  const key=d.toISOString().slice(0,7);
  return {key,label:new Intl.DateTimeFormat('en-IN',{month:'short',year:'2-digit',timeZone:'UTC'}).format(d),count:[...byLesson.values()].filter(day=>day.startsWith(key)).length};
 });
}
/** @param {readonly string[]} completed @param {readonly string[]} validIds */
export function knownCompletions(completed,validIds){const allowed=new Set(validIds);return new Set(completed.filter(id=>allowed.has(id)));}
/** @param {{done:boolean}[]} tasks */
export function taskSummary(tasks){return {done:tasks.filter(task=>task.done).length,total:tasks.length};}

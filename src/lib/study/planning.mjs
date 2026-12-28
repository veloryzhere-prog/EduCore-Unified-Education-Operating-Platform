// Shared date and course selection for learner-owned planning. No authorization is granted here.
const zone='Asia/Kolkata';
const monthPattern=/^\d{4}-(0[1-9]|1[0-2])$/;
const dayPattern=/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
/** @param {string|Date} value */
export function indiaDate(value){
 const d=new Date(value);
 if(Number.isNaN(d.getTime()))return '';
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);
 const part=(/** @type {string} */ key)=>parts.find(p=>p.type===key)?.value||'';
 return part('year')+'-'+part('month')+'-'+part('day');
}
/** @param {unknown} value */
export function validMonth(value){
 return typeof value==='string'&&monthPattern.test(value)&&Number(value.slice(0,4))>=1900&&Number(value.slice(0,4))<=9998;
}
/** @param {unknown} value */
export function validDate(value){
 if(typeof value!=='string'||!dayPattern.test(value)||!validMonth(value.slice(0,7)))return false;
 const d=new Date(value+'T00:00:00Z');
 return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===value;
}
/** @param {unknown} month @param {unknown} date @param {string} today */
export function plannerSelection(month,date,today){
 const selectedMonth=validMonth(month)?String(month):today.slice(0,7);
 const fallbackDate=today.startsWith(selectedMonth)?today:selectedMonth+'-01';
 const selectedDate=validDate(date)&&String(date).startsWith(selectedMonth+'-')?String(date):fallbackDate;
 return {selectedMonth,selectedDate,fallbackDate};
}
/** @template {{id:string,org_id:string}} T @param {T[]} batches @param {{org?:string,batch?:string}} query */
export function selectedCourse(batches,query={}){
 const scoped=batches.filter(item=>!query.org||item.org_id===query.org);
 // An explicit invalid scope never falls through to another course.
 const batch=query.batch?scoped.find(item=>item.id===query.batch):scoped[0];
 return {batch,invalidScope:!!(query.org||query.batch)&&!batch};
}
/** @template {{org_id:string,batch_id:string,starts_at:string,ends_at:string}} T @param {T[]} classes @param {{id:string,org_id:string}|undefined} batch */
export function scopedUpcomingClasses(classes,batch){
 if(!batch)return [];
 return classes.filter(item=>item.org_id===batch.org_id&&item.batch_id===batch.id&&!!indiaDate(item.starts_at)&&Number.isFinite(Date.parse(item.ends_at))).sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at));
}
/** @template {{id:string,title:string,due_on:string|null,done:boolean}} T @param {T[]} tasks @param {string} today */
export function priorityTasks(tasks,today){
 const rank=(/** @type {T} */ task)=>!validDate(task.due_on)?3:task.due_on<today?0:task.due_on===today?1:2;
 return tasks.filter(task=>!task.done).sort((a,b)=>rank(a)-rank(b)||String(a.due_on||'').localeCompare(String(b.due_on||''))||a.title.localeCompare(b.title));
}
/** @param {{due_on:string|null}} task @param {string} today */
export function dueLabel(task,today){
 return !validDate(task.due_on)?'No due date':task.due_on<today?'Overdue':task.due_on===today?'Due today':'Due '+task.due_on;
}
/** @param {readonly {lesson:string,completedAt:string}[]} activity @param {string|Date} [now] */
export function activityMetrics(activity,now=new Date()){
 const today=indiaDate(now);
 if(!today)return {lessonsThisWeek:0,streakDays:0};
 const d=new Date(today+'T00:00:00Z'),monday=new Date(d);
 monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
 const weekStart=monday.toISOString().slice(0,10);
 const records=activity.map(item=>({...item,date:indiaDate(item.completedAt)})).filter(item=>item.date&&item.date<=today);
 const days=new Set(records.map(item=>item.date));
 let cursor=new Date(d),streakDays=0;
 if(!days.has(today))cursor.setUTCDate(cursor.getUTCDate()-1);
 while(days.has(cursor.toISOString().slice(0,10))){streakDays++;cursor.setUTCDate(cursor.getUTCDate()-1)}
 return {lessonsThisWeek:new Set(records.filter(item=>item.date>=weekStart).map(item=>item.lesson)).size,streakDays};
}

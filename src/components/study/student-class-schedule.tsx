import Link from 'next/link';
import {ArrowUpRight,CalendarDays,Clock3,ExternalLink,Video} from 'lucide-react';
import {StudyFrame} from './studio';
import type {StudentData} from '@/lib/student-home-data';
function date(value:string){return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(new Date(value))}
function time(value:string){return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(new Date(value))}
export function StudentClassSchedule({data,email,batchId,orgId,dateKey}:{data:StudentData;email?:string;batchId?:string;orgId?:string;dateKey?:string}){
 const scoped=data.batches.filter(item=>!orgId||item.org_id===orgId);
 const batch=scoped.find(item=>item.id===batchId)||scoped[0];
 const classes=data.classes.filter(item=>!batch||item.batch_id===batch.id);
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const todayClasses=classes.filter(item=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(item.starts_at))===today);
 const selectedDate=/^\d{4}-\d{2}-\d{2}$/.test(dateKey||'')?dateKey:'';
 const weekReference=selectedDate||today;
 const [refYear,refMonth,refDay]=weekReference.split('-').map(Number);
 const refDate=new Date(Date.UTC(refYear,refMonth-1,refDay));
 const mondayOffset=(refDate.getUTCDay()+6)%7;
 const weekStart=new Date(Date.UTC(refYear,refMonth-1,refDay-mondayOffset));
 const weekDays=Array.from({length:7},(_,index)=>{
  const value=new Date(weekStart.getTime()+index*86400000);
  const key=value.toISOString().slice(0,10);
  const label=new Intl.DateTimeFormat('en-IN',{timeZone:'UTC',weekday:'short'}).format(value);
  const count=classes.filter(item=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(item.starts_at))===key).length;
  return {key,label,number:key.slice(-2),count};
 });
 const classKey=(value:string)=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
 const shownClasses=selectedDate?classes.filter(item=>classKey(item.starts_at)===selectedDate):classes;
 const nextClass=classes.find(item=>Date.parse(item.ends_at)>=Date.now());
 const classQuery=(date?:string)=>'/classes?'+[
  batch?'org='+encodeURIComponent(batch.org_id):'',
  batch?'batch='+encodeURIComponent(batch.id):'',
  date?'date='+encodeURIComponent(date):''
 ].filter(Boolean).join('&');

 return <StudyFrame email={email} active="classes"><div className="ec-campusly-page ec-student-class-schedule ec-desk-learn">
  <header className="ph"><div><div className="crumb">LEARNING <span aria-hidden="true">/</span> CLASS SCHEDULE</div><h1>Class schedule</h1><p>Your upcoming published lessons, class times and meeting links.</p></div><div className="row"><Link href={batch?"/calendar?org="+encodeURIComponent(batch.org_id)+"&batch="+encodeURIComponent(batch.id):"/calendar"} className="btn"><CalendarDays className="i"/> Academic calendar</Link><Link href="/my-batches" className="btn"><ArrowUpRight className="i"/> My courses</Link></div></header>
  {scoped.length>1&&<form action="/classes" method="get" className="ec-cp-batch-select"><label htmlFor="student-class-batch">Course</label><input type="hidden" name="org" value={batch?.org_id||""}/><select name="batch" id="student-class-batch" defaultValue={batch?.id||''}>{scoped.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select><button className="btn" type="submit">Show schedule</button></form>}
  {data.unavailable&&<p className="ec-cp-warning" role="status">Some course records could not be refreshed.</p>}
  <section className="ec-aakash-week" aria-label="Week timetable">
   <header><div><span className="ec-planner-section-kicker">WEEK AT A GLANCE</span><h2>Your class week</h2></div><span>{classes.length} upcoming sessions</span></header>
   <nav>{weekDays.map(item=><Link href={classQuery(item.key)} key={item.key} aria-current={selectedDate===item.key?'date':undefined} className={(selectedDate===item.key?'selected ':item.key===today?'today ':'')+'ec-aakash-day'}><small>{item.label}</small><strong>{Number(item.number)}</strong><span>{item.count?item.count+' class'+(item.count===1?'':'es'):'Free'}</span></Link>)}</nav>
   {selectedDate&&<Link className="ec-aakash-clear" href={classQuery()}>Show all upcoming classes</Link>}
  </section>
  {nextClass&&<section className="ec-aakash-next"><div><span className="ec-planner-section-kicker">NEXT CLASS</span><h2>{nextClass.title}</h2><p>{date(nextClass.starts_at)} · {time(nextClass.starts_at)} IST · {batch?.title||'Your course'}</p></div>{nextClass.meeting_url?<a className="btn pri" href={nextClass.meeting_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="i"/> Join class</a>:<Link className="btn" href="/calendar"><CalendarDays className="i"/> View details</Link>}</section>}

  <section className="g g3">
   <article className="card kpi"><span className="l"><CalendarDays className="i"/> Upcoming sessions</span><span className="v">{classes.length}</span><span className="d">Published classes in this course</span></article>
   <article className="card kpi"><span className="l"><Clock3 className="i"/> Today</span><span className="v">{todayClasses.length}</span><span className="d">Sessions scheduled today</span></article>
   <article className="card kpi"><span className="l"><Video className="i"/> Meeting links</span><span className="v">{classes.filter(item=>!!item.meeting_url).length}</span><span className="d">Sessions with a published join link</span></article>
  </section>
  <section className="card"><h2>{selectedDate?'Classes on '+new Intl.DateTimeFormat('en-IN',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'}).format(new Date(selectedDate+'T12:00:00Z')):'Upcoming timetable'} <small>{batch?.title||'Your enrolled courses'}</small></h2>
   {shownClasses.length?<div className="ec-cp-class-list">{shownClasses.map(item=><article className="ec-cp-class-row" key={item.id}><div className="ec-cp-class-date"><strong>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit'}).format(new Date(item.starts_at))}</strong><span>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',month:'short'}).format(new Date(item.starts_at))}</span></div><div className="ec-cp-class-detail"><div className="ec-cp-class-title"><strong>{item.title}</strong><span className="pill p-info">Published</span></div><p><Clock3 className="i"/> {date(item.starts_at)} · {time(item.starts_at)}–{time(item.ends_at)} IST</p></div><div className="ec-cp-class-actions">{item.meeting_url&&Date.parse(item.ends_at)>Date.now()&&<a className="btn pri" href={item.meeting_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="i"/> Join class</a>}</div></article>)}</div>:<div className="ec-cp-empty"><CalendarDays className="i"/><strong>{selectedDate?'No class is scheduled for this day.':data.batches.length?'No upcoming classes are published.':'No active course enrolments.'}</strong><p>{selectedDate?'Choose another day or show all upcoming classes.':data.batches.length?'New sessions appear here after your institution publishes the timetable.':'Explore the published programme catalogue to find your next course.'}</p><Link href={selectedDate?classQuery():data.batches.length?'/calendar':'/courses'} className="btn pri">{selectedDate?'Show all upcoming classes':data.batches.length?'Open academic calendar':'Explore courses'}</Link></div>}
  </section>
 </div></StudyFrame>;
}

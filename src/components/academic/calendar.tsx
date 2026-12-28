'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
type Event={id:string;title:string;start:string;end?:string;url?:string;kind?:'class'|'exam'|'assignment'};
function localKey(value:string){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value))}
function localDate(value:string){return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'2-digit',month:'short',year:'numeric'}).format(new Date(value))}
function localTime(value:string){return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(new Date(value))}
export function AcademicCalendar({events,initialDate}:{events:Event[];initialDate?:string}){
 const router=useRouter();
 const [selected,setSelected]=useState('');
 const selectedDate=selected?new Date(selected+'T12:00:00+05:30'):null;
 const selectedEvents=selected?events.filter(event=>localKey(event.start)===selected):[];
 return <section className="panel ec-calendar ec-cp-calendar-shell">
  <header className="ec-calendar-heading"><div><h2>Academic calendar</h2><p className="muted">Times are displayed in India Standard Time (IST). Choose a month, week, day or agenda view.</p></div><span className="ec-calendar-count">{events.length} published items</span></header>
  <FullCalendar plugins={[dayGridPlugin,timeGridPlugin,listPlugin,interactionPlugin]} initialView="dayGridMonth" initialDate={initialDate} headerToolbar={{left:'prev,next today',center:'title',right:'dayGridMonth,timeGridWeek,timeGridDay,listWeek'}} buttonText={{today:'Today',month:'Month',week:'Week',day:'Day',list:'Agenda'}} timeZone="Asia/Kolkata" firstDay={1} nowIndicator selectable dayMaxEvents={3} height="auto" events={events.map(event=>({...event,display:'block',classNames:event.kind?['ec-calendar-'+event.kind]:[]}))} eventTimeFormat={{hour:'numeric',minute:'2-digit',meridiem:'short'}} dateClick={info=>setSelected(info.dateStr.slice(0,10))} eventClick={info=>{info.jsEvent.preventDefault();if(info.event.url)router.push(info.event.url);else setSelected(localKey(info.event.startStr))}}/>
  <div className="ec-calendar-footer"><div><strong>{selectedDate?'Selected date · '+localDate(selectedDate.toISOString()):'Select a date to inspect the schedule'}</strong><span>{selectedEvents.length?selectedEvents.length+' scheduled item'+(selectedEvents.length===1?'':'s'):'No event selected for this date.'}</span></div>{selectedEvents.length>0&&<ul>{selectedEvents.slice(0,8).map(event=><li key={event.id}><span>{event.title}</span><time>{localTime(event.start)}</time>{event.url&&<button type="button" onClick={()=>router.push(event.url!)}>Open</button>}</li>)}</ul>}</div>
  <div className="course-list"><h3>Upcoming published items</h3>{events.filter(e=>Date.parse(e.start)>=Date.now()).sort((a,b)=>a.start.localeCompare(b.start)).slice(0,20).map(e=><div key={e.id}><span>{e.title}</span><span>{localDate(e.start)+' · '+localTime(e.start)} IST</span>{e.url&&<button type="button" onClick={()=>router.push(e.url!)}>Open</button>}</div>)}</div>
 </section>;
}

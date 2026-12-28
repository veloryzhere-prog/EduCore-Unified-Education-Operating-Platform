import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {StudentOverviewView} from '@/components/study/student-home';
import {lessons} from '@/lib/study/lessons.mjs';
import type {StudentData} from '@/lib/student-home-data';

export const dynamic='force-dynamic';

function inDays(days:number,hour:number){
 const date=new Date(Date.now()+days*24*60*60*1000);
 date.setUTCHours(hour-6,30,0,0);
 return date.toISOString();
}

export default function StudentOverviewPreview(){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 const data:StudentData={
  displayName:'Aarav Mehta',
  batches:[
   {id:'qa-jee-2027',org_id:'qa-institute',title:'JEE Target 2027'},
   {id:'qa-foundation-2027',org_id:'qa-institute',title:'Foundation Mathematics'}
  ],
  classes:[
   {id:'qa-class-1',org_id:'qa-institute',batch_id:'qa-jee-2027',title:'Physics · Laws of Motion',starts_at:inDays(0,17),ends_at:inDays(0,18),meeting_url:null},
   {id:'qa-class-2',org_id:'qa-institute',batch_id:'qa-jee-2027',title:'Mathematics · Quadratic Equations',starts_at:inDays(1,16),ends_at:inDays(1,17),meeting_url:null},
   {id:'qa-class-3',org_id:'qa-institute',batch_id:'qa-jee-2027',title:'Chemistry · Chemical Bonding',starts_at:inDays(3,11),ends_at:inDays(3,12),meeting_url:null},
   {id:'qa-class-4',org_id:'qa-institute',batch_id:'qa-foundation-2027',title:'Foundation · Algebra',starts_at:inDays(5,10),ends_at:inDays(5,11),meeting_url:null}
  ],
  tasks:[
   {id:'qa-task-1',title:'Revise Newton’s laws and solve 15 questions',due_on:new Date(Date.now()+24*60*60*1000).toISOString().slice(0,10),done:false},
   {id:'qa-task-2',title:'Review quadratic equations notes',due_on:new Date(Date.now()+2*24*60*60*1000).toISOString().slice(0,10),done:false},
   {id:'qa-task-3',title:'Complete chemistry flashcards',due_on:null,done:true}
  ],
  completed:lessons.slice(0,3).map(item=>item.id),
  completedActivity:lessons.slice(0,3).map((item,index)=>({lesson:item.id,completedAt:new Date(Date.now()-(index+1)*24*60*60*1000).toISOString()})),
  goal:'jee',
  announcements:[{id:'qa-announcement-1',org_id:'qa-institute',title:'Your weekly learning update is ready',body:'Review your upcoming classes and use the planner to set a realistic study goal for the week.',created_at:new Date().toISOString()}],
  announcementsUnavailable:false,
  roleLinks:[],
  unavailable:false
 };
 const stats={lessonsThisWeek:3,streakDays:3};
 return <StudyFrame preview email="student.preview@educore.invalid" active="home" dashboardVariant="filko" dashboardStats={stats}>
  <StudentOverviewView data={data} query={{}} stats={stats}/>
 </StudyFrame>;
}

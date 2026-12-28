import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {EnrolledBatches} from '@/components/study/account-learning';
import type {StudentData} from '@/lib/student-home-data';
function at(days:number,hour:number){
 const date=new Date(Date.now()+days*86400000);
 date.setUTCHours(hour-6,30,0,0);
 return date.toISOString();
}
export default function StudentCoursesPreview(){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 const data:StudentData={
  displayName:'Aarav Mehta',
  batches:[
   {id:'qa-jee-2027',org_id:'qa-institute',title:'JEE Target 2027'},
   {id:'qa-foundation-2027',org_id:'qa-institute',title:'Foundation Mathematics'}
  ],
  classes:[
   {id:'qa-course-session-1',org_id:'qa-institute',batch_id:'qa-jee-2027',title:'Physics · Laws of Motion',starts_at:at(0,17),ends_at:at(0,18),meeting_url:null},
   {id:'qa-course-session-2',org_id:'qa-institute',batch_id:'qa-foundation-2027',title:'Algebra · Linear Equations',starts_at:at(2,11),ends_at:at(2,12),meeting_url:null}
  ],
  tasks:[],completed:[],completedActivity:[],goal:'jee',announcements:[],
  announcementsUnavailable:false,roleLinks:[],unavailable:false
 };
 return <StudyFrame preview email="student.preview@educore.invalid" active="my-batches"><EnrolledBatches data={data}/></StudyFrame>;
}

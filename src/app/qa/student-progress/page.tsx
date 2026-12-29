import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {StudentProgressView} from '@/components/study/student-progress';
import {lessons} from '@/lib/study/lessons.mjs';
import type {StudentData} from '@/lib/student-home-data';
export const dynamic='force-dynamic';
export default async function StudentProgressPreview({searchParams}:{searchParams:Promise<{state?:string}>}){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 const {state}=await searchParams;
 const unavailable=state==='unavailable',empty=state==='empty';
 const ids=empty||unavailable?[]:lessons.slice(0,3).map(item=>item.id);
 const data:StudentData={displayName:'Preview learner',batches:empty||unavailable?[]:[{id:'qa-batch',org_id:'qa-org',title:'Preview course'}],classes:[],tasks:empty||unavailable?[]:[{id:'preview-task',title:'Revision',due_on:null,done:true}],completed:ids,completedActivity:ids.map(lesson=>({lesson,completedAt:new Date().toISOString()})),goal:'other',announcements:[],announcementsUnavailable:unavailable,roleLinks:[],unavailable,sources:{courses:!unavailable,classes:!unavailable,tasks:!unavailable,progress:!unavailable}};
 return <StudyFrame preview active="progress"><StudentProgressView data={data}/></StudyFrame>;
}

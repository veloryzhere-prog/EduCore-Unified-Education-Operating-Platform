import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {StudentLearnHub} from '@/components/study/student-learn-hub';
import type {StudentData} from '@/lib/student-home-data';
export const dynamic='force-dynamic';
export default async function LearnPreview({searchParams}:{searchParams:Promise<{state?:string}>}){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 const {state}=await searchParams;
 const unavailable=state==='unavailable',empty=state==='empty';
 const data:StudentData={displayName:'Preview learner',batches:empty||unavailable?[]:[{id:'qa-batch',org_id:'qa-institute',title:'Preview course'}],classes:[],tasks:unavailable?[]:[{id:'qa-task',title:'Review practice notes',due_on:'2020-01-01',done:false}],completed:[],completedActivity:[],goal:'other',announcements:[],announcementsUnavailable:unavailable,roleLinks:[],unavailable,sources:{courses:!unavailable,classes:!unavailable,tasks:!unavailable,progress:!unavailable}};
 return <StudyFrame preview email="learn.preview@educore.invalid" active="learn"><StudentLearnHub data={data}/></StudyFrame>;
}

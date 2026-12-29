import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {StudentMoreHub} from '@/components/study/student-more-hub';
export const dynamic='force-dynamic';
import type {StudentData} from '@/lib/student-home-data';
export default async function MorePreview({searchParams}:{searchParams:Promise<{state?:string}>}){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 const {state}=await searchParams;
 const data:StudentData|null=state==='unavailable'?{displayName:'Preview learner',batches:[],classes:[],tasks:[],completed:[],completedActivity:[],goal:'other',announcements:[],announcementsUnavailable:true,roleLinks:[],unavailable:true,sources:{courses:false,classes:false,tasks:false,progress:false}}:null;
 return <StudyFrame preview active="more"><StudentMoreHub data={data}/></StudyFrame>;
}

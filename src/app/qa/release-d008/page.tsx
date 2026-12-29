import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {ClassDashboard,IndependentScope} from '@/features/student/release/dashboard';
import {ClassOnboarding} from '@/features/student/release/onboarding';
import type {FreeResourceData} from '@/features/student/free-resources/data';
import type {StudentData} from '@/lib/student-home-data';
export const dynamic='force-dynamic';
export default async function Preview({searchParams}:{searchParams:Promise<{state?:string;mode?:string}>}){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 const q=await searchParams,unavailable=q.state==='unavailable';
 if(q.mode==='onboarding')return <ClassOnboarding next="/home" preview unavailable={unavailable}/>;
 const resources:FreeResourceData={batches:[{id:'qa-batch',class_level:11,title:'Free Resource',price_paise:0}],enrolledIds:q.state==='enrolled'?['qa-batch']:[],preferredClass:11,selectedClass:11,section:null,items:[],subjects:[],savedIds:[],unavailable,itemsUnavailable:false,query:'',subject:'',savedOnly:false,detail:null,page:1,hasNext:false};
 const data:StudentData={displayName:'Preview learner',batches:[],classes:[],tasks:[],completed:[],completedActivity:[],goal:'other',announcements:[],announcementsUnavailable:unavailable,roleLinks:[],unavailable,sources:{classes:!unavailable,courses:!unavailable,progress:!unavailable,tasks:!unavailable}};
 return <StudyFrame preview active="home" compact>{q.mode==='scope'?<IndependentScope title="Tests & assignments"/>:<ClassDashboard data={data} resources={resources}/>}</StudyFrame>
}

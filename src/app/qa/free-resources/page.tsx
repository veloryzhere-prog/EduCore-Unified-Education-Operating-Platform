import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {FreeResourcePage} from '@/features/student/free-resources/view';
import {classLevels,parseClass,parseSection} from '@/features/student/free-resources/contracts.mjs';
import type {FreeResourceData,FreeQuery} from '@/features/student/free-resources/data';
export const dynamic='force-dynamic';
export default async function Preview({searchParams}:{searchParams:Promise<FreeQuery&{state?:string}>}){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 const q=await searchParams,level=parseClass(q.class)??11;
 const batches=classLevels.map(c=>({id:'qa-free-'+c,class_level:c,title:'Free Resource',price_paise:0}));
 const data:FreeResourceData={batches,enrolledIds:q.state==='enrolled'?['qa-free-'+level]:[],preferredClass:11,selectedClass:level,section:parseSection(q.section),items:[],subjects:[],savedIds:[],unavailable:q.state==='unavailable',itemsUnavailable:false,query:'',subject:'',savedOnly:false,detail:null,page:1,hasNext:false};
 return <StudyFrame preview active="my-batches"><FreeResourcePage data={data} preview/></StudyFrame>;
}

import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {AccountProgress,AchievementsView,CertificatesView} from '@/features/student/account/views';
import type {AccountStats} from '@/features/student/account/data';
export const dynamic='force-dynamic';
export default async function Preview({searchParams}:{searchParams:Promise<{state?:string;mode?:string}>}){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 const q=await searchParams,available=q.state!=='unavailable',empty=q.state==='empty';
 const value=(n:number)=>available?(empty?0:n):null;
 const stats:AccountStats={answered:value(4),correct:value(3),accuracy:available&&!empty?75:null,reviewed:value(5),saved:value(3),bookmarked:value(2),freeBatches:value(1),lessons:value(2),tasks:value(6),doneTasks:value(5),submitted:value(1),average:available&&!empty?80:null,recentCount:value(1)};
 return <StudyFrame preview active="progress">{q.mode==='achievements'?<AchievementsView stats={stats}/>:q.mode==='certificates'?<CertificatesView/>:<AccountProgress mode="progress" account={{home:null,stats}}/>}</StudyFrame>;
}

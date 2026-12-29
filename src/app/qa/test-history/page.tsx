import {notFound} from 'next/navigation';
import {StudentTestHistoryView} from '@/components/study/student-test-history';
export const dynamic='force-dynamic';
export default async function TestHistoryPreview({searchParams}:{searchParams:Promise<{status?:string;q?:string;state?:string}>}){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 const params=await searchParams;
 const filled=params.state==='filled';
 const now=Date.now(),at=(offset:number)=>new Date(now+offset*60000).toISOString();
 const attempts=filled?[{id:'qa-1',exam_id:'qa-physics',started_at:at(-90),deadline:at(-30),submitted_at:at(-45),score:-2,max_score:20},{id:'qa-2',exam_id:'qa-math',started_at:at(-5),deadline:at(55),submitted_at:null,score:null,max_score:null},{id:'qa-3',exam_id:'qa-physics',started_at:at(-120),deadline:at(-60),submitted_at:null,score:null,max_score:null}]:[];
 const exams=filled?[{id:'qa-physics',title:'Physics practice assessment',duration_minutes:60,opens_at:at(-180),closes_at:at(180)},{id:'qa-math',title:'Mathematics practice assessment',duration_minutes:60,opens_at:at(-180),closes_at:at(180)}]:[];
 return <StudentTestHistoryView email="student.preview@educore.invalid" attempts={attempts} exams={exams} pageError={params.state==='unavailable'} searchParams={params} preview previewState={params.state==='filled'?'filled':params.state==='unavailable'?'unavailable':'empty'}/>;
}

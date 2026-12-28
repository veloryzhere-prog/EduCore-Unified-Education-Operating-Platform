import {notFound} from 'next/navigation';
import {StudentTestHistoryView} from '@/components/study/student-test-history';
export const dynamic='force-dynamic';
export default async function TestHistoryPreview({searchParams}:{searchParams:Promise<{status?:string;q?:string}>}){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 const params=await searchParams;
 return <StudentTestHistoryView email="student.preview@educore.invalid" attempts={[]} exams={[]} searchParams={params} preview/>;
}

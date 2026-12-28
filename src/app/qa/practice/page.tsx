import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {StudentPracticeHub} from '@/components/study/student-practice-hub';
export const dynamic='force-dynamic';
export default function PracticePreview(){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 return <StudyFrame preview email="student.preview@educore.invalid" active="practice"><StudentPracticeHub/></StudyFrame>;
}

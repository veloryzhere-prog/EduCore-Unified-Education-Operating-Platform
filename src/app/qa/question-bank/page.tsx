import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {QuestionBank} from '@/components/study/academic-library';
export const dynamic='force-dynamic';
export default function QuestionBankPreview(){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 return <StudyFrame preview email="student.preview@educore.invalid" active="practice"><QuestionBank mode="bank"/></StudyFrame>;
}

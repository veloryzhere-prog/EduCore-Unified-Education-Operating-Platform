import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {QuestionBank} from '@/components/study/academic-library';
export const dynamic='force-dynamic';
export default function QuestionBankPreview(){
 if(process.env.NODE_ENV==='production')notFound();
 return <StudyFrame preview email="student.preview@educore.invalid" active="practice"><QuestionBank mode="custom"/></StudyFrame>;
}

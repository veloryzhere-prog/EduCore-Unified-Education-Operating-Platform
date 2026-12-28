import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {StudentAiTutor} from '@/components/study/student-ai-tutor';
export const dynamic='force-dynamic';
export default function AiTutorPreview(){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 return <StudyFrame preview active="assistant"><div className="ec-campusly-page"><StudentAiTutor/></div></StudyFrame>;
}

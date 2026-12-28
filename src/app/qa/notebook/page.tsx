import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {StudentNotebook} from '@/components/study/student-notebook';
export const dynamic='force-dynamic';
export default function MyNotesPreview(){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 return <StudyFrame preview active="my-notes"><StudentNotebook cloudAvailable={false} initialNotes={[]}/></StudyFrame>;
}

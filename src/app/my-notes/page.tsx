import {StudyFrame} from '@/components/study/studio';
import {uiSession} from '@/lib/ui-session';
import {StudentNotebook} from '@/components/study/student-notebook';
export const dynamic='force-dynamic';
export default async function MyNotes(){const session=await uiSession();return <StudyFrame email={session.email||undefined} active="my-notes"><StudentNotebook/></StudyFrame>}

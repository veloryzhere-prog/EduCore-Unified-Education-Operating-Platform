import {StudyFrame} from '@/components/study/studio';
import {uiSession} from '@/lib/ui-session';
import {loadPersonalNotes} from '@/lib/personal-notes';
import {StudentNotebook} from '@/components/study/student-notebook';
export const dynamic='force-dynamic';
export default async function MyNotes(){
 const [session,cloud]=await Promise.all([uiSession(),loadPersonalNotes()]);
 return <StudyFrame email={session.email||undefined} active="my-notes"><StudentNotebook cloudAvailable={session.signedIn&&cloud.available} initialNotes={cloud.notes}/></StudyFrame>;
}

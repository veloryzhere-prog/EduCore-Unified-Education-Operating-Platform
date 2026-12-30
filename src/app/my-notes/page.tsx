import {access} from '@/lib/access';
import {favoriteIds} from '@/features/student/favorites/data';
import {StudyFrame} from '@/components/study/studio';
import {uiSession} from '@/lib/ui-session';
import {loadPersonalNotes} from '@/lib/personal-notes';
import {StudentNotebook} from '@/components/study/student-notebook';
export const dynamic='force-dynamic';
export default async function MyNotes({searchParams}:{searchParams:Promise<{note?:string}>}){
 const [session,cloud,w,q,saved]=await Promise.all([uiSession(),loadPersonalNotes(),access(),searchParams,favoriteIds('note')]);
 return <StudyFrame email={session.email||undefined} active="my-notes"><StudentNotebook key={w.user.id} accountId={w.user.id} initialNoteId={q.note} favoriteNoteIds={saved} cloudAvailable={session.signedIn&&cloud.available} initialNotes={cloud.notes}/></StudyFrame>;
}

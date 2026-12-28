import {StudyFrame} from '@/components/study/studio';
import {uiSession} from '@/lib/ui-session';
import {StudentBadges} from '@/components/study/student-badges';
export const dynamic='force-dynamic';
export default async function Achievements(){
 const session=await uiSession();
 return <StudyFrame email={session.email||undefined} active="achievements"><StudentBadges/></StudyFrame>;
}

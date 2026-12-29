import {StudyFrame} from '@/components/study/studio';
import {StudentAskHub} from '@/features/student/connect/view';
import {studentHomeData} from '@/lib/student-home-data';
import {access} from '@/lib/access';
export const dynamic='force-dynamic';
export default async function AskPage(){const {user}=await access();const data=await studentHomeData();return <StudyFrame email={user.email||user.phone} active="ask"><StudentAskHub data={data} signedIn/></StudyFrame>}

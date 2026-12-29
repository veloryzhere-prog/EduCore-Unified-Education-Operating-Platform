import Link from 'next/link';
import {StudyFrame} from '@/components/study/studio';
import {StudentHelp} from '@/components/study/student-help';
import {uiSession} from '@/lib/ui-session';
import {studentHomeData} from '@/lib/student-home-data';
export const dynamic='force-dynamic';
export default async function Help(){
 const session=await uiSession(),liveContact=process.env.EDUCORE_LIVE_STUDENT_DATA==='1';
 if(!session.signedIn)return <main id="main" className="ec-p5-public-help"><nav aria-label="Help navigation"><Link href="/">EduCore home</Link><Link href="/auth">Sign in</Link></nav><StudentHelp liveContact={liveContact}/></main>;
 const data=await studentHomeData();
 const recordLinks=(data?.roleLinks||[]).filter(item=>item.label==='Academic records & support');
 return <StudyFrame email={session.email||session.phone} active="help"><StudentHelp recordLinks={recordLinks} liveContact={liveContact}/></StudyFrame>;
}

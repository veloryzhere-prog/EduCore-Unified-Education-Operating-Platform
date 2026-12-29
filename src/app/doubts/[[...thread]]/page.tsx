import {StudyFrame} from '@/components/study/studio';
import {StudentDoubtsHub} from '@/features/student/connect/view';
import {studentHomeData} from '@/lib/student-home-data';
import {access} from '@/lib/access';
import {notFound} from 'next/navigation';
export const dynamic='force-dynamic';
export default async function Page({params}:{params:Promise<{thread?:string[]}>}){const {user}=await access(),{thread=[]}=await params;if(thread.length>1)notFound();const data=await studentHomeData();return <StudyFrame email={user.email||user.phone} active="doubts"><StudentDoubtsHub data={data} compose={thread[0]==='new'}/></StudyFrame>}

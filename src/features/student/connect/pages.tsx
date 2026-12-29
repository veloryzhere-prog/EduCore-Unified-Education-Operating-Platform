import {access} from '@/lib/access';
import {StudyFrame} from '@/components/study/studio';
import {studentHomeData} from '@/lib/student-home-data';
import {EventView,MentorshipView} from './view';
export async function EventsPage({id}:{id?:string}){const {user}=await access(),data=await studentHomeData();return <StudyFrame email={user.email||user.phone} active="events"><EventView data={data} id={id}/></StudyFrame>}
export async function MentorshipPage({legacy=false}:{legacy?:boolean}){const {user}=await access(),data=await studentHomeData();return <StudyFrame email={user.email||user.phone} active="mentorship"><MentorshipView data={data} legacy={legacy}/></StudyFrame>}

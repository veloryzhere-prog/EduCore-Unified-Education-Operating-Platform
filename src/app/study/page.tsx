import {redirect} from 'next/navigation';
import {uiSession} from '@/lib/ui-session';
import {StudentHome} from '@/components/study/student-home';
export default async function Study(){if((await uiSession()).signedIn)redirect('/student');return <StudentHome active="study"/>}

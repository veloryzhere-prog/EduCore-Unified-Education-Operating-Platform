import {redirect} from 'next/navigation';
import {uiSession} from '@/lib/ui-session';
import {StudentHome} from '@/components/study/student-home';
export default async function Home({searchParams}:{searchParams:Promise<{demo?:string}>}){
 const [session,q]=await Promise.all([uiSession(),searchParams]);
 if(session.signedIn&&q.demo!=='1')redirect('/student');
 return <StudentHome active="home"/>
}

import Link from 'next/link';
import {EnrolledBatches} from '@/components/study/account-learning';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
import {StudyFrame} from '@/components/study/studio';
import {ArrowRight,BookOpen,ShieldCheck} from 'lucide-react';
export const dynamic='force-dynamic';
export default async function Page(){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame email={session.email||undefined} active="my-batches">
  {!session.signedIn?<div className="ec-campusly-page"><section className="card ec-cp-private-state"><div><span className="l">YOUR LEARNING / ACCOUNT ACCESS</span><h1>My courses</h1><p>Sign in to see institution-linked courses, active enrolments and the lessons you can continue.</p><Link href="/auth" className="btn pri">Sign in to view courses <ArrowRight className="i"/></Link></div><div className="ec-cp-private-art"><ShieldCheck className="i"/><strong>Your learning records stay connected to your account.</strong></div></section></div>:data?.batches.length?<EnrolledBatches data={data}/>:<div className="ec-campusly-page"><section className="card ec-cp-empty"><BookOpen className="i"/><strong>{data?.unavailable?'Course records are unavailable.':'No active courses yet.'}</strong><p>{data?.unavailable?'Your course records could not be refreshed. Try again shortly.':'When an institution confirms a course enrolment for your account, it will appear here.'}</p><Link href="/courses" className="btn pri">Explore courses <ArrowRight className="i"/></Link></section></div>}
 </StudyFrame>;
}

import Link from 'next/link';
import {DemoPage} from '@/components/study/demo-page';
import {EnrolledBatches} from '@/components/study/account-learning';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
export const dynamic='force-dynamic';
export default async function Page(){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <DemoPage active="my-batches"><div className="p1-my-batches">
  {!session.signedIn?<section className="p1-enrolled-batches p1-enrolled-empty">
   <header className="p1-my-batches-heading"><div><span className="p1-eyebrow">YOUR LEARNING</span><h1>My courses</h1><p>Sign in to see the institution-linked courses and batches available to your account.</p></div></header>
   <div className="p1-empty-state"><h3>Your courses are private to your account</h3><p>Sign in to view confirmed enrolments, open lessons and continue your academic work.</p><Link href="/auth">Sign in to continue</Link></div>
  </section>:data?.batches.length?<EnrolledBatches data={data}/>:<section className="p1-enrolled-batches">
   <header className="p1-my-batches-heading"><div><span className="p1-eyebrow">YOUR LEARNING</span><h1>My courses</h1><p>Your institution-linked courses will appear here once an active enrolment is available.</p></div><Link href="/batches">Explore batches</Link></header>
   <div className="p1-empty-state"><h3>{data?.unavailable?'Your course records are temporarily unavailable':'No active course enrolments yet'}</h3><p>{data?.unavailable?'Please refresh the page. Your course data has not been replaced with sample records.':'Explore published programmes or ask your institution to activate your enrolment.'}</p><Link href="/batches">Explore published batches</Link></div>
  </section>}
 </div></DemoPage>;
}

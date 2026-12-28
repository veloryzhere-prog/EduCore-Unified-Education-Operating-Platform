import Link from 'next/link';
import {DemoPage} from '@/components/study/demo-page';
import {EnrolledBatches} from '@/components/study/account-learning';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
import {ArrowRight,BookOpen,ShieldCheck} from 'lucide-react';
export const dynamic='force-dynamic';
export default async function Page(){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <DemoPage active="my-batches"><div className="ec-v2-my-courses">
  {!session.signedIn?<section className="ec-v2-private-state"><div><span className="ec-v2-eyebrow">YOUR LEARNING / ACCOUNT ACCESS</span><h1>Courses that move with you.</h1><p>Sign in to see institution-linked courses, confirmed enrolments and the lessons you can continue.</p><Link href="/auth" className="ec-v2-button ec-v2-button-dark">Sign in to view courses <ArrowRight size={16}/></Link></div><div className="ec-v2-private-art"><ShieldCheck size={38}/><span>PRIVATE LEARNING RECORDS</span><strong>Your progress stays connected to your account.</strong></div></section>:data?.batches.length?<EnrolledBatches data={data}/>:<section className="ec-v2-enrolments"><header className="ec-v2-section-head"><div><span className="ec-v2-eyebrow">YOUR LEARNING / PRIVATE TO YOUR ACCOUNT</span><h1>My courses</h1><p>Your institution-linked courses will appear here once an active enrolment is available.</p></div><Link href="/batches" className="ec-v2-inline-link">Explore batches <ArrowRight size={15}/></Link></header><div className="ec-v2-empty-large"><BookOpen size={27}/><span>{data?.unavailable?'COURSE RECORDS UNAVAILABLE':'NO ACTIVE ENROLMENTS'}</span><h2>{data?.unavailable?'Your courses could not be refreshed.':'Your next course will live here.'}</h2><p>{data?.unavailable?'Refresh the page to try again. No sample enrolments are shown.':'Explore published cohorts or ask your institution to activate your enrolment.'}</p><Link href="/batches">Explore published batches <ArrowRight size={14}/></Link></div></section>}
 </div></DemoPage>;
}
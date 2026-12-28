import Link from 'next/link';
import {DemoPage} from '@/components/study/demo-page';
import {EnrolledBatches} from '@/components/study/account-learning';
import {studentHomeData} from '@/lib/student-home-data';
export const dynamic='force-dynamic';
export default async function Page(){
 const data=await studentHomeData();
 return <DemoPage active="my-batches"><div className="p1-my-batches">
  {data?.batches.length?<EnrolledBatches data={data}/>:<section className="p1-enrolled-batches">
   <header className="p1-my-batches-heading"><div><span className="p1-eyebrow">YOUR LEARNING</span><h1>My courses</h1><p>Your institution-linked courses will appear here once an active enrolment is available.</p></div><Link href="/batches">Explore batches</Link></header>
   <div className="p1-empty-state"><h3>{data?.unavailable?'Your course records are temporarily unavailable':'No active course enrolments yet'}</h3><p>{data?.unavailable?'Please refresh the page. Your course data has not been replaced with sample records.':'Explore published programmes or ask your institution to activate your enrolment.'}</p><Link href="/batches">Explore published batches</Link></div>
  </section>}
 </div></DemoPage>;
}

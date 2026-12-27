import Link from 'next/link';
import {DemoPage} from '@/components/study/demo-page';
import {EnrolledBatches} from '@/components/study/account-learning';
import {studentHomeData} from '@/lib/student-home-data';
export const dynamic='force-dynamic';
export default async function Page(){
 const data=await studentHomeData();
 return <DemoPage active="my-batches">
  {data?.batches.length?<EnrolledBatches data={data}/>:<section className="ec-app-page">
   <div className="ec-surface"><h1 className="text-xl font-semibold">My Batches</h1><p className="mt-2 text-sm text-[#626271]">{data?.unavailable?'Your enrolled batches could not be loaded. Please refresh or contact support.':'No active batches have been assigned to your account yet.'}</p><Link className="ec-outline mt-4 inline-flex" href="/batches">Explore published programmes</Link></div>
  </section>}
 </DemoPage>;
}

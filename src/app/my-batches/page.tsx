import {DemoPage} from '@/components/study/demo-page';
import {MyBatches} from '@/components/study/batch-workspace';
import {EnrolledBatches} from '@/components/study/account-learning';
import {studentHomeData} from '@/lib/student-home-data';
export default async function Page(){const data=await studentHomeData();return <DemoPage active="my-batches">{data&&<EnrolledBatches data={data}/>}<MyBatches/></DemoPage>}

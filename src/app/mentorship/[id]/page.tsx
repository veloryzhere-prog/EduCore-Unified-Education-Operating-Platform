import {DemoPage} from '@/components/study/demo-page';import {StudentSupport} from '@/components/study/student-support-ui';
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <DemoPage active="mentorship"><StudentSupport mode="mentorship" id={id}/></DemoPage>}

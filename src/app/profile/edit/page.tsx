import {redirect} from 'next/navigation';import {DemoPage} from '@/components/study/demo-page';import {StudentSupport} from '@/components/study/student-support-ui';export default function Page(){if(process.env.EDUCORE_LIVE_STUDENT_DATA==='1')redirect('/home#settings');return <DemoPage active="profile"><StudentSupport mode="edit"/></DemoPage>}


import {StudentHome} from '@/components/study/student-home';
export const dynamic='force-dynamic';
export default async function Home({searchParams}:{searchParams:Promise<{demo?:string;notice?:string;study?:string;batch?:string;org?:string;month?:string}>}){return <StudentHome active="home" query={await searchParams}/>}

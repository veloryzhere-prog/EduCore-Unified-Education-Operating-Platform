import {StudentHome} from '@/components/study/student-home';
export const dynamic='force-dynamic';
export default async function Study({searchParams}:{searchParams:Promise<{demo?:string;notice?:string;study?:string;batch?:string;month?:string}>}){return <StudentHome active="study" query={await searchParams}/>}

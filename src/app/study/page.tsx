import {StudentPlanner} from '@/components/study/student-planner';
export const dynamic='force-dynamic';
export default async function Study({searchParams}:{searchParams:Promise<{notice?:string;batch?:string;org?:string;month?:string;date?:string}>}){return <StudentPlanner query={await searchParams}/>}
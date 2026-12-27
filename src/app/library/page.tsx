import {AcademicHub} from '@/components/study/academic-library';
export default async function Page({searchParams}:{searchParams:Promise<{q?:string}>}){
 const params=await searchParams;
 return <AcademicHub initialQuery={params.q||''}/>;
}

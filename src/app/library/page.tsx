import {AcademicHub} from '@/components/study/academic-library';
import {StudyFrame} from '@/components/study/studio';

export default async function Page({searchParams}:{searchParams:Promise<{q?:string}>}){
 const params=await searchParams;
 return <StudyFrame active="library" compact><AcademicHub initialQuery={params.q||''}/></StudyFrame>;
}

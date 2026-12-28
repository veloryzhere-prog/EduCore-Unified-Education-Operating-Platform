import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {RevisionTools} from '@/components/study/academic-library';
export const dynamic='force-dynamic';
export default function FormulaSheetsPreview(){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 return <StudyFrame preview email="student.preview@educore.invalid" active="formula-sheets"><RevisionTools mode="formula"/></StudyFrame>;
}

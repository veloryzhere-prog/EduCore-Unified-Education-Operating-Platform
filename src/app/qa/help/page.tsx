import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {StudentHelp} from '@/components/study/student-help';
export const dynamic='force-dynamic';
export default function HelpPreview(){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 return <StudyFrame preview active="help"><StudentHelp/></StudyFrame>;
}

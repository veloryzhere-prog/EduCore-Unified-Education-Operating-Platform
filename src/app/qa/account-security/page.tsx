import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {StudentSecurityView} from '@/components/study/student-security';
export const dynamic='force-dynamic';
export default function SecurityPreview(){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 return <StudyFrame preview active="security"><StudentSecurityView preview summary={{email:'preview@educore.invalid',emailVerified:true,level:'aal1',factorCount:0}}/></StudyFrame>;
}

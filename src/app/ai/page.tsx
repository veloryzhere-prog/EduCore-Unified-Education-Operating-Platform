import {StudyFrame} from '@/components/study/studio';
import {access} from '@/lib/access';
import {loadFreeResources,type FreeQuery} from '@/features/student/free-resources/data';
import {AssistantView} from '@/features/student/connect/assistant';
export const dynamic='force-dynamic';
export default async function AcademicAssistant({searchParams}:{searchParams:Promise<FreeQuery>}){const [{supabase,user},q]=await Promise.all([access(),searchParams]);const section=typeof q.section==='string'&&['notes','ncert','formulas','revision','videos'].includes(q.section)?q.section:'notes';const data=await loadFreeResources(supabase,user.id,{...q,section,page:'1',item:undefined,saved:undefined});const aiConfigured=process.env.EDUCORE_AI_ENABLED==='enabled'&&!!process.env.GEMINI_API_KEY&&!!(process.env.GEMINI_PROJECT_ID||process.env.GOOGLE_CLOUD_PROJECT);return <StudyFrame email={user.email||user.phone} active="assistant"><AssistantView data={data} configured={aiConfigured}/></StudyFrame>}

import {access} from '@/lib/access';
import {StudyFrame} from '@/components/study/studio';
import {practiceData,type PracticeQuery} from './data';
import {PracticeHub,PracticeWorkspace} from './view';
import {practicePaths} from './contracts.mjs';
export async function PracticePage({mode,searchParams}:{mode:string;searchParams:Promise<PracticeQuery>}){const [workspace,q]=await Promise.all([access(),searchParams]);const data=await practiceData(workspace,mode==='hub'?'bank':mode,q);return <StudyFrame active={mode==='hub'?'practice':practicePaths[mode as keyof typeof practicePaths].slice(1)} email={workspace.user.email||workspace.user.phone}>{mode==='hub'?<PracticeHub data={data}/>:<PracticeWorkspace data={data} notice={q.notice}/>}</StudyFrame>}

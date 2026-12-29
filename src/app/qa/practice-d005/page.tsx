import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {PracticeHub,PracticeWorkspace} from '@/features/student/practice/view';
import type {PracticeData,PracticeQuery} from '@/features/student/practice/data';
import {classLevels} from '@/features/student/free-resources/contracts.mjs';
export const dynamic='force-dynamic';
export default async function Preview({searchParams}:{searchParams:Promise<PracticeQuery>}){if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();const q=await searchParams,mode=q.mode||'bank';const data:PracticeData={batches:classLevels.map(n=>({id:'qa-'+n,class_level:n})),enrolled:q.state==='locked'?[]:['qa-11'],selectedClass:11,preferredClass:11,items:q.state==='filled'?[{id:'fixture',kind:mode==='flashcards'?'flashcard':'question',subject:'Mathematics',chapter:'Arithmetic',prompt:'What is 7 + 5?',difficulty:'foundation',options:['10','11','12','13'],back:'12',daily_on:null}]:[],responses:[],saved:[],reviewed:[],error:q.state==='error',subject:'',chapter:'',difficulty:'',query:'',page:1,hasNext:false,mode};return <StudyFrame preview active="practice">{mode==='hub'?<PracticeHub data={data}/>:<PracticeWorkspace data={data} preview/>}</StudyFrame>}

import {DemoPage} from '@/components/study/demo-page';
import {QuestionBank} from '@/components/study/academic-library';
export default async function Page({searchParams}:{searchParams:Promise<{mode?:string}>}){
 const {mode}=await searchParams;
 return <DemoPage active="question-bank"><QuestionBank mode={mode==='custom'?'custom':'bank'}/></DemoPage>;
}

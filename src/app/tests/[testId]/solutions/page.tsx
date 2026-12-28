import {notFound,redirect} from 'next/navigation';
import {getExam} from '@/lib/academic-demo';
import {DemoPage} from '@/components/study/demo-page';
import {ExamResult} from '@/components/study/exam-results';
import {uuid} from '@/lib/academic/batch-catalog';
export default async function Solutions({params,searchParams}:{params:Promise<{testId:string}>;searchParams:Promise<{attempt?:string}>}){const {testId}=await params;const demo=getExam(testId);if(demo)return <DemoPage active="tests"><ExamResult exam={demo} attemptId={(await searchParams).attempt} mode="solutions"/></DemoPage>;if(!uuid.test(testId))notFound();redirect('/tests/'+testId+'/result');}

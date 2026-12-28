import {getExam} from '@/lib/academic-demo';import {DemoPage} from '@/components/study/demo-page';import {ExamResult} from '@/components/study/exam-results';
import Link from 'next/link';
import {notFound,redirect} from 'next/navigation';
import {ArrowLeft,CheckCircle2,XCircle,MinusCircle,Target,Trophy} from 'lucide-react';
import {serverClient} from '@/lib/supabase/server';
import {uuid} from '@/lib/academic/batch-catalog';
import {StudyFrame} from '@/components/study/studio';
import {MathText} from '@/components/academic/lesson-content';
import type {CbtQuestion} from '@/components/academic/cbt';
export const dynamic='force-dynamic';
type Result={score:number;max_score:number;correct:number;answered:number;total:number;questions:CbtQuestion[];answers:Record<string,number>;review:Record<string,number>|null};
export default async function ResultPage({params,searchParams}:{params:Promise<{testId:string}>;searchParams:Promise<{attempt?:string}>}){
 const {testId}=await params;const demo=getExam(testId);if(demo)return <DemoPage active="tests"><ExamResult exam={demo} attemptId={(await searchParams).attempt}/></DemoPage>;if(!uuid.test(testId))notFound();
 const s=await serverClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect('/auth');
 const r=await s.rpc('ec_exam_result',{p_exam:testId});if(r.error)throw Error('Result unavailable');const a=r.data as Result|null;if(!a)redirect('/tests');
 const metrics=[{label:'Score',value:a.score+' / '+a.max_score,Icon:Trophy,color:'#8b672f'},{label:'Accuracy',value:a.answered?Math.round(a.correct/a.answered*100)+'%':'—',Icon:Target,color:'#5142c7'},{label:'Correct',value:a.correct,Icon:CheckCircle2,color:'#60795a'},{label:'Incorrect',value:a.answered-a.correct,Icon:XCircle,color:'#a45e4d'},{label:'Unanswered',value:a.total-a.answered,Icon:MinusCircle,color:'#666674'}];
 return <StudyFrame email={user.email} active="tests"><div className="ec-campusly-page ec-live-test-result">
 <Link href="/tests" className="inline-flex items-center gap-2 text-sm text-[#5142c7]"><ArrowLeft size={16}/> All tests</Link><h1 className="mt-4" style={{fontSize:25}}>Your scorecard</h1>
 <div className="my-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{metrics.map(({label,value,Icon,color})=><section key={label} className="rounded-lg border border-[#e4e4e4] bg-white p-4"><Icon size={22} style={{color}}/><p className="mt-3 text-xs">{label}</p><strong className="mt-1 block text-2xl tabular-nums">{value}</strong></section>)}</div>
 <section className="mb-5 rounded-lg border border-[#e4e4e4] bg-white p-5"><h2>Question summary</h2><div className="my-4 flex h-3 overflow-hidden rounded-full bg-[#eee]" aria-hidden="true">{[{count:a.correct,color:'#39a373'},{count:a.answered-a.correct,color:'#d65b6e'},{count:a.total-a.answered,color:'#dcdce2'}].map((x,i)=><div key={i} style={{width:(a.total?100*Math.max(0,x.count)/a.total:0)+'%',background:x.color}}/>)}</div><p className="text-sm">{a.answered} of {a.total} questions answered.</p></section>
 <section className="rounded-lg border border-[#e4e4e4] bg-white"><header className="border-b border-[#eee] p-5"><h2>Review your answers</h2>{!a.review&&<p className="mt-2 text-sm">Correct answers become available after the examination closes.</p>}</header>{a.questions.map((q,i)=>{const answered=Object.hasOwn(a.answers,q.id),correct=a.review&&answered&&a.answers[q.id]===a.review[q.id];return <article className="border-b border-[#eee] p-5 last:border-0" key={q.id}><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-medium text-[#666674]">Question {i+1}</span><span className="text-xs font-medium" style={{color:!answered?'#666674':!a.review?'#5142c7':correct?'#237c55':'#b52d42'}}>{!answered?'Unanswered':!a.review?'Answered':correct?'Correct':'Incorrect'}</span></div><h3 className="font-semibold leading-7"><MathText text={q.prompt}/></h3><div className="mt-3 grid gap-2 text-sm">{q.options.map((o,j)=><div key={j} className="rounded border px-3 py-2" style={{borderColor:a.review&&a.review[q.id]===j?'#84c4a4':answered&&a.answers[q.id]===j?'#8170ea':'#e5e5eb',background:a.review&&a.review[q.id]===j?'#eaf6ef':answered&&a.answers[q.id]===j?'#f1edff':'white'}}><span className="mr-2 font-medium">{String.fromCharCode(65+j)}.</span><MathText text={o}/>{answered&&a.answers[q.id]===j&&<span className="ml-2 text-xs text-[#5142c7]">(Your answer)</span>}{a.review&&a.review[q.id]===j&&<span className="ml-2 text-xs text-[#237c55]">(Correct answer)</span>}</div>)}</div></article>})}</section>
 </div></StudyFrame>
}

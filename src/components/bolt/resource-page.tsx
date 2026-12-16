import {Notes,QuestionBank} from '@/components/study/academic-library';
import {DemoPage} from '@/components/study/demo-page';import {DemoResources} from '@/components/study/demo-learning';
import Link from 'next/link';
import {ArrowLeft,BookOpen,FileText,PlayCircle} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {ResourceGrid} from './resource-grid';
import {resources,type Kind} from '@/lib/bolt/resources';
import {serverClient} from '@/lib/supabase/server';
const info={notes:{title:'Notes',description:'Chapter-wise published notes for your exam and class.',icon:BookOpen,active:'notes'},pyqs:{title:'Previous year papers',description:'Browse published question papers by exam, subject and year.',icon:FileText,active:'pyqs'},'video-lectures':{title:'All classes',description:'Explore published video lessons by subject and exam.',icon:PlayCircle,active:'lectures'}};
export async function ResourcePage({kind}:{kind:Kind}){
 if(process.env.EDUCORE_LIVE_STUDENT_DATA!=='1')return <DemoPage active={info[kind].active}>{kind==='notes'?<Notes/>:kind==='pyqs'?<QuestionBank mode="py"/>:<DemoResources kind={kind}/>}</DemoPage>;
 const s=await serverClient();
 const [{rows,error},{data:{user}}]=await Promise.all([resources(kind),s.auth.getUser()]);
 const {title,description,icon:Icon,active}=info[kind];
 return <StudyFrame email={user?.email} active={active}>
  <div className="pt-5">
   <Link href="/workspaces" className="mb-4 inline-flex items-center gap-2 text-sm text-[#5142c7]"><ArrowLeft size={17}/> Study</Link>
   <section className="rounded-lg border border-[#e4e4e4] bg-white px-5 py-5"><div className="flex items-center gap-3"><Icon size={22} className="text-[#5142c7]"/><h1 style={{fontSize:22,margin:0}}>{title}</h1></div><p className="mt-2 text-sm">{description}</p></section>
   <nav aria-label="Resource types" className="mt-4 flex flex-wrap gap-1 border-b border-[#dedee5] bg-white px-3">{(['video-lectures','notes','pyqs'] as const).map(k=><Link key={k} href={'/'+k} aria-current={kind===k?'page':undefined} className={'border-b-2 px-4 py-3 text-sm font-medium '+(kind===k?'border-[#5948c9] text-[#5142c7]':'border-transparent text-[#555562]')}>{info[k].title}</Link>)}</nav>
   <ResourceGrid kind={kind} rows={rows} error={error}/>
  </div>
 </StudyFrame>
}

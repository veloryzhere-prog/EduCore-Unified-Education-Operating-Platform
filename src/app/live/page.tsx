import Link from 'next/link';
import {CalendarDays,Video,ArrowRight,Clock,BookOpen} from 'lucide-react';
import {access} from '@/lib/access';
import {StudyFrame} from '@/components/study/studio';
import {scopedLink} from '@/lib/os-registry.mjs';
export const dynamic='force-dynamic';

function when(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?value:new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(date)+' IST';
}

export default async function LiveClasses(){
 const {supabase:s,user,organizations}=await access(),now=new Date().toISOString();
 const studentOrgs=organizations.filter(org=>org.roles.includes('student')).map(org=>org.id);
 const enrollmentResult=studentOrgs.length?await s.from('ec_enrollments').select('org_id,batch_id').eq('user_id',user.id).in('org_id',studentOrgs).eq('status','active').lte('starts_at',now).or('ends_at.is.null,ends_at.gt.'+now).limit(200):{data:[],error:null};
 const enrollments=enrollmentResult.data||[];
 const batchIds=[...new Set(enrollments.map(row=>row.batch_id))];
 const classResult=batchIds.length?await s.from('ec_class_sessions').select('id,org_id,batch_id,title,starts_at,ends_at,meeting_url').in('org_id',studentOrgs).in('batch_id',batchIds).eq('published',true).gte('ends_at',now).order('starts_at').limit(100):{data:[],error:null};
 const batchResult=batchIds.length?await s.from('ec_batches').select('id,org_id,title').in('id',batchIds):{data:[],error:null};
 const validBatches=(batchResult.data||[]).filter(batch=>enrollments.some(row=>row.org_id===batch.org_id&&row.batch_id===batch.id));
 const rows=(classResult.data||[]).filter(row=>validBatches.some(batch=>batch.org_id===row.org_id&&batch.id===row.batch_id));
 const failed=!!(enrollmentResult.error||classResult.error||batchResult.error);
 return <StudyFrame email={user.email} active="lectures">
  <div className="ec-app-page">
   <header className="ec-page-heading"><div><span className="ec-overview-eyebrow">YOUR SCHEDULE</span><h1>Live classes</h1><p>Published classroom sessions from your active enrolments.</p></div></header>
   {failed?<section className="ec-surface"><h2>Class schedule unavailable</h2><p>We could not load your enrolled class sessions. Please refresh or contact your institution.</p></section>:rows.length?<div className="grid gap-3 md:grid-cols-2">{rows.map(row=>{
    const batch=validBatches.find(item=>item.id===row.batch_id&&item.org_id===row.org_id),inProgress=Date.parse(row.starts_at)<=Date.now()&&Date.parse(row.ends_at)>Date.now();
    return <article className="ec-surface flex min-w-0 flex-col gap-3" key={row.id}>
     <div className="flex items-start justify-between gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-md bg-[#eeebff] text-[#5142c7]"><Video size={21}/></span><span className="rounded-full bg-[#f3f2f7] px-2 py-1 text-xs">{inProgress?'In progress':'Upcoming'}</span></div>
     <div><h2 className="font-semibold">{row.title}</h2><p className="mt-1 text-sm text-[#666]">{batch?.title||'Your enrolled course'}</p></div>
     <p className="flex items-center gap-2 text-xs text-[#666]"><CalendarDays size={14}/>{when(row.starts_at)}</p>
     <p className="flex items-center gap-2 text-xs text-[#666]"><Clock size={14}/>{when(row.ends_at)}</p>
     <div className="mt-auto flex flex-wrap gap-2 border-t border-[#eee] pt-3">
      <Link className="ec-outline inline-flex items-center gap-2" href={scopedLink('/classes',row.org_id,row.batch_id)}>Class details <ArrowRight size={14}/></Link>
      {inProgress&&row.meeting_url&&<a className="ec-action inline-flex items-center gap-2" href={row.meeting_url} target="_blank" rel="noopener noreferrer">Join class <Video size={14}/></a>}
     </div>
    </article>;
   })}</div>:<section className="ec-surface text-center"><CalendarDays size={34} className="mx-auto mb-3 text-[#5142c7]"/><h2>No live classes scheduled</h2><p className="mx-auto mt-2 max-w-lg text-sm text-[#666]">When your teachers publish a class for one of your active enrolments, it will appear here. No sample sessions or preview classrooms are shown.</p><Link className="ec-outline mt-4 inline-flex items-center gap-2" href="/my-batches"><BookOpen size={15}/> My courses</Link></section>}
  </div>
 </StudyFrame>;
}

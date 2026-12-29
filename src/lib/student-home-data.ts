import {cache} from 'react';
import {serverClient} from '@/lib/supabase/server';
import {uiSession} from '@/lib/ui-session';
import {requiresMfa} from '@/lib/workspaces.mjs';
import {scopedLink} from '@/lib/os-registry.mjs';

type Batch={id:string;org_id:string;title:string};
type Class={id:string;org_id:string;batch_id:string;title:string;starts_at:string;ends_at:string;meeting_url?:string|null};
type Task={id:string;title:string;due_on:string|null;done:boolean};
type Announcement={id:string;org_id:string;title:string;body:string;created_at:string};
type CompletedActivity={lesson:string;completedAt:string};

export type StudentData={
 displayName:string;
 batches:Batch[];
 classes:Class[];
 tasks:Task[];
 completed:string[];
 completedActivity:CompletedActivity[];
 goal:string;
 announcements:Announcement[];
 announcementsUnavailable:boolean;
 roleLinks:{href:string;label:string}[];
 unavailable:boolean;
 sources?:{courses:boolean;classes:boolean;tasks:boolean;progress:boolean};
};

const empty=():StudentData=>({
 displayName:'',batches:[],classes:[],tasks:[],completed:[],completedActivity:[],goal:'other',
 announcements:[],announcementsUnavailable:false,roleLinks:[],unavailable:false,sources:{courses:false,classes:false,tasks:false,progress:false}
});

export const studentHomeData=cache(async function():Promise<StudentData|null>{
 const session=await uiSession();
 if(!session.signedIn)return null;
 const view=empty();
 try{
  const s=await serverClient(),{data:{user},error}=await s.auth.getUser();
  if(error||!user)return null;
  view.displayName=String(user.user_metadata?.full_name||user.user_metadata?.name||user.email?.split('@')[0]||'');
  const now=new Date().toISOString();
  const [mr,rr,ar,er,pr,tr,lr]=await Promise.all([
   s.from('ec_memberships').select('org_id').eq('user_id',user.id).eq('active',true),
   s.from('ec_roles').select('org_id,role').eq('user_id',user.id),
   s.auth.mfa.getAuthenticatorAssuranceLevel(),
   s.from('ec_enrollments').select('org_id,batch_id').eq('user_id',user.id).eq('status','active').lte('starts_at',now).or('ends_at.is.null,ends_at.gt.'+now),
   s.from('ec_learner_preferences').select('goal').eq('user_id',user.id).maybeSingle(),
   s.from('ec_study_tasks').select('id,title,due_on,done').eq('user_id',user.id).order('created_at',{ascending:false}).limit(100),
   s.from('ec_free_study_progress').select('lesson,completed_at').eq('user_id',user.id)
  ]);
  view.unavailable=[mr,rr,ar,er,pr,tr,lr].some(x=>!!x.error);
  if(!pr.error)view.goal=pr.data?.goal||'other';
  if(!tr.error){view.tasks=tr.data||[];view.sources!.tasks=true;}
  if(!lr.error){
    view.sources!.progress=true;
    view.completed=(lr.data||[]).map(x=>x.lesson);
    view.completedActivity=(lr.data||[]).map(x=>({lesson:x.lesson,completedAt:x.completed_at}));
   }
  if(mr.error||rr.error||ar.error){view.announcementsUnavailable=true;return view;}

  const orgs=(mr.data||[]).map(m=>({
   id:m.org_id,
   roles:(rr.data||[]).filter(r=>r.org_id===m.org_id).map(r=>String(r.role))
  }));
  for(const org of orgs){
   view.roleLinks.push({href:scopedLink('/account/records',org.id),label:'Academic records & support'});
   for(const [roles,path,label] of [
    [['teacher'],'/teacher','Teaching'],
    [['parent'],'/parent','Parent account'],
    [['owner','admin'],'/admin','Administration'],
    [['finance'],'/commerce','Admissions & fees']
   ] as const){
    if(roles.some(role=>org.roles.includes(role))){
     view.roleLinks.push({href:scopedLink(path,org.id),label});
    }
   }
  }

  const permitted=orgs.filter(o=>o.roles.includes('student')&&(!requiresMfa(o.roles)||ar.data?.currentLevel==='aal2'));
  const permittedOrgIds=permitted.map(o=>o.id);

  if(permittedOrgIds.length){
   const noticeResult=await s.from('ec_announcements')
    .select('id,org_id,title,body,created_at')
    .in('org_id',permittedOrgIds)
    .eq('published',true)
    .order('created_at',{ascending:false})
    .limit(4);
   if(noticeResult.error)view.announcementsUnavailable=true;
   else view.announcements=(noticeResult.data||[]) as Announcement[];
  }

  if(er.error)return view;
  const enrollments=(er.data||[]).filter(e=>permitted.some(o=>o.id===e.org_id));
  if(!enrollments.length){view.sources!.courses=true;view.sources!.classes=true;return view;}

  const br=await s.from('ec_batches')
   .select('id,org_id,title')
   .in('id',[...new Set(enrollments.map(e=>e.batch_id))])
   .eq('status','active');
  if(br.error){view.unavailable=true;return view}
  view.sources!.courses=true;
  view.batches=(br.data||[]).filter(b=>enrollments.some(e=>e.org_id===b.org_id&&e.batch_id===b.id));
  if(!view.batches.length){view.sources!.classes=true;return view;}

  const cr=await s.from('ec_class_sessions')
   .select('id,org_id,batch_id,title,starts_at,ends_at,meeting_url')
   .in('batch_id',view.batches.map(b=>b.id))
   .eq('published',true)
   .gte('ends_at',now)
   .order('starts_at')
   .limit(100);
  if(cr.error){view.unavailable=true;return view}
  view.sources!.classes=true;
  view.classes=(cr.data||[]).filter(c=>view.batches.some(b=>b.org_id===c.org_id&&b.id===c.batch_id));
  return view;
 }catch{return {...view,unavailable:true,announcementsUnavailable:true}}
});

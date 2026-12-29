import {uiSession} from '@/lib/ui-session';
import Link from 'next/link';
import {notFound,redirect} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {Check} from '@/components/study/check';
import {findLesson,lessons} from '@/lib/study/lessons.mjs';
import {serverClient} from '@/lib/supabase/server';
import {ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,Clock3} from 'lucide-react';
export const dynamic='force-dynamic';
export default async function Lesson({params,searchParams}:{params:Promise<{lesson:string}>,searchParams:Promise<{notice?:string}>}){
 const {lesson}=await params,q=await searchParams;
 if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(lesson)){
  const c=await serverClient();const {data:{user}}=await c.auth.getUser();if(!user)redirect('/auth');
  const r=await c.from('ec_batches').select('id,org_id').eq('id',lesson).maybeSingle();if(r.error)throw Error('Classroom unavailable');if(!r.data)notFound();
  redirect('/learning?org='+r.data.org_id+'&batch='+r.data.id);
 }
 const l=findLesson(lesson);if(!l)notFound();
 const session=await uiSession();if(!session.signedIn)redirect('/auth');
 return <StudyFrame email={session.email} active="study"><div className="ec7-page"><header className="ec7-heading"><div><h1>Lesson not currently published</h1><p>This former sample lesson is no longer part of the published class catalogue. Existing progress records are preserved.</p></div></header><Link href="/my-batches/free-resources" className="ec7-button">Explore class resources <ArrowRight size={16}/></Link></div></StudyFrame>;
}

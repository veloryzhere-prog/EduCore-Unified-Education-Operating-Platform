import Link from 'next/link';
import {ArrowLeft,BookOpen,CalendarDays,GraduationCap,Settings,UserRound,ClipboardList,ShieldCheck,Smartphone} from 'lucide-react';
import {access} from '@/lib/access';
import {signOutEverywhere} from '@/app/auth/actions';
import {StudyFrame} from '@/components/study/studio';
import {goalName} from '@/lib/consumer/goals';
export const dynamic='force-dynamic';
export default async function Profile(){
 const {user,supabase:s}=await access();
 const [pref,progress,tasks]=await Promise.all([
  s.from('ec_learner_preferences').select('goal').eq('user_id',user.id).maybeSingle(),
  s.from('ec_free_study_progress').select('lesson',{count:'exact',head:true}).eq('user_id',user.id),
  s.from('ec_study_tasks').select('id',{count:'exact',head:true}).eq('user_id',user.id).eq('done',true)
 ]);
 const metadata=user.user_metadata||{};
 const name=typeof metadata.full_name==='string'&&metadata.full_name.trim()?metadata.full_name.trim():typeof metadata.name==='string'&&metadata.name.trim()?metadata.name.trim():user.email?.split('@')[0]||'Student';
 const goal=pref.error?'Unavailable':goalName(pref.data?.goal||'other'),panel='rounded-lg border border-[#e5e5e5] bg-white p-5';
 return <StudyFrame email={user.email} active="profile"><div className="mx-auto max-w-[1000px] py-6">
  <Link href="/home" className="inline-flex items-center gap-2 text-sm text-[#5142c7]"><ArrowLeft size={16}/> Back to Study</Link>
  <section className="mt-5 rounded-lg border border-[#e5e5e5] bg-white px-5 py-9 text-center"><div className="mx-auto grid size-24 place-items-center rounded-full bg-[#e6e3f3] text-[#5142c7]"><UserRound size={45} strokeWidth={1.5}/></div><h1 className="mt-4 break-words" style={{fontSize:28}}>{name}</h1><span className="inline-flex rounded-full bg-[#eeebff] px-3 py-1 text-xs font-medium text-[#5142c7]">EduCore learner</span></section>
  <div className="my-4 grid gap-3 sm:grid-cols-3">{[{label:'Lessons completed',value:progress.error?'Unavailable':progress.count??0,Icon:BookOpen},{label:'Tasks completed',value:tasks.error?'Unavailable':tasks.count??0,Icon:ClipboardList},{label:'Learning goal',value:goal,Icon:GraduationCap}].map(({label,value,Icon})=><div className={panel} key={label}><Icon size={18} className="mb-3 text-[#5142c7]"/><p className="text-xs">{label}</p><strong className="mt-1 block break-words text-lg">{value}</strong></div>)}</div>
  <div className="grid items-start gap-4 md:grid-cols-2">
   <section className={panel}><h2 className="mb-5 flex items-center gap-2"><UserRound size={20}/> Personal details</h2><dl className="space-y-4 text-sm">
    <div><dt className="text-xs text-[#666]">Display name</dt><dd className="mt-1 break-words">{name}</dd></div>
    <div><dt className="text-xs text-[#666]">Account email</dt><dd className="mt-1 break-all">{user.email||'Not available'}</dd></div>
    <div><dt className="text-xs text-[#666]">Email verification</dt><dd className="mt-1 flex items-center gap-2"><ShieldCheck size={16}/>{user.email_confirmed_at?'Verified':'Not verified'}</dd></div>
    <div><dt className="text-xs text-[#666]">Mobile number</dt><dd className="mt-1 flex items-center gap-2 break-all"><Smartphone size={16}/>{user.phone||'Not linked'}</dd></div>
    <div><dt className="text-xs text-[#666]">Mobile verification</dt><dd className="mt-1 flex items-center gap-2"><ShieldCheck size={16}/>{user.phone_confirmed_at?'Verified':'Not verified'}</dd></div>
   </dl></section>
   <section className={panel}><div className="mb-5 flex items-center justify-between gap-2"><h2 className="flex items-center gap-2"><GraduationCap size={20}/> Academic details</h2><Link href="/home#settings" className="text-xs font-semibold text-[#5142c7]">Edit goal</Link></div><p className="text-xs">Learning goal</p><strong className="mt-1 block text-sm">{goal}</strong><div className="mt-5 flex flex-col gap-4 border-t border-[#eee] pt-4"><Link href="/admissions" className="flex items-center gap-2 text-sm text-[#5142c7]"><ClipboardList size={17}/> My applications</Link><Link href="/home#planner" className="flex items-center gap-2 text-sm text-[#5142c7]"><CalendarDays size={17}/> Study planner</Link><Link href="/home#settings" className="flex items-center gap-2 text-sm text-[#5142c7]"><Settings size={17}/> Preferences</Link></div></section>
  </div>
  <section className={panel+" mt-4"}>
   <h2 className="mb-2 flex items-center gap-2"><ShieldCheck size={20}/> Security & sessions</h2>
   <p className="text-sm text-[#666]">Use an authenticator for privileged workspaces. You can also end every active EduCore session on your devices.</p>
   <div className="mt-4 flex flex-wrap gap-3">
    <Link href="/security" className="inline-flex min-h-10 items-center rounded-md border border-[#5142c7] px-4 py-2 text-sm font-semibold text-[#5142c7]">Security settings</Link>
    <form action={signOutEverywhere}><button className="min-h-10 rounded-md border border-[#ddd] px-4 py-2 text-sm font-semibold text-[#383840]">Sign out of all devices</button></form>
   </div>
  </section>
  {(pref.error||progress.error||tasks.error)&&<p role="status" className="mt-4 text-sm">Some account information could not be loaded. Try refreshing.</p>}
 </div></StudyFrame>;
}

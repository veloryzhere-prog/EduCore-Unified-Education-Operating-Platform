import {DemoPage} from '@/components/study/demo-page';import {DemoContact} from '@/components/study/demo-contact';
import Link from 'next/link';
import {MessageSquare,Mail,Send,CheckCircle,HelpCircle,ArrowRight,ShieldCheck} from 'lucide-react';
import {BoltShell} from '@/components/bolt/shell';
import {serverClient} from '@/lib/supabase/server';
import {ActionButton} from '@/components/academic/action-button';
import {sendContact} from './actions';
export const dynamic='force-dynamic';

const field='mt-2 block w-full rounded-lg border border-[#dedee5] bg-white px-3 py-3 text-sm text-[#24242a] focus-visible:outline-2 focus-visible:outline-[#5142c7]';
const primary='inline-flex items-center justify-center gap-2 rounded-lg bg-[#5142c7] px-5 py-3 text-sm font-semibold text-white hover:bg-[#4033aa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5142c7]';
const panel='rounded-xl border border-[#e5e5eb] bg-white p-5 sm:p-6';
export default async function Contact({searchParams}:{searchParams:Promise<{notice?:string}>}){
 if(process.env.EDUCORE_LIVE_STUDENT_DATA!=='1')return <DemoPage active="support"><DemoContact/></DemoPage>;
 const q=await searchParams,s=await serverClient();
 const {data:{user}}=await s.auth.getUser();
 return <BoltShell><div className="min-h-screen bg-[#f8f8fa] text-[#24242a]"><div className="mx-auto max-w-[1120px] px-4 py-8 sm:px-8 sm:py-12">
  <nav aria-label="Breadcrumb" className="mb-6 flex gap-2 text-xs text-[#666674]"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Contact us</span></nav>
  <header className="mb-8"><h1 className="text-3xl font-semibold sm:text-4xl">How can we help you?</h1><p className="mt-2 text-sm leading-6 text-[#626271]">Contact the EduCore team for help with your account, learning or course enrollment.</p></header>
  <div className="grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
   <aside aria-label="Support options" className="space-y-4">
    <section className={panel}><span className="mb-4 grid size-11 place-items-center rounded-lg bg-[#eeebff] text-[#5142c7]"><HelpCircle size={23}/></span><h2 className="text-lg font-semibold">Help centre</h2><p className="mt-2 text-sm leading-6 text-[#626271]">Find answers to common questions about your learning experience.</p><Link href="/help" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#5142c7]">Explore help centre <ArrowRight size={15}/></Link></section>
    <section className={panel}><span className="mb-4 grid size-11 place-items-center rounded-lg bg-[#e8f4ee] text-[#237c55]"><Mail size={23}/></span><h2 className="text-lg font-semibold">Account support</h2><p className="mt-2 text-sm leading-6 text-[#626271]">Send your question privately using the secure contact form.</p></section>
    <section className={panel}><h2 className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={20} className="text-[#237c55]"/> Protect your information</h2><p className="mt-2 text-xs leading-5 text-[#626271]">Never include passwords, OTPs or payment card details in your message.</p></section>
   </aside>
   <section className={panel} aria-labelledby="message-heading"><h2 id="message-heading" className="flex items-center gap-2 text-xl font-semibold"><MessageSquare size={22} className="text-[#5142c7]"/> Send a message</h2><p className="mb-6 mt-2 text-sm text-[#626271]">Tell us what you need assistance with.</p>
    {q.notice==='sent'?<p role="status" className="mb-5 flex items-center gap-2 rounded-lg bg-[#e8f4ee] p-3 text-sm text-[#237c55]"><CheckCircle size={19}/> Message submitted successfully.</p>:q.notice?<p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-800">Unable to submit message. Please try again.</p>:null}
    {user?<form action={sendContact} className="space-y-5"><div className="grid gap-5 sm:grid-cols-2"><label className="block text-sm font-medium">Your name<input name="name" autoComplete="name" required maxLength={120} className={field}/></label><label className="block text-sm font-medium">Account email<input value={user.email||''} readOnly className={field+' bg-[#f8f8fa]'}/></label></div><label className="block text-sm font-medium">Subject<input name="subject" required maxLength={180} className={field} placeholder="What do you need help with?"/></label><label className="block text-sm font-medium">Message<textarea name="message" rows={6} required maxLength={5000} className={field+' resize-y'} placeholder="Describe your question or issue"/></label><ActionButton className={primary} pending="Sending…"><Send size={17}/> Send message</ActionButton></form>:<div className="rounded-lg border border-[#e5e5eb] bg-[#f8f8fa] p-5"><h3 className="font-semibold">Sign in to contact support</h3><p className="mb-4 mt-2 text-sm leading-6 text-[#626271]">Please sign in to send a private message. This helps protect the support inbox from abuse.</p><Link className={primary} href="/auth">Login / Register <ArrowRight size={16}/></Link></div>}
   </section>
  </div>
 </div></div></BoltShell>
}

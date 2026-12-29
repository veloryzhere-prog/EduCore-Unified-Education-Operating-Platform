import Link from 'next/link';
import {ArrowRight,KeyRound,ShieldCheck,Smartphone,Mail,LogOut} from 'lucide-react';
import {signOut,signOutEverywhere} from '@/app/auth/actions';
import {Dialog,DialogClose,DialogContent,DialogDescription,DialogFooter,DialogHeader,DialogTitle,DialogTrigger} from '@/components/ui/dialog';
import {Button} from '@/components/ui/button';

export type SecuritySummary={email?:string;phone?:string;emailVerified:boolean;level:string|null;factorCount:number|null};
export function StudentSecurityView({summary,failed=false,preview=false}:{summary:SecuritySummary;failed?:boolean;preview?:boolean}){
 return <div className="ec-campusly-page ec-p5-security ec7-account-existing">
  <header className="ph"><div><h1>Account security</h1><p>Review your account sign-in methods and control EduCore sessions.</p></div><Link href="/settings" className="ec-p3-text-link">Settings <ArrowRight size={16}/></Link></header>
  {failed&&<p className="ec-planner-notice" role="alert">Unable to end your session. Try again.</p>}
  <section className="ec-p5-security-grid" aria-label="Authentication status">
   <article><Mail size={24}/><h2>Email</h2><strong>{summary.email||'Not linked'}</strong><p>{!summary.email?'Email recovery is not available until an email is linked.':summary.emailVerified?'Verified email address.':'Email confirmation is pending.'}</p></article>
   <article><Smartphone size={24}/><h2>Mobile sign-in</h2><strong>{summary.phone||'Not linked'}</strong><p>{!summary.phone?'No sign-in phone on this account.':'Mobile sign-in number on this account. SMS ownership verification is not available.'}</p></article>
   <article><ShieldCheck size={24}/><h2>Authenticator</h2><strong>{summary.factorCount===null?'Status unavailable':summary.factorCount?summary.factorCount+' verified factor'+(summary.factorCount===1?'':'s'):'No verified factor'}</strong><p>{summary.level==='aal2'?'This session has completed additional verification.':summary.level==='aal1'?'This session uses standard authentication.': 'Session assurance could not be checked.'}</p></article>
  </section>
  <section className="card ec-p5-security-panel"><KeyRound size={26}/><div><h2>Password recovery</h2><p>{summary.emailVerified?'Use the registered email address to request a recovery link.':'Email recovery is unavailable for this account. Contact support for the appropriate recovery options.'} EduCore never asks you to send passwords or verification codes through support.</p></div>{summary.emailVerified?<Link href="/auth?mode=forgot" className="ec-p3-action">Request recovery link <ArrowRight size={15}/></Link>:<Link href="/contact" className="ec-p3-action">Contact support <ArrowRight size={15}/></Link>}</section>
  <section className="card ec-p5-security-panel"><LogOut size={24}/><div><h2>Sessions</h2><p>Sign out of this browser, or end every active EduCore session if you use a shared device. This page does not list individual devices.</p></div><div className="ec-p5-session-controls">
   {preview?<p>Session actions are disabled in preview.</p>:<><form action={signOut}><input type="hidden" name="returnTo" value="/account/security"/><Button type="submit" variant="outline">Sign out here</Button></form><Dialog><DialogTrigger asChild><Button variant="outline">Sign out everywhere</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Sign out of every session?</DialogTitle><DialogDescription>You will need to sign in again on each device. This does not delete your account or learning records.</DialogDescription></DialogHeader><DialogFooter><DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose><form action={signOutEverywhere}><input type="hidden" name="returnTo" value="/account/security"/><Button variant="destructive" type="submit">Sign out everywhere</Button></form></DialogFooter></DialogContent></Dialog></>}
  </div></section>
  <section className="card ec-p5-security-panel"><ShieldCheck size={24}/><div><h2>Privacy on shared devices</h2><p>Practice records and some settings stay in browser storage after sign-out. Avoid entering personal information into sample tools on a public device.</p></div><Link href="/privacy" className="ec-p3-text-link">Privacy notice <ArrowRight size={15}/></Link></section>
 </div>;
}


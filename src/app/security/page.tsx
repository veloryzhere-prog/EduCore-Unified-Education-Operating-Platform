import Link from 'next/link';
import {access} from '@/lib/access';
import {verifyFactor} from './actions';
import {signOut} from '@/app/auth/actions';
export default async function Security({searchParams}:{searchParams:Promise<{error?:string}>}){
 const {supabase}=await access();const p=await searchParams;const {data,error}=await supabase.auth.mfa.listFactors();
 const factors=data?.totp.filter(f=>f.status==='verified')||[];
 return <main id="main" className="security-page"><section className="auth-form"><p className="eyebrow">Privileged workspace security</p><h1>Verify your identity</h1><p>Staff access requires an authenticator verification.</p>{p.error&&<p className="notice" role="alert">Verification failed. Try again.</p>}{error?<p role="alert">Unable to load authentication factors.</p>:factors.length?<form className="fields" action={verifyFactor}><label>Authenticator<select name="factor">{factors.map(f=><option key={f.id} value={f.id}>{f.friendly_name||'Authenticator'}</option>)}</select></label><label>Six-digit code<input name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoComplete="one-time-code"/></label><button className="button">Verify</button></form>:<p className="notice">Authenticator enrollment is not yet available in this foundation release. Privileged access remains locked until secure enrollment is implemented.</p>}<Link href="/workspaces">Back to workspaces</Link><form action={signOut}><button className="text-button">Sign out</button></form></section></main>
}

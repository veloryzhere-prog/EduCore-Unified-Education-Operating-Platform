import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import {passwordSignIn} from '@/app/auth/actions';
import {TurnstileField} from '@/components/auth/turnstile-field';
export function LandingPhoneLogin({signedIn=false}:{signedIn?:boolean}){
 if(signedIn)return <div style={{marginTop:16}}><Link href="/home" style={{minHeight:40,padding:'0 14px',display:'inline-flex',alignItems:'center',gap:8,borderRadius:7,background:'#5142c7',color:'#fff',fontSize:12,fontWeight:700,textDecoration:'none'}}>Continue to your learning space <ArrowRight size={16}/></Link></div>;
 const labelStyle={display:'grid',gap:4,color:'#393943',fontSize:10,fontWeight:650 as const};
 const inputStyle={width:'100%',height:38,padding:'0 11px',border:'1px solid #e5e5eb',borderRadius:7,background:'#fff',color:'#171720',fontSize:12,outline:'none'};
 return <div style={{width:'min(100%,330px)',display:'grid',gap:8}}>
  <form action={passwordSignIn} style={{width:'100%',display:'grid',gap:8}}>
   <input type="hidden" name="next" value="/home"/><input type="hidden" name="returnTo" value="landing"/>
   <label style={labelStyle}><span>Mobile number</span><input style={inputStyle} type="tel" name="identifier" inputMode="tel" autoComplete="username" placeholder="9876543210" pattern="(?:\+91)?[6-9][0-9]{9}" maxLength={13} required/></label>
   <label style={labelStyle}><span>Password</span><input style={inputStyle} type="password" name="password" autoComplete="current-password" maxLength={1024} required/></label>
   <TurnstileField name="captchaToken"/>
   <button type="submit" style={{minHeight:39,padding:'0 14px',display:'flex',alignItems:'center',justifyContent:'center',gap:8,border:0,borderRadius:7,background:'#5142c7',color:'#fff',fontSize:12,fontWeight:700,cursor:'pointer'}}>Sign in <ArrowRight size={16}/></button>
  </form>
  <p style={{margin:0,display:'flex',alignItems:'center',gap:7,color:'#6b6b77',fontSize:10}}><Link href="/auth?mode=register" data-auth-modal style={{color:'#5142c7',fontWeight:650,textDecoration:'none'}}>Create an account</Link><span>·</span><Link href="/auth?mode=forgot" style={{color:'#5142c7',fontWeight:650,textDecoration:'none'}}>Forgot password?</Link></p>
 </div>;
}

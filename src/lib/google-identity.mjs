// A nonce is a replay/CSRF defence, not a substitute for provider token verification.
export const GOOGLE_NONCE_TTL_SECONDS=600;
export function createGoogleNonce(){
 return Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
}
/** @param {string} value */
export async function hashGoogleNonce(value){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
/** @param {unknown} value @param {number} [now] */
export function readGoogleChallenge(value,now=Date.now()){
 if(typeof value!=='string')return null;
 const [issued,nonce,...rest]=value.split('.');
 if(rest.length||!/^\d{13}$/.test(issued)||!/^[0-9a-f]{64}$/.test(nonce||''))return null;
 const age=now-Number(issued);
 return age>=0&&age<=GOOGLE_NONCE_TTL_SECONDS*1000?nonce:null;
}
/** Only reject missing/mismatched nonce claims here; Supabase validates the token signature, audience and issuer.
 * @param {unknown} token @param {string} expected */
export function hasGoogleNonce(token,expected){
 if(typeof token!=='string'||token.length>16000||!(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/).test(token))return false;
 try{
  const payload=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
  const json=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(payload),c=>c.charCodeAt(0))));
  return json?.nonce===expected;
 }catch{return false;}
}

export function publicConfig(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key) throw new Error('Configure public Supabase connection in .env.local');
 return {url,key};
}
export function appOrigin(){
 const configured=process.env.APP_ORIGIN;
 if(!configured&&process.env.NODE_ENV==='production')throw new Error('APP_ORIGIN must be configured for hosted authentication');
 const origin=new URL(configured||'http://localhost:3000');
 if(origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash||!(origin.protocol==='https:'||(origin.protocol==='http:'&&['localhost','127.0.0.1'].includes(origin.hostname)))) throw new Error('Invalid APP_ORIGIN');
 return origin.origin;
}

import 'server-only';
export function pushConfig(){
 const publicKey=process.env.EDUCORE_VAPID_PUBLIC_KEY,privateKey=process.env.EDUCORE_VAPID_PRIVATE_KEY,subject=process.env.EDUCORE_VAPID_SUBJECT,service=process.env.SUPABASE_SERVICE_ROLE_KEY,token=process.env.EDUCORE_PUSH_JOB_TOKEN;
 if(process.env.EDUCORE_PUSH_REMINDERS!=='enabled'||!publicKey||!privateKey||!subject||!service||!token||token.length<32||!/^[A-Za-z0-9_-]{87}$/.test(publicKey)||!/^[A-Za-z0-9_-]{43}$/.test(privateKey)||!/^mailto:[^\s@]+@[^\s@]+$/.test(subject))return null;
 return {publicKey,privateKey,subject,service,token};
}

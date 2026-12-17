import {redirect} from 'next/navigation';
export const dynamic='force-dynamic';
// Internal compatibility route; no user-facing launcher.
export default async function Workspaces({searchParams}:{searchParams:Promise<{notice?:string;study?:string}>}){
 const q=await searchParams,params=new URLSearchParams();
 if(q.notice)params.set('notice',q.notice);
 if(q.study)params.set('study',q.study);
 redirect('/home'+(params.size?'?'+params.toString():'')+(q.study?'#planner':''));
}

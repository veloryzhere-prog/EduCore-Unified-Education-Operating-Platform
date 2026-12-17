import {redirect} from 'next/navigation';
export const dynamic='force-dynamic';
// Legacy role entry is an alias for the established student home.
export default async function Student({searchParams}:{searchParams:Promise<{notice?:string;study?:string;org?:string}>}){
 const q=await searchParams,params=new URLSearchParams();
 if(q.notice)params.set('notice',q.notice);
 if(q.study)params.set('study',q.study);
 redirect('/home'+(params.size?'?'+params.toString():'')+(q.study?'#planner':''));
}

import {redirect} from 'next/navigation';
export default async function Login({searchParams}:{searchParams:Promise<{mode?:string;next?:string}>}){
 const q=await searchParams;
 const params=new URLSearchParams();
 if(q.mode)params.set('mode',q.mode);
 if(q.next)params.set('next',q.next);
 redirect('/auth'+(params.size?'?'+params.toString():''));
}

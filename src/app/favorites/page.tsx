import {redirect} from 'next/navigation';
import {favoriteFilter} from '@/features/student/favorites/contracts.mjs';
export default async function Page({searchParams}:{searchParams:Promise<{filter?:string}>}){
 const q=await searchParams,filter=favoriteFilter(q.filter);redirect('/bookmarks'+(filter==='all'?'':'?filter='+filter));
}

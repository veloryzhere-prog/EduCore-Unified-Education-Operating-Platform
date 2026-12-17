'use server';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {PREVIEW_COOKIE} from '@/lib/ui-session';
export async function startPreview(){const jar=await cookies();jar.set(PREVIEW_COOKIE,'1',{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:60*60*24*30});redirect('/home?demo=1')}
export async function endPreview(){const jar=await cookies();jar.delete(PREVIEW_COOKIE);redirect('/auth')}


'use server';
import {redirect} from 'next/navigation';import {revalidatePath} from 'next/cache';import {instituteAccess,instituteUrl,uuid} from '@/lib/institute-access';
export async function saveAttendance(form:FormData){const val=(k:string)=>String(form.get(k)||'');const o=val('org'),s=val('session'),u=val('student'),v=val('status'),b=val('batch'),role=val('role')==='admin'?'admin':'teacher';const path='/'+role+'/attendance';const {supabase,org}=await instituteAccess(role,o);const back=instituteUrl(path,org.id,uuid.test(b)?b:undefined)+(uuid.test(s)?'&session='+encodeURIComponent(s):'');
 if(!uuid.test(s)||!uuid.test(u)||!['present','absent','late','excused'].includes(v))redirect(back+'&notice=failed');
 const {data,error}=await supabase.rpc('ec_record_attendance',{o:org.id,s,u,v});revalidatePath(path);revalidatePath('/parent');redirect(back+'&notice='+(!error&&data===true?'saved':'failed'))}

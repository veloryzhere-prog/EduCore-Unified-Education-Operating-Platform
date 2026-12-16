import {serverClient} from '@/lib/supabase/server';
export const kinds=['notes','pyqs','video-lectures'] as const;export type Kind=typeof kinds[number];
export const subjects=['Physics','Chemistry','Mathematics','Biology','Other'] as const;export const exams=['JEE','NEET','Boards'] as const;export const levels=['11','12','Both'] as const;
export type Resource={id:string;title:string;subject:string;exam:string;class_level:string;description:string;year:number|null;duration_minutes:number|null;resource_url:string};
export function safeResourceUrl(value:string){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}}
export async function resources(kind:Kind){const s=await serverClient();const r=await s.from('ec_exam_resources').select('id,title,subject,exam,class_level,description,year,duration_minutes,resource_url').eq('kind',kind).eq('published',true).order('created_at',{ascending:false}).limit(500);return {rows:(r.data||[]) as Resource[],error:!!r.error}}

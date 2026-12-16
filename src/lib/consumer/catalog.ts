import {serverClient} from '@/lib/supabase/server';
import {validGoal} from './goals';
export type Listing={id:string;title:string;description:string;goal:string};
export async function getListings(goal?:string):Promise<{items:Listing[];unavailable:boolean}>{
 try{const s=await serverClient();let q=s.from('ec_catalog_listings').select('id,title,description,goal').eq('published',true).order('title').limit(100);if(validGoal(goal)&&goal!=='other')q=q.eq('goal',goal);const r=await q;return {items:r.error?[]:(r.data||[]),unavailable:!!r.error}}catch{return {items:[],unavailable:true}}
}

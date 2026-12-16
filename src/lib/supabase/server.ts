import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
import {publicConfig} from './config';
export async function serverClient(){
 const store=await cookies(); const {url,key}=publicConfig();
 return createServerClient(url,key,{cookies:{getAll(){return store.getAll()},setAll(values){try{values.forEach(({name,value,options})=>store.set(name,value,options))}catch{/* read-only server component; proxy refreshes */}}}});
}

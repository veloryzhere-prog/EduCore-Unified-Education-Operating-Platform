'use server';
import {access} from '@/lib/access';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {parseClass,isResourceId,cleanFilter} from '@/features/student/free-resources/contracts.mjs';
import {practiceOption,practicePaths,practiceMode,practiceDifficulty} from '@/features/student/practice/contracts.mjs';
export async function practiceAction(form:FormData){
 const mode=practiceMode(form.get('mode')) as keyof typeof practicePaths,root=practicePaths[mode];
 const level=parseClass(form.get('class')),item=form.get('item'),op=form.get('op');
 const params=new URLSearchParams();if(level)params.set('class',String(level));
 for(const [key,cap] of [['subject',100],['chapter',160],['q',100]] as const){const value=cleanFilter(form.get(key),cap);if(value)params.set(key,value)}
 const difficulty=practiceDifficulty(form.get('difficulty'));if(difficulty)params.set('difficulty',difficulty);
 const page=String(form.get('page')||'');if(/^[1-9][0-9]{0,2}$/.test(page))params.set('page',page);
 const finish=(notice:string)=>{params.set('notice',notice);return redirect(root+'?'+params.toString());};
 if(!level||!isResourceId(item)||typeof item!=='string')return finish('failed');
 const {supabase:s,user}=await access();
 const batch=await s.from('ec_free_resource_batches').select('id').eq('class_level',level).maybeSingle();
 if(batch.error||!batch.data)return finish('unavailable');
 const record=await s.from('ec_practice_items').select('id,kind').eq('batch_id',batch.data.id).eq('id',item).eq('published',true).maybeSingle();
 if(record.error||!record.data)return finish('unavailable');
 if(op==='answer'&&record.data.kind==='question'){
  const option=practiceOption(form.get('option'));if(option===null)return finish('failed');
  const result=await s.from('ec_practice_responses').insert({item_id:item,selected_option:option});
  if(result.error&&result.error.code!=='23505')return finish('failed');
  const verified=await s.from('ec_practice_responses').select('item_id').eq('item_id',item).eq('user_id',user.id).maybeSingle();
  if(verified.error||!verified.data)return finish('failed');
 }else if((op==='save'||op==='unsave')&&['question','flashcard'].includes(record.data.kind)){
  const result=op==='save'?await s.from('ec_practice_saved').insert({item_id:item}):await s.from('ec_practice_saved').delete().eq('item_id',item).eq('user_id',user.id);
  if(result.error&&result.error.code!=='23505')return finish('failed');
 }else if((op==='review'||op==='unreview')&&record.data.kind==='flashcard'){
  const result=op==='review'?await s.from('ec_practice_reviewed').insert({item_id:item}):await s.from('ec_practice_reviewed').delete().eq('item_id',item).eq('user_id',user.id);
  if(result.error&&result.error.code!=='23505')return finish('failed');
 }else return finish('failed');
 revalidatePath('/bookmarks');revalidatePath(root);return finish('saved');
}

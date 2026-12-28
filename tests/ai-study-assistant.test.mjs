import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('AI tutor is optional, server-side and quota-gated per authenticated account',()=>{
 const page=read('src/app/ai/page.tsx');
 const action=read('src/app/ai/actions.ts');
 const tutor=read('src/components/study/student-ai-tutor.tsx');
 const sql=read('supabase/ai-study-assistant.sql');
 assert.ok(page.includes("process.env.EDUCORE_AI_ENABLED==='enabled'")&&page.includes('process.env.GEMINI_API_KEY'));
 assert.ok(page.includes('StudentAiTutor')&&page.includes('verified EduCore study library'));
 assert.ok(action.includes("https://generativelanguage.googleapis.com/v1beta/interactions"));
 assert.ok(action.includes("'x-goog-api-key':key")&&action.includes("supabase.rpc('ec_claim_ai_study_request')"));
 assert.ok(action.includes('await supabase.auth.getUser()')&&action.includes('AbortSignal.timeout(20000)'));
 assert.ok(action.includes('value.length>10')&&action.includes('body.length>2000'));
 assert.ok(!action.includes('NEXT_PUBLIC_GEMINI_API_KEY')&&!action.includes('Authorization'));
 assert.ok(!action.includes("from('ec_ai_study_usage').insert")&&!action.includes('prompt_text'));
 assert.ok(tutor.includes('Prompts are sent to Google Gemini')&&tutor.includes('EduCore does not save this chat history'));
 assert.ok(sql.includes('enable row level security')&&sql.includes('revoke all on public.ec_ai_study_usage'));
 assert.ok(sql.includes('requests<4')&&sql.includes('requests<60')&&sql.includes('auth.uid()'));
 assert.ok(sql.includes('pg_advisory_xact_lock')&&sql.includes('if coalesce(v_daily,0)>=60 or coalesce(v_minutely,0)>=4 then return false; end if;'));
});

test('AI tutor rejects malformed history before provider use',()=>{
 const action=read('src/app/ai/actions.ts');
 assert.ok(action.includes('function validHistory(value:unknown)'));
 assert.ok(action.indexOf('if(!validHistory(input))')<action.indexOf("fetch('https://generativelanguage.googleapis.com"));
});

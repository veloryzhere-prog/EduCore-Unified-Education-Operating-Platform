import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=p=>readFileSync(p,'utf8');
test('checkout has explicit sandbox and live gates and capture requires provider verification',()=>{
 assert.match(source('src/lib/payments/checkout.ts'),/testConfig\(\)/);
 const hook=source('src/app/api/payments/webhook/route.ts');
 assert.ok(hook.indexOf('verifyWebhook(raw')<hook.indexOf("rpc('ec_settle_order'"));
 assert.match(hook,/capturedMatch\(payment,order\)/);
 const order=source('supabase/launch-commerce-orders.sql');
 assert.match(order,/if p_mode='live' then/);assert.match(order,/grant execute on function public.ec_settle_order[^;]+to service_role/);
});
test('academic review uses snapshot and explicit administrator MFA; promotions audited',()=>{
 const sql=source('supabase/launch-academic-operations.sql');
 assert.match(sql,/snap is distinct from r.snapshot/);assert.match(sql,/aal2/);
 assert.match(sql,/'promote','enrollment'/);assert.match(sql,/pg_advisory_xact_lock/);
});
test('reminders are opt-in, service-only, idempotent and disabled without configuration',()=>{
 const sql=source('supabase/launch-reminders.sql');
 assert.match(sql,/unique\(user_id,session_id\)/);assert.match(sql,/u.email_confirmed_at is not null/);assert.match(sql,/p.email_class_reminders/);
 const worker=source('src/app/api/jobs/reminders/route.ts');assert.match(worker,/EDUCORE_EMAIL_REMINDERS!=='enabled'/);assert.match(worker,/Idempotency-Key/);
});

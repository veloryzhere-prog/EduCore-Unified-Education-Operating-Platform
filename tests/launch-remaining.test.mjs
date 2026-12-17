import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validPushEndpoint,validPushKeys} from '../src/lib/notifications/push-policy.mjs';
const src=p=>readFileSync(p,'utf8');
test('push endpoints restrict outbound destinations and validate keys',()=>{
 assert.equal(validPushEndpoint('https://fcm.googleapis.com/fcm/send/fixture'),true);
 for(const endpoint of ['http://fcm.googleapis.com/test','https://fcm.googleapis.com.evil.example/test','https://127.0.0.1/test','https://fcm.googleapis.com:1234/test','https://user:pass@fcm.googleapis.com/test','https://fcm.googleapis.com/test#fragment'])assert.equal(validPushEndpoint(endpoint),false);
 assert.equal(validPushKeys({p256dh:'A'.repeat(87),auth:'B'.repeat(22)}),true);
 assert.equal(validPushKeys({p256dh:'A'.repeat(88),auth:'B'.repeat(22)}),false);
});
test('refund workflow claims before sending and reconciles instead of retrying',()=>{
 const checkout=src('src/lib/payments/checkout.ts');
 assert.ok(checkout.indexOf("update({state:'processing'})")<checkout.indexOf("+'/refund',{method:'POST'"));
 assert.match(checkout,/refund.receipt!==r.id/);
 assert.match(checkout,/o.mode!==c.mode/);
 assert.match(src('supabase/launch-refund-workflow.sql'),/payer_id<>auth.uid\(\)/);
 assert.match(src('src/app/api/payments/webhook/route.ts'),/refund.processed/);
});
test('faculty scheduling guards cross-batch overlaps and uses assigned instructors',()=>{
 const sql=src('supabase/launch-faculty-scheduling.sql');
 assert.match(sql,/s.faculty_id=new.faculty_id/);
 assert.match(sql,/s.starts_at<new.ends_at and s.ends_at>new.starts_at/);
 assert.match(sql,/pg_advisory_xact_lock/);
 assert.match(sql,/Assign an instructor before publication/);
});
test('guardian schedule only contains verified metadata and excludes meeting URLs',()=>{
 const sql=src('supabase/launch-cross-os.sql');
 assert.match(sql,/verified_guardian\(o,e.user_id\)/);
 assert.doesNotMatch(sql,/meeting_url/);
});
test('push dispatch requires service role and opt-in subscription, no details in lockscreen messages',()=>{
 assert.match(src('supabase/launch-browser-push.sql'),/grant execute on function public.ec_claim_push_reminders\(\) to service_role/);
 assert.match(src('src/app/api/jobs/push/route.ts'),/redirect:'error'/);
 assert.doesNotMatch(src('public/educore-push.js'),/data.title|data.body/);
});
test('live gateway is opt-in and separate from test keys',async()=>{
 const {liveConfig,testConfig}=await import('../src/lib/payments/razorpay-test.mjs');
 const env={EDUCORE_PAYMENT_MODE:'live',RAZORPAY_LIVE_KEY_ID:'rzp_live_fixture',RAZORPAY_LIVE_KEY_SECRET:'dummy',RAZORPAY_LIVE_WEBHOOK_SECRET:'dummy'};
 assert.equal(liveConfig(env),null);
 assert.equal(liveConfig({...env,EDUCORE_LIVE_PAYMENTS_APPROVED:'yes'}).key,'rzp_live_fixture');
 assert.equal(liveConfig({...env,RAZORPAY_LIVE_KEY_ID:'rzp_test_fixture',EDUCORE_LIVE_PAYMENTS_APPROVED:'yes'}),null);
 assert.equal(testConfig(env),null);
});
test('operations monitor checks MFA and scopes every queue to institution',()=>{
 const sql=src('supabase/launch-operations-monitor.sql');
 assert.match(sql,/auth.jwt\(\)->>'aal' is distinct from 'aal2'/);
 assert.match(sql,/has_role\(o,array\['owner','admin'\]/);
 assert.match(sql,/c.org_id=o/);
 assert.match(src('src/app/admin/operations/page.tsx'),/instituteAccess\('admin'/);
});

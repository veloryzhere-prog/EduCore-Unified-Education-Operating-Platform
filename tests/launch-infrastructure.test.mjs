import test from 'node:test';import assert from 'node:assert/strict';import {createHmac} from 'node:crypto';import {readFileSync} from 'node:fs';
import {testConfig,verifyWebhook,capturedMatch} from '../src/lib/payments/razorpay-test.mjs';
test('payment adapter rejects missing and live credentials',()=>{
 assert.equal(testConfig({}),null);
 assert.equal(testConfig({EDUCORE_PAYMENT_MODE:'test',RAZORPAY_TEST_KEY_ID:'rzp_live_xyz',RAZORPAY_TEST_KEY_SECRET:'secret',RAZORPAY_TEST_WEBHOOK_SECRET:'hook'}),null);
 assert.equal(testConfig({EDUCORE_PAYMENT_MODE:'test',RAZORPAY_TEST_KEY_ID:'rzp_test_xyz',RAZORPAY_TEST_KEY_SECRET:'secret',RAZORPAY_TEST_WEBHOOK_SECRET:'hook'}).key,'rzp_test_xyz');
});
test('raw webhook signatures reject tampering and malformed signatures',()=>{
 const raw=Buffer.from('{"event":"payment.captured"}'),s='test-only',sig=createHmac('sha256',s).update(raw).digest('hex');
 assert.equal(verifyWebhook(raw,sig,s),true);assert.equal(verifyWebhook(Buffer.from('different'),sig,s),false);assert.equal(verifyWebhook(raw,'bad',s),false);
});
test('capture must match exact order, currency, amount and captured state',()=>{
 const order={id:'order_test',currency:'INR',amount:100},payment={id:'pay_test',entity:'payment',status:'captured',captured:true,order_id:'order_test',currency:'INR',amount:100};
 assert.equal(capturedMatch(payment,order),true);for(const p of [{amount:99},{currency:'USD'},{order_id:'order_other'},{captured:false},{status:'authorized'}])assert.equal(capturedMatch({...payment,...p},order),false);
});
test('private academic records require access and no real online payment controls',()=>{
 const p=readFileSync('src/app/account/records/page.tsx','utf8');assert.match(p,/await access\(\)/);assert.match(p,/Online payment is not enabled/);
 const sql=readFileSync('supabase/launch-infrastructure.sql','utf8');for(const tab of ['ec_fee_invoices','ec_announcements','ec_tickets'])assert.ok(sql.includes('alter table public.'+tab+' enable row level security'));
});

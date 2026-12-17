// Sandbox adapter only. No use of live keys, no real enrollment/receipt mutation.
import {createHmac,timingSafeEqual} from 'node:crypto';
export function testConfig(env=process.env){
 const key=env.RAZORPAY_TEST_KEY_ID,secret=env.RAZORPAY_TEST_KEY_SECRET,webhook=env.RAZORPAY_TEST_WEBHOOK_SECRET;
 return env.EDUCORE_PAYMENT_MODE==='test'&&typeof key==='string'&&/^rzp_test_[A-Za-z0-9]+$/.test(key)&&secret&&webhook?{key,secret,webhook}:null;
}
export function verifyWebhook(raw,signature,secret){
 if(!secret||typeof signature!=='string'||!/^[a-f0-9]{64}$/i.test(signature))return false;
 const expected=createHmac('sha256',secret).update(raw).digest();
 return timingSafeEqual(expected,Buffer.from(signature,'hex'));
}
export function capturedMatch(payment,order){
 return payment?.entity==='payment'&&payment?.status==='captured'&&payment?.captured===true&&payment?.order_id===order?.id&&payment?.currency==='INR'&&order?.currency==='INR'&&Number.isSafeInteger(order?.amount)&&order.amount>0&&payment.amount===order.amount&&/^pay_[A-Za-z0-9]+$/.test(payment.id||'');
}
/** @param {any} config @param {string} path @param {{method?:string,body?:any}} [options] */
export async function providerRequest(config,path,{method='GET',body}={}){
 if(!config?.key?.startsWith('rzp_test_')||!config.secret||!(/^\/orders$|^\/payments\/pay_[A-Za-z0-9]+$|^\/orders\/order_[A-Za-z0-9]+$/.test(path)))throw Error('Sandbox provider unavailable');
 const res=await fetch('https://api.razorpay.com/v1'+path,{method,headers:{Authorization:'Basic '+Buffer.from(config.key+':'+config.secret).toString('base64'),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});
 if(!res.ok)throw Error('Sandbox provider request failed');return await res.json();
}

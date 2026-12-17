import {test,expect} from '@playwright/test';
test('records require real authentication and cannot be indexed',async({page,request})=>{
 const response=await request.get('/account/records',{maxRedirects:0});
 expect(response.headers()['cache-control']).toContain('no-store');
 expect(response.headers()['x-robots-tag']).toContain('noindex');
 await page.goto('/account/records?org=foreign');await expect(page).toHaveURL(/\/auth(?:\?|$)/);
});
test('health endpoint returns only liveness without account data',async({request})=>{
 const response=await request.get('/api/health');expect(response.ok()).toBeTruthy();expect(response.headers()['cache-control']).toContain('no-store');
 expect(await response.json()).toEqual({status:'ok',service:'educore',scope:'application-liveness'});
});
test('new operations and payments routes remain private',async({page,request})=>{
 for(const path of ['/account/payments','/account/operations']){
  const r=await request.get(path,{maxRedirects:0});expect(r.headers()['cache-control']).toContain('no-store');expect(r.headers()['x-robots-tag']).toContain('noindex');
  await page.goto(path);await expect(page).toHaveURL(/\/auth(?:\?|$)/);
 }
});
test('unconfigured jobs and webhooks fail closed',async({request})=>{
 expect((await request.post('/api/payments/webhook',{data:{event:'payment.captured'}})).status()).toBe(503);
 expect((await request.post('/api/jobs/reminders')).status()).toBe(503);
});

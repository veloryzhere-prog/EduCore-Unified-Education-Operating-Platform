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
test('sandbox receipt and notification endpoints stay protected',async({page,request})=>{
 await page.goto('/account/payments/receipt/00000000-0000-4000-8000-000000000001');await expect(page).toHaveURL(/\/auth(?:\?|$)/);
 expect((await request.post('/api/push/subscription',{data:{op:'register'}})).status()).toBe(503);
 expect((await request.post('/api/jobs/push')).status()).toBe(503);
});
test('operations monitor is private and cannot be indexed',async({page,request})=>{
 const response=await request.get('/admin/operations',{maxRedirects:0});
 expect(response.headers()['x-robots-tag']).toContain('noindex');
 expect(response.headers()['cache-control']).toContain('no-store');
 await page.goto('/admin/operations');await expect(page).toHaveURL(/\/auth(?:\?|$)/);
});

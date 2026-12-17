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

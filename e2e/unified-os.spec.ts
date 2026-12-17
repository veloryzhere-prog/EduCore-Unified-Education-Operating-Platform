import {test,expect} from '@playwright/test';
test('unified private entry points require real authentication, even with preview cookie',async({page,context})=>{
 await page.goto('/auth');
 await context.addCookies([{name:'educore_ui_preview',value:'1',url:page.url()}]);
 for(const route of ['/teacher','/parent','/admin','/learning?org=foreign','/classes?org=foreign','/assessments?org=foreign','/discussions?org=foreign','/calendar?org=foreign','/whiteboard?org=foreign']){
  await page.goto(route);
  await expect(page).toHaveURL(/\/auth(?:\?|$)/);
  await expect(page.getByRole('heading',{level:1})).toContainText(/email address/i);
 }
});
test('explicit demo remains available and links to actual sign in',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/home?demo=1');
 await expect(page.getByRole('heading',{level:1,name:'Good to see you.'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.goto('/auth');await expect(page.getByRole('heading',{level:1})).toContainText(/email address/i);
});
test('internal student alias is excluded from index and privately cached',async({request})=>{
 const r=await request.get('/student',{maxRedirects:0});
 expect(r.headers()['cache-control']).toContain('no-store');
 expect(r.headers()['x-robots-tag']).toContain('noindex');
 const robots=await request.get('/robots.txt');expect(await robots.text()).toContain('Disallow: /student');
});

test('legacy student and workspace URLs resolve to established Home; logo and Study stay canonical',async({page})=>{
 for(const path of ['/student','/workspaces','/institution-workspaces','/student?org=foreign']){
  await page.goto(path);await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole('heading',{level:1,name:'Good to see you.'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Your workspaces'})).toHaveCount(0);
 }
 await page.getByRole('navigation',{name:'Learning studio'}).getByRole('link',{name:'Study',exact:true}).click();
 await expect(page).toHaveURL(/\/study$/);await expect(page.getByRole('heading',{name:'Learning tools'})).toBeVisible();
 await page.getByRole('link',{name:'EduCore home'}).click();
 await expect(page).toHaveURL(/\/home$/);
 await expect(page.getByRole('heading',{name:'Quick access'})).toBeVisible();
});

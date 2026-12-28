import {test,expect} from '@playwright/test';

test('Student dashboard renders its learning workflow and warm reference layout on desktop',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/qa/student-overview');
 const shell=page.locator('[data-student-reference="true"]');
 await expect(shell).toBeVisible();
 await expect(page.locator('.tb input[type="search"]')).toBeVisible();
 await expect(page.locator('.sb .nav a')).toHaveText([
  'Dashboard','Lessons','My Task','Certificate','Calendar','Conversation','Setting'
 ]);
 await expect(page.getByRole('heading',{name:'Dashboard',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:/Good (morning|afternoon|evening), Aarav/})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Your subjects'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Upcoming classes'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Study tasks'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Lessons learned'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Every milestone matters.'})).toBeVisible();
 for(const region of ['dashboard-heading','welcome','next-learning','lessons-progress','schedule-calendar','study-tasks','certificate-preview','lessons-chart','badges']){
  await expect(page.locator('[data-reference-region="'+region+'"]')).toBeVisible();
 }
 await expect(page.getByRole('heading',{name:'My courses'})).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Announcements'})).toHaveCount(0);
 const layout=await page.evaluate(()=>{
  const rect=(selector:string)=>{const r=document.querySelector(selector)?.getBoundingClientRect();return r?{x:r.x,y:r.y,width:r.width,height:r.height}:null};
  return {
   lessons:rect('[data-reference-region="lessons-progress"]'),
   calendar:rect('[data-reference-region="schedule-calendar"]'),
   chart:rect('[data-reference-region="lessons-chart"]')
  };
 });
 expect(layout.lessons&&layout.calendar&&layout.chart).toBeTruthy();
 expect(layout.calendar!.x).toBeGreaterThan(layout.lessons!.x+layout.lessons!.width-2);
 expect(layout.chart!.y).toBeGreaterThan(layout.lessons!.y+layout.lessons!.height-2);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('student-dashboard-desktop.png'),fullPage:true});
});

test('Student dashboard stacks its learning cards cleanly on mobile',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/student-overview');
 await expect(page.locator('[data-reference-region="welcome"]')).toBeVisible();
 await expect(page.locator('[data-reference-region="next-learning"]')).toBeVisible();
 await expect(page.locator('[data-reference-region="lessons-progress"]')).toBeVisible();
 await expect(page.locator('[data-reference-region="schedule-calendar"]')).toBeVisible();
 await expect(page.locator('[data-reference-region="study-tasks"]')).toBeVisible();
 await expect(page.locator('[data-reference-region="lessons-chart"]')).toBeVisible();
 await expect(page.locator('[data-reference-region="badges"]')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('student-dashboard-mobile.png'),fullPage:true});
});

import {test,expect} from '@playwright/test';

test('student Overview matches its saved visual hierarchy at desktop width',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/qa/student-overview');
 await expect(page.locator('[data-ec-overview="learner"]')).toBeVisible();
 await expect(page.getByRole('heading',{level:1})).toContainText('Aarav');
 await expect(page.getByRole('heading',{name:'Learning progress'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'My courses'})).toBeVisible();
 await expect(page.getByRole('heading',{name:/Upcoming classes/})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Lessons learned'})).toBeVisible();
 await expect(page.locator('#main').getByRole('link',{name:/Explore badges/})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('student-overview-desktop.png'),fullPage:true});
});

test('student Overview remains usable on a narrow phone viewport',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/student-overview');
 await expect(page.locator('[data-ec-overview="learner"]')).toBeVisible();
 await expect(page.getByRole('heading',{name:'Learning progress'})).toBeVisible();
 await expect(page.locator('#main').getByRole('link',{name:/Study planner/})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('student-overview-mobile.png'),fullPage:true});
});

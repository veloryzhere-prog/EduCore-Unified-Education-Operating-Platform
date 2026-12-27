import {test,expect} from '@playwright/test';
test('student sidebar retains vertical position across navigation and reload',async({page})=>{
 await page.setViewportSize({width:1280,height:560});await page.goto('/study');
 const rail=page.locator('[data-ec-persistent-rail]');await expect(rail).toBeVisible();
 await rail.evaluate(el=>{el.scrollTop=el.scrollHeight});await expect.poll(()=>rail.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
 await expect.poll(()=>rail.evaluate(el=>Math.abs(el.scrollTop-(el.scrollHeight-el.clientHeight)))).toBeLessThan(3);
 await rail.getByText('MORE',{exact:true}).click();
 const profile=rail.getByRole('link',{name:'Profile',exact:true});await profile.scrollIntoViewIfNeeded();
 const before=await rail.evaluate(el=>el.scrollTop);
 await profile.click();await expect(page).toHaveURL(/\/profile$/);
 await expect.poll(()=>rail.evaluate((el,previous)=>Math.abs(el.scrollTop-previous),before)).toBeLessThan(5);
 await page.reload();await expect.poll(()=>rail.evaluate((el,previous)=>Math.abs(el.scrollTop-previous),before)).toBeLessThan(5);
});
test('logo stays in the workspace and PY has a stable URL',async({page})=>{
 await page.goto('/study');await page.getByRole('link',{name:'EduCore home'}).click();await expect(page).toHaveURL(/\/home$/);
 const rail=page.locator('[data-ec-persistent-rail]');await rail.getByText('PRACTICE',{exact:true}).click();
 await rail.getByRole('link',{name:'Previous year papers'}).click();await expect(page).toHaveURL(/\/py$/);await expect(page.getByRole('heading',{name:'Previous Year Questions'})).toBeVisible();
});

test('mobile student navigation exposes five destinations and the More menu',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/home');
 const dock=page.locator('.studio-mobile-bottom');
 await expect(dock).toBeVisible();
 for(const label of ['Home','Learn','Practice','Ask','More'])await expect(dock.getByText(label,{exact:true})).toBeVisible();
 await dock.getByText('More',{exact:true}).click();
 await expect(dock.getByRole('link',{name:'Digital library'})).toBeVisible();
 await dock.getByRole('link',{name:'Digital library'}).click();
 await expect(page).toHaveURL(/\/library$/);
 await expect(dock).toBeVisible();
});

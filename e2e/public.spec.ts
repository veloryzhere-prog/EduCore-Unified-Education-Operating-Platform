import {test,expect} from '@playwright/test';

test('public discovery works without authentication; protected links preserve destination',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{level:1})).toBeVisible();
 await page.getByRole('button',{name:'All Courses'}).click();
 await page.getByRole('link',{name:'IIT JEE',exact:true}).first().click();
 await expect(page).toHaveURL(/\/batches\?category=jee/);
 await expect(page.getByRole('heading',{level:1})).toBeVisible();
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.goto('/courses');
 await expect(page.getByRole('heading',{name:'Explore courses'})).toBeVisible();
 await page.goto('/');
 await expect(page.getByRole('link',{name:'Study Store'})).toHaveAttribute('href','/store');
 await page.getByRole('link',{name:'Study Resources'}).first().click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await page.getByRole('button',{name:'Close sign in'}).click();
 await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('mobile public navigation fits the viewport',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 const menu=page.getByRole('button',{name:'Open menu'});
 await expect(menu).toBeVisible();
 await menu.click();
 await page.getByRole('button',{name:'All Courses'}).last().click();
 await expect(page.getByRole('link',{name:'IIT JEE',exact:true}).first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});

test('protected routes retain their own intended destination',async({page})=>{
 for(const route of ['/learning','/practice','/dpp','/question-bank','/flashcards','/my-notes','/ask','/more','/workspaces','/admin']){
  await page.goto(route+'?ref=qa');
  await expect(page).toHaveURL(/\/auth\?/);
  const destination=new URL(page.url()).searchParams.get('next');
  expect(destination).toBe(route+'?ref=qa');
 }
});

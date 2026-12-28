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
 await expect(page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Study Store'})).toHaveAttribute('href','/store');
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

test('editorial homepage search and course goal filters preserve real routes',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Learn with direction. Go further.'})).toBeVisible();
 await page.getByRole('button',{name:'IIT JEE',exact:true}).click();
 await expect(page.getByRole('button',{name:'IIT JEE',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('link',{name:'Full catalogue'})).toHaveAttribute('href','/courses?goal=jee');
 await page.getByRole('searchbox',{name:'Find a course'}).fill('physics');
 await page.getByRole('button',{name:'Search courses',exact:true}).click();
 await expect(page).toHaveURL(/\/courses\?q=physics/);
 await expect(page.getByRole('searchbox',{name:'Search courses'})).toHaveValue('physics');
 await page.getByRole('link',{name:'Clear search',exact:false}).first().click();
 await expect(page).not.toHaveURL(/q=physics/);
});
test('resource showcase and sign-in dialog remain keyboard accessible',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Next announcement'}).click();
 await expect(page.getByRole('heading',{name:'Make practice count.'})).toBeVisible();
 const login=page.getByRole('link',{name:'Student login'});await login.focus();await login.press('Enter');
 await expect(page.getByRole('dialog')).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);
 await expect(login).toBeFocused();
});
test('editorial homepage does not overflow at narrow, tablet or desktop widths',async({page})=>{
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:900});await page.goto('/');
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 }
});

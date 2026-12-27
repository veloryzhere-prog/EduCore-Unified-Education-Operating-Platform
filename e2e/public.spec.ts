import {test,expect} from '@playwright/test';

test('cinematic 3D homepage and public resource navigation',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{level:1})).toContainText('Unlock the future');
 await expect(page.getByRole('heading',{name:'Popular courses'})).toBeVisible();
 await expect(page.getByRole('searchbox',{name:'Search courses'})).toBeVisible();
 const scene=page.getByRole('img',{name:/three-dimensional learning sculpture/});
 await expect(scene).toBeVisible();
 await scene.hover({position:{x:100,y:100}});
 const tilt=await scene.evaluate(el=>el.style.getPropertyValue('--scene-ry'));
 expect(tilt).not.toBe('');
 expect(tilt).not.toBe('0deg');
 await expect(page.getByRole('link',{name:'Explore courses'}).first()).toHaveAttribute('href','/batches');
 await page.goto('/notes');
 await expect(page.getByRole('heading',{level:1})).toHaveText('Notes');
 await page.getByRole('searchbox',{name:'Search chapters'}).fill('physics');
 await page.goto('/register');
 await expect(page.getByRole('heading',{level:1})).toContainText('Create your account');
 await page.getByRole('button',{name:'Show password'}).first().click();
 await expect(page.locator('input[name=password]')).toHaveAttribute('type','text');
});

test('mobile 3D homepage and category navigation fit the viewport',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await expect(page.getByRole('img',{name:/three-dimensional learning sculpture/})).toBeVisible();
 const menu=page.getByRole('button',{name:'Toggle navigation'});
 await expect(menu).toBeVisible();
 await menu.click();
 const navigation=page.locator('#ec-mobile-navigation');
 await expect(navigation).toBeVisible();
 await navigation.getByRole('button',{name:/Categories/}).click();
 await expect(navigation.getByRole('link',{name:'IIT JEE'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});

test('free lesson and practice',async({page})=>{
 await page.goto('/study/motion');
 await page.getByRole('button',{name:'B. 12 m/s',exact:true}).click();
 await page.getByRole('button',{name:'Check answer',exact:true}).click();
 await expect(page.getByRole('status')).toContainText('Correct');
});

test('protected learning redirects',async({page})=>{
 await page.goto('/learning');
 await expect(page).toHaveURL(/\\/auth(?:\\?|$)/);
});

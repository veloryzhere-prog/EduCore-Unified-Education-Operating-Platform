import {test,expect} from '@playwright/test';

test('Student dashboard follows the Filko reference layout with live EduCore content on desktop',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/qa/student-overview');
 const shell=page.locator('.ec-campusly[data-student-reference="true"]:not(.ec-student-route-skeleton)');
 await expect(page.locator('.ec-student-route-skeleton')).toBeHidden();
 await expect(shell).toBeVisible();
 await expect(shell).toHaveAttribute('data-home-dashboard','filko');
 await expect(shell).toHaveAttribute('data-student-shell','filko');
 await expect(page.locator('.sb .ec-filko-sidebar-promo')).toBeVisible();
 await expect(page.locator('.tb input[type="search"]')).toHaveAttribute('placeholder','Search courses, notes, lessons and resources');
 const desktopNavigation=page.locator('.sb .nav a');
 await expect(desktopNavigation).toHaveText([
  'Dashboard','My courses','Digital Library','Practice','Test Series','Schedule','Video Guides','Notifications','Achievements','Profile','Settings'
 ]);
 for(let i=0;i<11;i++){
  await expect(desktopNavigation.nth(i)).toBeVisible();
  await expect(desktopNavigation.nth(i).locator('.ec-student-nav-link-content')).toHaveCSS('opacity','1');
 }
 await expect(page.locator('[data-reference-region="welcome"]')).toBeVisible();
 await expect(page.getByRole('link',{name:/View Progress/})).toBeVisible();
 await expect(page.locator('.ec-filko-feature-card')).toHaveCount(3);
 await expect(page.locator('.ec-filko-feature-art svg')).toHaveCount(3);
 await page.locator('.ec-filko-feature-card').evaluateAll(cards=>cards.forEach(card=>card.getAnimations().forEach(animation=>animation.finish())));
 await expect(page.locator('.ec-filko-feature-card').nth(2)).toHaveCSS('opacity','1');
 await expect(page.locator('.ec-filko-feature-card').nth(2)).toHaveCSS('color','rgb(255, 255, 255)');
 await expect(page.getByRole('heading',{name:'Scheduled'})).toBeVisible();
 await expect(page.locator('.ec-cp-lesson-timeline')).toHaveCount(5);
 for(const region of ['dashboard-heading','welcome','lessons-progress','schedule-calendar']){
  await expect(page.locator('[data-reference-region="'+region+'"]')).toBeVisible();
 }
 const layout=await page.evaluate(()=>{
  const rect=(selector:string)=>{const r=document.querySelector(selector)?.getBoundingClientRect();return r?{x:r.x,y:r.y,width:r.width,height:r.height}:null};
  return {
   hero:rect('[data-reference-region="dashboard-heading"]'),
   module:rect('[data-reference-region="lessons-progress"]'),
   schedule:rect('[data-reference-region="schedule-calendar"]')
  };
 });
 expect(layout.hero&&layout.module&&layout.schedule).toBeTruthy();
 expect(layout.module!.y).toBeGreaterThan(layout.hero!.y+layout.hero!.height-2);
 expect(layout.schedule!.x).toBeGreaterThan(layout.module!.x+layout.module!.width-2);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('filko-student-dashboard-desktop.png'),fullPage:true});
});

test('Student dashboard stacks the Filko modules and schedule cleanly on mobile',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/student-overview');
 await expect(page.locator('[data-reference-region="welcome"]')).toBeVisible();
 await expect(page.locator('.ec-filko-feature-card')).toHaveCount(3);
 await expect(page.locator('.ec-filko-feature-art svg')).toHaveCount(3);
 await page.locator('.ec-filko-feature-card').evaluateAll(cards=>cards.forEach(card=>card.getAnimations().forEach(animation=>animation.finish())));
 const mobileMetrics=await page.evaluate(()=>{
  const search=document.querySelector('.tb .search')?.getBoundingClientRect();
  const card=document.querySelector('.ec-filko-feature-card')?.getBoundingClientRect();
  const content=document.querySelector('.main .ct') as HTMLElement|null;
  const dock=document.querySelector('.ec-cp-mobile-links')?.getBoundingClientRect();
  const contentRect=content?.getBoundingClientRect();
  return {
   searchWidth:search?.width||0,cardWidth:card?.width||0,
   contentBottom:contentRect?.bottom||0,dockTop:dock?.top||0,
   scrollHeight:content?.scrollHeight||0,clientHeight:content?.clientHeight||0
  };
 });
 expect(mobileMetrics.searchWidth).toBeGreaterThan(140);
 expect(mobileMetrics.cardWidth).toBeGreaterThanOrEqual(138);
 expect(mobileMetrics.contentBottom).toBeLessThanOrEqual(mobileMetrics.dockTop+1);
 expect(mobileMetrics.scrollHeight).toBeGreaterThan(mobileMetrics.clientHeight);
 await expect(page.locator('[data-reference-region="lessons-progress"]')).toBeVisible();
 await expect(page.locator('[data-reference-region="schedule-calendar"]')).toBeVisible();
 await expect(page.locator('.ec-cp-lesson-timeline').first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('filko-student-dashboard-mobile.png')});
});


test('My Courses uses its own enrolment workspace rather than a copied dashboard',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/qa/student-courses');
 const shell=page.locator('.ec-campusly[data-student-reference="true"]:not(.ec-student-route-skeleton)');
 await expect(shell).toBeVisible();
 await expect(page.getByRole('heading',{name:'My courses'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Continue learning'})).toBeVisible();
 const cards=page.locator('.ec-filko-course-card');
 await expect(cards).toHaveCount(2);
 await expect(cards.nth(0).getByRole('heading',{name:'JEE Target 2027'})).toBeVisible();
 await expect(cards.nth(0)).toContainText('Physics · Laws of Motion');
 await expect(cards.nth(0).locator('.ec-filko-course-primary')).toHaveAttribute('href',/org=qa-institute.*batch=qa-jee-2027/);
 await expect(cards.nth(1)).toContainText('Foundation Mathematics');
 const desktop=await page.locator('.ec-filko-course-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns);
 expect(desktop.split(' ').length).toBe(2);
 await page.screenshot({path:testInfo.outputPath('filko-student-courses-desktop.png'),fullPage:true});
});

test('My Courses cards fit mobile and the bottom dock does not cover the workspace',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/student-courses');
 const cards=page.locator('.ec-filko-course-card');
 await expect(cards).toHaveCount(2);
 await expect(cards.first()).toBeVisible();
 await expect(page.getByRole('heading',{name:'My courses'})).toBeVisible();
 const metrics=await page.evaluate(()=>{
  const content=document.querySelector('.main .ct') as HTMLElement|null;
  const dock=document.querySelector('.ec-cp-mobile-links')?.getBoundingClientRect();
  const contentRect=content?.getBoundingClientRect();
  const cards=[...document.querySelectorAll('.ec-filko-course-card')].map(el=>el.getBoundingClientRect());
  return {contentBottom:contentRect?.bottom||0,dockTop:dock?.top||0,scrollHeight:content?.scrollHeight||0,clientHeight:content?.clientHeight||0,cardWidth:cards[0]?.width||0,cardCount:cards.length};
 });
 expect(metrics.contentBottom).toBeLessThanOrEqual(metrics.dockTop+1);
 expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight);
 expect(metrics.cardCount).toBe(2);
 expect(metrics.cardWidth).toBeGreaterThan(300);
 await page.screenshot({path:testInfo.outputPath('filko-student-courses-mobile.png')});
});


test('Digital Library renders the photographed bookshelf and honest sample-content boundary',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/qa/student-library');
 const shell=page.locator('.ec-campusly[data-student-reference="true"]:not(.ec-student-route-skeleton)');
 await expect(shell).toBeVisible();
 await expect(page.getByRole('heading',{name:'Digital Library'})).toBeVisible();
 await expect(page.getByText('These are EduCore original study modules and sample lessons for preview.',{exact:false})).toBeVisible();
 await expect(page.getByRole('heading',{name:'What would you like to study?'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Explore your books'})).toBeVisible();
 const books=page.locator('.ec-pw-library-book');
 await expect(books).toHaveCount(5);
 const cover=books.first().locator('.ec-pw-library-book-cover');
 await expect(cover).toContainText('EDUCORE SAMPLE MODULE');
 const coverStyle=await cover.evaluate(el=>(el as HTMLElement).style.backgroundImage);
 expect(coverStyle).toContain('images.unsplash.com');
 await page.screenshot({path:testInfo.outputPath('filko-student-library-desktop.png'),fullPage:true});
 const search=page.getByRole('searchbox',{name:'Search library resources'});
 await search.fill('Physics');
 await page.getByRole('button',{name:'Search'}).click();
 await expect(page).toHaveURL(/q=Physics/);
 await expect(page.locator('.ec-pw-library-book')).toHaveCount(1);
 await expect(page.locator('.ec-pw-library-book-info')).toContainText('Physics');
 await expect(page.getByText('Sample collection')).toBeVisible();
});

test('Digital Library filters and book cards fit the mobile student workspace',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/student-library');
 await expect(page.getByRole('heading',{name:'Digital Library'})).toBeVisible();
 await expect(page.locator('.ec-pw-library-book')).toHaveCount(5);
 const metrics=await page.evaluate(()=>{
  const content=document.querySelector('.main .ct') as HTMLElement|null;
  const dock=document.querySelector('.ec-cp-mobile-links')?.getBoundingClientRect();
  const contentRect=content?.getBoundingClientRect();
  const firstBook=document.querySelector('.ec-pw-library-book')?.getBoundingClientRect();
  return {scrollWidth:document.documentElement.scrollWidth,viewport:window.innerWidth,contentBottom:contentRect?.bottom||0,dockTop:dock?.top||0,scrollHeight:content?.scrollHeight||0,clientHeight:content?.clientHeight||0,bookWidth:firstBook?.width||0};
 });
 expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.viewport+1);
 expect(metrics.contentBottom).toBeLessThanOrEqual(metrics.dockTop+1);
 expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight);
 expect(metrics.bookWidth).toBeGreaterThan(130);
 await page.screenshot({path:testInfo.outputPath('filko-student-library-mobile.png')});
});

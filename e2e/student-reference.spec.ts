import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Student dashboard preserves learning content inside the new D02 desktop navigation',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/qa/student-overview');
 const shell=page.locator('.ec-campusly[data-student-reference="true"]:not(.ec-student-route-skeleton)');
 await expect(page.locator('.ec-student-route-skeleton')).toBeHidden();
 await expect(shell).toBeVisible();
 await expect(shell).toHaveAttribute('data-home-dashboard','filko');
 await expect(shell).toHaveAttribute('data-student-shell','filko');
 await expect(page.locator('[data-student-shell-version="d02"]')).toBeVisible();
 await expect(page.getByRole('main')).toHaveCount(1);
 await expect(page.locator('.ec2-search input[type="search"]')).toHaveAttribute('placeholder','Search the study library');
 const desktopNavigation=page.getByRole('navigation',{name:'Student navigation'});
 await expect(desktopNavigation.locator('.ec2-nav-parent')).toHaveText(['Dashboard','Learn','Practice','Ask & Connect','More']);
 await expect(desktopNavigation.getByRole('link',{name:'Dashboard'})).toHaveAttribute('aria-current','page');
 await expect(desktopNavigation.locator('a')).toHaveCount(50);
 await expect(desktopNavigation.getByRole('button',{name:'Collapse Learn navigation'})).toHaveAttribute('aria-expanded','true');
 await expect(page.locator('#ec2-group-learn a')).toContainText(['My courses','Explore courses','Study space','Video Guides','Classes & schedule','Digital library','My notes','Academic curriculum']);
 await desktopNavigation.getByRole('button',{name:'Expand Practice navigation'}).click();
 await expect(page.locator('#ec2-group-practice a')).toContainText(['Question bank','Daily practice','Previous-year resources','Test series','Assignments','Test history','Flashcards','Mistake notebook','Saved questions','Formula sheets','NCERT resources','Revision','Mock tests']);
 await expect(desktopNavigation.getByRole('button',{name:'Collapse Practice navigation'})).toHaveAttribute('aria-expanded','true');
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
 await expect(page.locator('.ec-cp-mobile-links a')).toHaveText(['Home','Learn','Practice','Ask','More']);
 await expect(page.locator('[data-reference-region="welcome"]')).toBeVisible();
 await expect(page.locator('.ec-filko-feature-card')).toHaveCount(3);
 await expect(page.locator('.ec-filko-feature-art svg')).toHaveCount(3);
 await page.locator('.ec-filko-feature-card').evaluateAll(cards=>cards.forEach(card=>card.getAnimations().forEach(animation=>animation.finish())));
 const mobileMetrics=await page.evaluate(()=>{
  const search=document.querySelector('.ec2-search')?.getBoundingClientRect();
  const card=document.querySelector('.ec-filko-feature-card')?.getBoundingClientRect();
  const content=document.querySelector('.ec2-content') as HTMLElement|null;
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
  const content=document.querySelector('.ec2-content') as HTMLElement|null;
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
 await page.getByRole('button',{name:'Search',exact:true}).click();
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
  const content=document.querySelector('.ec2-content') as HTMLElement|null;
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


test('Practice Center presents distinct practice, revision and reference tools on desktop',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/qa/practice');
 await expect(page.locator('.ec-campusly[data-student-reference="true"]:not(.ec-student-route-skeleton)')).toBeVisible();
 await expect(page.getByRole('heading',{name:'Practice & revision'})).toBeVisible();
 await expect(page.locator('.ec-p2-practice-card')).toHaveCount(10);
 await expect(page.locator('.ec-p2-practice[data-p2-ready="true"]')).toBeVisible();
 await expect(page.getByText('PUBLISHED RESOURCES')).toBeVisible();
 await expect(page.getByText('SAVED ON THIS DEVICE',{exact:true})).toBeVisible();
 const filters=page.getByRole('group',{name:'Filter practice tools'});
 await filters.getByRole('button',{name:'Revision'}).click();
 await expect(page.locator('.ec-p2-practice-card')).toHaveCount(4);
 await expect(page.locator('.ec-p2-practice-card h3').first()).toContainText('Flashcards');
 await filters.getByRole('button',{name:'Reference'}).click();
 await expect(page.locator('.ec-p2-practice-card')).toHaveCount(2);
 await filters.getByRole('button',{name:'All'}).click();
 await page.getByRole('searchbox',{name:'Search practice tools'}).fill('mistake');
 await expect(page.locator('.ec-p2-practice-card')).toHaveCount(2);
 await expect(page.locator('.ec-p2-practice-card h3')).toContainText(['Mistake notebook','Revision']);
 await page.getByRole('searchbox',{name:'Search practice tools'}).fill('');
 await page.screenshot({path:testInfo.outputPath('p2-practice-center-desktop.png'),fullPage:true});
});

test('Practice Center cards and scroll area fit the mobile student shell',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/practice');
 await expect(page.getByRole('heading',{name:'Practice & revision'})).toBeVisible();
 await expect(page.locator('.ec-p2-practice-card')).toHaveCount(10);
 const metrics=await page.evaluate(()=>{
  const content=document.querySelector('.ec2-content') as HTMLElement|null;
  const dock=document.querySelector('.ec-cp-mobile-links')?.getBoundingClientRect();
  const contentRect=content?.getBoundingClientRect();
  return {
   width:document.documentElement.scrollWidth,
   viewport:window.innerWidth,
   contentBottom:contentRect?.bottom||0,
   dockTop:dock?.top||0,
   scrollHeight:content?.scrollHeight||0,
   clientHeight:content?.clientHeight||0,
   gridWidth:document.querySelector('.ec-p2-practice-grid')?.getBoundingClientRect().width||0
  };
 });
 expect(metrics.width).toBeLessThanOrEqual(metrics.viewport+1);
 expect(metrics.contentBottom).toBeLessThanOrEqual(metrics.dockTop+1);
 expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight);
 expect(metrics.gridWidth).toBeGreaterThan(300);
 await page.screenshot({path:testInfo.outputPath('p2-practice-center-mobile.png')});
});

test('Practice session scores sample answers, retries mistakes and updates device-local stats',async({page},testInfo)=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/qa/question-bank');
 await expect(page.getByRole('heading',{name:'Question Bank'})).toBeVisible();
 await expect(page.locator('.ec-p2-question-bank[data-p2-ready="true"]')).toBeVisible();
 const search=page.getByRole('searchbox',{name:'Search question or chapter'});
 await search.fill('A car travels 60 m in 5 s');
 await expect(page.locator('.ec-lesson-row')).toHaveCount(1);
 await page.getByRole('button',{name:'Practise'}).click();
 await expect(page.locator('.ec-p2-session')).toBeVisible();
 await page.getByRole('button',{name:'Save question'}).click();
 await page.getByRole('textbox',{name:'Numerical answer'}).fill('1');
 await page.getByRole('button',{name:'Check answer'}).click();
 await expect(page.getByText('Let’s review this one')).toBeVisible();
 await page.getByRole('button',{name:'Finish session'}).click();
 await expect(page.getByText('PRACTICE SESSION COMPLETE')).toBeVisible();
 await expect(page.locator('.ec-p2-session-result-grid')).toContainText('1');
 await page.getByRole('button',{name:'Retry 1 missed'}).click();
 await page.getByRole('textbox',{name:'Numerical answer'}).fill('12');
 await page.getByRole('button',{name:'Check answer'}).click();
 await expect(page.getByText('Correct answer')).toBeVisible();
 await page.getByRole('button',{name:'Finish session'}).click();
 await expect(page.getByText('PRACTICE SESSION COMPLETE')).toBeVisible();
 await expect(page.locator('.ec-p2-session-result-grid')).toContainText('100%');
 await page.screenshot({path:testInfo.outputPath('p2-practice-session-complete.png'),fullPage:true});
 await page.goto('/qa/practice');
 await expect(page.locator('.ec-p2-practice-stats article').nth(0)).toContainText('2');
 await expect(page.locator('.ec-p2-practice-stats article').nth(1)).toContainText('50%');
 await expect(page.locator('.ec-p2-practice-stats article').nth(2)).toContainText('0');
 await expect(page.locator('.ec-p2-practice-stats article').nth(3)).toContainText('1');
});

test('Test History shows only account attempts and does not fabricate scores',async({page},testInfo)=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/qa/student-overview');
 await expect(page.locator('.ec-campusly[data-student-reference="true"]:not(.ec-student-route-skeleton)')).toBeVisible();
 await page.goto('/qa/test-history');
 await expect(page.getByRole('heading',{name:'Test history'})).toBeVisible();
 await expect(page.getByText('Preview mode · no learner records or scores are loaded.')).toBeVisible();
 await expect(page.getByText('No exam attempts yet')).toBeVisible();
 await expect(page.getByText('Once you start a published test from your enrolled batch',{exact:false})).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('p2-test-history-empty.png'),fullPage:true});
});


test('Flashcards uses accessible active recall and saves learned state locally',async({page},testInfo)=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/qa/flashcards');
 await expect(page.getByRole('heading',{name:'Flashcards'})).toBeVisible();
 await expect(page.locator('.ec-p2-flashcard-workspace')).toBeVisible();
 await expect(page.locator('.ec-p2-revision-tools[data-p2-ready="true"]')).toBeVisible();
 const practiceNav=page.locator('.ec2-nav a[aria-current="page"]');
 await expect(practiceNav).toContainText('Flashcards');
 const card=page.locator('.ec-p2-flashcard');
 await expect(card).toHaveAttribute('aria-expanded','false');
 await page.getByRole('button',{name:'Reveal answer'}).click();
 await expect(card).toHaveAttribute('aria-expanded','true');
 await expect(card).toContainText('ANSWER');
 await page.getByRole('button',{name:'Mark as learned'}).click();
 await expect(page.getByRole('button',{name:'Learned ✓'})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Next card'}).click();
 await expect(page.locator('.ec-p2-flashcard-counter')).toContainText('02');
 await expect(page.getByText('This sample flashcard deck and learned state are stored locally',{exact:false})).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('p2-flashcards-desktop.png'),fullPage:true});
});

test('Flashcards remains usable inside the mobile scroll viewport',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/flashcards');
 await expect(page.getByRole('heading',{name:'Flashcards'})).toBeVisible();
 await expect(page.locator('.ec-p2-flashcard-workspace')).toBeVisible();
 const metrics=await page.evaluate(()=>{
  const content=document.querySelector('.ec2-content') as HTMLElement|null;
  const dock=document.querySelector('.ec-cp-mobile-links')?.getBoundingClientRect();
  const rect=content?.getBoundingClientRect();
  return {width:document.documentElement.scrollWidth,viewport:window.innerWidth,contentBottom:rect?.bottom||0,dockTop:dock?.top||0,scrollHeight:content?.scrollHeight||0,clientHeight:content?.clientHeight||0,cardWidth:document.querySelector('.ec-p2-flashcard')?.getBoundingClientRect().width||0};
 });
 expect(metrics.width).toBeLessThanOrEqual(metrics.viewport+1);
 expect(metrics.contentBottom).toBeLessThanOrEqual(metrics.dockTop+1);
 expect(metrics.cardWidth).toBeGreaterThan(300);
 await page.screenshot({path:testInfo.outputPath('p2-flashcards-mobile.png')});
});

test('Formula Sheets filters the original subject reference collection',async({page},testInfo)=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/qa/formula-sheets');
 await expect(page.getByRole('heading',{name:'Formula Sheets'})).toBeVisible();
 await expect(page.locator('.ec-p2-formula-sheet')).toHaveCount(5);
 await expect(page.locator('.ec-p2-revision-tools[data-p2-ready="true"]')).toBeVisible();
 await expect(page.getByText('Original EduCore formula summaries',{exact:false})).toBeVisible();
 await page.getByRole('group',{name:'Filter by subject'}).getByRole('button',{name:'Physics'}).click();
 await expect(page.locator('.ec-p2-formula-sheet')).toHaveCount(3);
 await expect(page.locator('.ec-p2-formula-sheet').first()).toContainText('PHYSICS / QUICK REFERENCE');
 await page.screenshot({path:testInfo.outputPath('p2-formula-sheets-desktop.png'),fullPage:true});
});


test('P3 Ask & Connect hub covers support, discussion and institution update destinations',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/qa/ask');
 const hub=page.locator('[data-student-hub="ask"]');
 await expect(hub).toBeVisible();
 await expect(page.getByRole('heading',{name:'Ask, share and stay connected.'})).toBeVisible();
 for(const href of ['/doubts','/community','/ai','/announcements','/notifications','/events','/mentorship','/help']){
  await expect(hub.locator('.ec-student-hub-card[href="'+href+'"]')).toBeVisible();
 }
 await expect(hub.locator('.ec-student-hub-card[href="/doubts"]')).toContainText('Course enrollment required');
 await expect(hub.locator('.ec-student-hub-card[href="/ai"]')).toContainText('EduCore lesson library');
 await expect(hub.locator('.ec-student-hub-updates')).toContainText('No published institution announcements');
 await expect(hub.locator('.ec-student-hub-boundary')).toContainText('not sample records');
 const askNav=page.getByRole('navigation',{name:'Student navigation'});
 await expect(askNav.getByRole('button',{name:'Collapse Ask navigation'})).toHaveAttribute('aria-expanded','true');
 await expect(askNav.locator('a[aria-current="page"]')).toContainText('Ask & Connect');
 await page.screenshot({path:testInfo.outputPath('p3-ask-connect-desktop.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/ask');
 await expect(page.locator('[data-student-hub="ask"]')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await expect(page.locator('.ec-cp-mobile-links a')).toHaveText(['Home','Learn','Practice','Ask','More']);
 await page.screenshot({path:testInfo.outputPath('p3-ask-connect-mobile.png'),fullPage:true});
});

test('P4 More hub connects progress, records and personal account destinations',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/qa/more');
 const hub=page.locator('[data-student-hub="more"]');
 await expect(hub).toBeVisible();
 await expect(page.getByRole('heading',{name:'Your learning, progress and account.'})).toBeVisible();
 await expect(hub.locator('.ec-student-hub-metrics article')).toHaveCount(3);
 await expect(hub.locator('.ec-student-hub-metrics')).toContainText('—');
 for(const href of ['/progress','/performance','/achievements','/certificates','/calendar','/library','/my-notes','/saved-questions','/downloads','/profile','/settings','/account/security','/orders','/courses','/test-history']){
  await expect(hub.locator('.ec-student-hub-card[href="'+href+'"]')).toBeVisible();
 }
 await expect(hub.locator('.ec-student-hub-card[href="/certificates"]')).toContainText('Not an accredited credential');
 await expect(hub.locator('.ec-student-hub-card[href="/my-notes"]')).toContainText('Private notebook');
 await expect(hub.locator('.ec-student-hub-boundary')).toContainText('not official grades, certificates, invoices');
 const moreNav=page.getByRole('navigation',{name:'Student navigation'});
 await expect(moreNav.getByRole('button',{name:'Collapse More navigation'})).toHaveAttribute('aria-expanded','true');
 await expect(moreNav.locator('a[aria-current="page"]')).toContainText('More');
 await page.screenshot({path:testInfo.outputPath('p4-more-desktop.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/more');
 await expect(page.locator('[data-student-hub="more"]')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await expect(page.locator('.ec-cp-mobile-links a')).toHaveText(['Home','Learn','Practice','Ask','More']);
 await page.screenshot({path:testInfo.outputPath('p4-more-mobile.png'),fullPage:true});
});


test('Community hub routes students to authorized course discussion boards',async({page},testInfo)=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/qa/community');
 const hub=page.locator('[data-student-hub="community"]');
 await expect(hub).toBeVisible();
 await expect(page.getByRole('heading',{name:'Learn together, course by course.'})).toBeVisible();
 await expect(hub.locator('.ec-student-community-card')).toHaveCount(2);
 await expect(hub.locator('.ec-student-community-card').first()).toContainText('JEE Target 2027');
 await expect(hub.locator('.ec-student-community-card').first().locator('a').first()).toHaveAttribute('href',/discussions\?org=.*&batch=/);
 await expect(hub).toContainText('Institution-scoped');
 await page.screenshot({path:testInfo.outputPath('p3-community-desktop.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/community');
 await expect(page.locator('.ec-student-community-card')).toHaveCount(2);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('p3-community-mobile.png'),fullPage:true});
});


test('My Doubts connects learners to their own questions in active course boards',async({page},testInfo)=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/qa/doubts');
 const hub=page.locator('[data-student-hub="doubts"]');
 await expect(hub).toBeVisible();
 await expect(page.getByRole('heading',{name:'Questions, followed through.'})).toBeVisible();
 await expect(hub.locator('.ec-student-community-card')).toHaveCount(1);
 await expect(hub.locator('.ec-student-community-card').first()).toContainText('JEE Target 2027');
 await expect(hub.locator('.ec-student-community-card').first().locator('a').first()).toHaveAttribute('href',/discussions\?org=.*&batch=.*&mine=1/);
 await page.screenshot({path:testInfo.outputPath('p3-my-doubts-desktop.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/doubts');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('p3-my-doubts-mobile.png'),fullPage:true});
});


test('My Doubts offers direct create and personal question links in each course',async({page},testInfo)=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/qa/doubts');
 const card=page.locator('.ec-student-doubts-hub .ec-student-community-card').first();
 await expect(card.locator('a')).toHaveCount(2);
 await expect(card.locator('a').nth(0)).toHaveAttribute('href',/mine=1$/);
 await expect(card.locator('a').nth(1)).toHaveAttribute('href',/mine=1&compose=1#new-thread$/);
 await page.screenshot({path:testInfo.outputPath('p3-my-doubts-actions.png'),fullPage:true});
});


test('P3 and P4 student workspaces pass serious WCAG accessibility checks on desktop and mobile',async({page})=>{
 const routes=[
  ['/qa/ask','Ask, share and stay connected.'],
  ['/qa/community','Learn together, course by course.'],
  ['/qa/doubts','Questions, followed through.'],
  ['/qa/more','Your learning, progress and account.']
 ] as const;
 for(const viewport of [{width:1440,height:1000},{width:390,height:844}]){
  await page.setViewportSize(viewport);
  for(const [route,heading] of routes){
   await page.goto(route);
   await expect(page.getByRole('heading',{name:heading})).toBeVisible();
   const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
   const serious=result.violations.filter(item=>item.impact==='critical'||item.impact==='serious');
   expect(serious,route+' at '+viewport.width+'px: '+JSON.stringify(serious.map(item=>({id:item.id,description:item.description,nodes:item.nodes.map(node=>node.target)})))).toEqual([]);
  }
 }
});


test('My Notes supports local autosave, search, edit and delete with private sync status',async({page},testInfo)=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/qa/notebook');
 const notebook=page.locator('[data-notebook-ready="true"]');
 await expect(notebook).toBeVisible();
 await expect(notebook).toHaveAttribute('data-notebook-cloud','local');
 await expect(notebook).toContainText('Saved on this device');
 await page.getByRole('button',{name:'New note'}).click();
 await page.getByRole('textbox',{name:'Note title'}).fill('Newton laws revision');
 await page.getByRole('combobox',{name:'Subject'}).selectOption('Physics');
 await page.getByRole('textbox',{name:'Note content'}).fill('First law: inertia. Second law: F = ma.');
 await expect(notebook).toContainText('Saved on this device');
 await page.reload();
 const restored=page.locator('[data-notebook-ready="true"]');
 await expect(restored).toContainText('Newton laws revision');
 await expect(restored).toContainText('Physics');
 await page.getByRole('searchbox',{name:'Search notes'}).fill('Newton');
 await expect(restored.locator('.ec-notebook-item')).toHaveCount(1);
 await page.screenshot({path:testInfo.outputPath('p4-my-notes-desktop.png'),fullPage:true});
 await page.getByRole('button',{name:'Delete note'}).click();
 await expect(restored).toContainText('Your notebook is empty.');
 await page.setViewportSize({width:390,height:844});
 await expect(restored).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('p4-my-notes-mobile.png'),fullPage:true});
});


test('AI tutor preview remains server-gated and exposes an accessible question composer',async({page},testInfo)=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/qa/ai-tutor');
 const tutor=page.locator('[data-ai-tutor="true"]');
 await expect(tutor).toBeVisible();
 await expect(page.getByRole('heading',{name:'Work through a question.'})).toBeVisible();
 await expect(tutor).toContainText('What would you like to understand?');
 await expect(page.getByRole('textbox',{name:'Your study question'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Send study question'})).toBeDisabled();
 await expect(tutor).toContainText('Prompts are sent to Google Gemini');
 await page.screenshot({path:testInfo.outputPath('p4-ai-tutor-preview.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/ai-tutor');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});

test('Learn destination works with and without active institution enrolment',async({page},testInfo)=>{
 await page.goto('/qa/learn');
 const hub=page.locator('[data-student-hub="learn"]');
 await expect(hub).toBeVisible();
 await expect(hub.getByRole('heading',{name:'Make time to learn.'})).toBeVisible();
 await expect(hub.getByRole('link',{name:'Continue course'})).toHaveAttribute('href',/org=qa-institute.*batch=qa-batch/);
 await expect(hub.getByRole('link',{name:/Study planner/i})).toHaveAttribute('href','/study');
 await expect(hub.getByRole('heading',{name:'Independent study tools'})).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('part03-learn-desktop.png'),fullPage:true});
 await page.goto('/qa/learn?state=empty');
 await expect(hub.getByRole('heading',{name:'No active courses yet'})).toBeVisible();
 await expect(hub.getByRole('link',{name:'Continue course'})).toHaveCount(0);
 await expect(hub.getByRole('link',{name:/Study planner/i})).toBeVisible();
 await page.goto('/qa/learn?state=unavailable');
 await expect(hub.getByRole('heading',{name:'Enrolment records unavailable'})).toBeVisible();
 await expect(hub).toContainText('No enrolment change has been made.');
});
test('mobile learner drawer supports keyboard opening, Escape, and active Learn dock',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/learn?state=empty');
 const drawer=page.locator('#ec2-menu-button');
 await expect(drawer).toBeVisible();
 await expect(page.locator('.ec-cp-mobile-links').getByRole('link',{name:'Learn'})).toHaveAttribute('aria-current','page');
 await drawer.focus();await drawer.press('Enter');
 await expect(drawer).toHaveAttribute('aria-expanded','true');
 await expect(page.getByRole('dialog',{name:'Main navigation'})).toBeVisible();
 await expect(page.locator('#ec-student-sidebar-panel a').first()).toBeFocused();
 await page.keyboard.press('Escape');
 await expect(drawer).toHaveAttribute('aria-expanded','false');
 await expect(drawer).toBeFocused();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('part03-learn-mobile.png')});
});
test('independent study lessons and institution course are distinct dashboard regions',async({page})=>{
 await page.goto('/qa/student-overview');
 await expect(page.getByRole('heading',{name:'Independent study lessons'})).toBeVisible();
 const focus=page.getByRole('region',{name:'Learning focus'});
 await expect(focus.getByRole('heading',{name:'Institution learning'})).toBeVisible();
 await expect(focus.getByRole('link',{name:'Continue course'})).toHaveAttribute('href',/org=qa-institute.*batch=qa-jee-2027/);
 await expect(focus.getByRole('heading',{name:'Priority tasks'})).toBeVisible();
 await expect(page.getByRole('main')).toHaveCount(1);
});

test('Part 04 assessment history retains query and separates elapsed attempts from active',async({page})=>{
 await page.goto('/qa/test-history?state=filled');
 await expect(page.getByRole('heading',{name:'Test history'})).toBeVisible();
 await expect(page.locator('.ec-p2-history-stats article').nth(2)).toContainText('1');
 await expect(page.locator('.ec-p2-history-stats article').nth(3)).toContainText('-10%');
 await page.getByRole('searchbox',{name:'Search test history'}).fill('Physics');
 await page.getByRole('button',{name:'Search',exact:true}).click();
 await expect(page.locator('.ec-p2-history-row')).toHaveCount(2);
 await page.getByRole('link',{name:/Time elapsed/}).click();
 await expect(page.locator('.ec-p2-history-row')).toHaveCount(1);
 await expect(page.getByRole('searchbox',{name:'Search test history'})).toHaveValue('physics');
 await expect(page.locator('.ec-p2-history-row')).toContainText('Time elapsed');
});
test('Part 04 progress shows empty and unavailable data independently',async({page},testInfo)=>{
 await page.goto('/qa/student-progress');
 await expect(page.getByRole('heading',{name:'My Progress'})).toBeVisible();
 await expect(page.locator('.ec-progress-total')).toContainText('3');
 await expect(page.getByRole('main')).toHaveCount(1);
 await page.setViewportSize({width:390,height:844});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('part04-progress-mobile.png'),fullPage:true});
 await page.goto('/qa/student-progress?state=unavailable');
 await expect(page.getByText('Self-study progress unavailable.',{exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Planner records unavailable'})).toBeVisible();
 await expect(page.getByText('Course records unavailable.',{exact:true})).toBeVisible();
 await page.goto('/qa/student-progress?state=empty');
 await expect(page.getByText('No active course spaces.',{exact:true})).toBeVisible();
 await expect(page.locator('.ec-progress-total')).toContainText('0');
});
test('Part 04 practice exposes genuine sample assessments and custom sets',async({page})=>{
 await page.goto('/qa/practice');
 await expect(page.getByRole('heading',{name:'Timed sample assessments'})).toBeVisible();
 await expect(page.getByRole('link',{name:'Open Custom practice'})).toHaveAttribute('href','/question-bank?mode=custom');
 expect(await page.getByRole('link',{name:'View sample test'}).count()).toBeGreaterThan(0);
});

test('Part 05 help centre supports category search, empty state and reset',async({page},testInfo)=>{
 await page.goto('/qa/help');
 await expect(page.getByRole('heading',{name:'Help centre',exact:true})).toBeVisible();
 await page.getByRole('group',{name:'Filter help articles'}).getByRole('button',{name:'Account',exact:true}).click();
 await expect(page.getByRole('button',{name:'Account',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('searchbox',{name:'Search help articles'}).fill('password');
 await expect(page.getByText('How do I recover my password or sign out?',{exact:true})).toBeVisible();
 await page.getByText('How do I recover my password or sign out?',{exact:true}).click();
 await expect(page.getByText('Use the recovery link for a verified email account',{exact:false})).toBeVisible();
 await page.getByRole('searchbox',{name:'Search help articles'}).fill('no-matching-article');
 await expect(page.getByText('No answers match your search.')).toBeVisible();
 await page.getByRole('button',{name:'Clear filters'}).click();
 await expect(page.getByRole('searchbox',{name:'Search help articles'})).toHaveValue('');
 await page.setViewportSize({width:390,height:844});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('part05-help-mobile.png'),fullPage:true});
});
test('Part 05 security preview exposes truthful verification states and no real session action',async({page})=>{
 await page.goto('/qa/account-security');
 await expect(page.getByRole('heading',{name:'Account security',exact:true})).toBeVisible();
 await expect(page.getByText('Verified email address.',{exact:true})).toBeVisible();
 await expect(page.getByText('No verified factor',{exact:true})).toBeVisible();
 await expect(page.getByText('Session actions are disabled in preview.')).toBeVisible();
 await expect(page.getByRole('button',{name:'Sign out everywhere'})).toHaveCount(0);
});
test('Part 05 unavailable More summary never displays estimated zeros',async({page})=>{
 await page.goto('/qa/more?state=unavailable');
 const metrics=page.getByRole('region',{name:'Account learning summary'});
 await expect(metrics.locator('article strong')).toHaveText(['—','—','—']);
 await expect(metrics).toContainText('Unavailable values are not estimated.');
});


test('D004 class batches present a real zero-cost enrollment entry and eight resource sections',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/qa/free-resources?class=11');
 await expect(page.getByRole('heading',{name:'Free Resource.'})).toBeVisible();
 await expect(page.getByRole('navigation',{name:'Class selection'}).locator('a')).toHaveCount(12);
 await expect(page.getByRole('button',{name:'Enroll for free'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Enroll for free'})).toBeDisabled();
 await page.goto('/qa/free-resources?class=11&state=enrolled');
 await expect(page.getByText('Enrolled · Class 11')).toBeVisible();
 await expect(page.locator('.ec4-tile')).toHaveCount(8);
 await page.locator('.ec4-tile').filter({hasText:'NCERT Solutions'}).click();
 await expect(page.getByRole('heading',{name:'NCERT Solutions',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'No resources published yet'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Search',exact:true})).toBeVisible();
 await page.goto('/qa/free-resources?class=11&state=unavailable');
 await expect(page.getByRole('heading',{name:'Resources temporarily unavailable'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Enroll for free'})).toHaveCount(0);
});
test('D004 resource tiles and filters are accessible and fit narrow screens',async({page})=>{
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:844});
  await page.goto('/qa/free-resources?class=11&state=enrolled');
  await expect(page.locator('.ec4-tile')).toHaveCount(8);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
  const violations=(await new AxeBuilder({page}).include('.ec4-page').analyze()).violations.filter(v=>v.impact==='serious'||v.impact==='critical');
  expect(violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 }
});

test('D005 class practice differentiates enrolled, locked and unavailable states',async({page})=>{
 await page.goto('/qa/practice-d005?state=locked');
 await expect(page.getByRole('heading',{name:'Unlock your free practice'})).toBeVisible();
 await page.goto('/qa/practice-d005?state=error');
 await expect(page.getByRole('heading',{name:'Practice is temporarily unavailable'})).toBeVisible();
 await page.goto('/qa/practice-d005?state=filled');
 await expect(page.getByRole('heading',{name:'1. What is 7 + 5?'})).toBeVisible();
 await page.getByRole('radio').nth(2).check();
 await expect(page.getByRole('radio').nth(2)).toBeChecked();
 await expect(page.getByRole('button',{name:'Check answer'})).toBeDisabled();
});
test('D005 practice hub and flashcards fit mobile',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/practice-d005?mode=hub');
 await expect(page.getByRole('heading',{name:'Make practice your superpower.'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
 await page.goto('/qa/practice-d005?mode=flashcards&state=filled');
 await page.getByText('Reveal answer',{exact:true}).click();
 await expect(page.locator('.ec5-reveal p')).toBeVisible();
 await expect(page.getByRole('button',{name:'Mark as learned'})).toBeDisabled();
});


test('D006 upcoming sessions are real-record only with explicit expired and empty states',async({page})=>{
 await page.goto('/qa/connect-d006?view=events');
 await expect(page.getByRole('heading',{name:'No upcoming sessions'})).toBeVisible();
 await page.goto('/qa/connect-d006?view=events&state=filled');
 await expect(page.getByRole('heading',{name:'QA revision session'})).toBeVisible();
 await expect(page.getByRole('link',{name:'Class schedule'}).last()).toHaveAttribute('href',/\/classes\?org=.*&batch=/);
 await page.goto('/qa/connect-d006?view=events&state=expired');
 await expect(page.getByRole('heading',{name:'No upcoming sessions'})).toBeVisible();
});
test('D006 mentorship does not present fake bookings and available support is scoped',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/connect-d006?view=mentorship&state=filled');
 await expect(page.getByRole('heading',{name:'Mentorship',exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:'Open institution support'})).toHaveAttribute('href',/\/account\/records\?org=.*#support/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
 await page.goto('/qa/connect-d006?view=announcements&state=error');
 await expect(page.getByRole('heading',{name:'Announcements temporarily unavailable'})).toBeVisible();
});


test('D007 real account view differentiates measured accuracy, empty and unavailable activity',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/qa/account-d007');
 await expect(page.getByRole('heading',{name:'My Progress'})).toBeVisible();
 await expect(page.getByRole('progressbar',{name:'Practice accuracy'})).toHaveAttribute('aria-valuenow','75');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.goto('/qa/account-d007?state=empty');
 await expect(page.getByText('No answered questions yet.')).toBeVisible();
 await expect(page.getByRole('progressbar',{name:'Practice accuracy'})).toHaveCount(0);
 await page.goto('/qa/account-d007?state=unavailable');
 await expect(page.getByText('Practice records unavailable.')).toBeVisible();
 await page.goto('/qa/account-d007?mode=achievements');
 await expect(page.getByRole('heading',{name:'Achievements',exact:true})).toBeVisible();
 await expect(page.getByText('Completed',{exact:true}).first()).toBeVisible();
 await page.goto('/qa/account-d007?mode=certificates');
 await expect(page.getByRole('heading',{name:'Certificate issuance is not configured'})).toBeVisible();
});


test('D008 class-first dashboard and mandatory preference screen work on desktop and mobile',async({page})=>{
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/qa/release-d008');
  await expect(page.getByRole('heading',{name:'Free Resource',exact:true})).toBeVisible();
  await expect(page.getByRole('link',{name:'Class 11'})).toHaveAttribute('href','/profile');
  await expect(page.getByRole('link',{name:'Explore free resources'})).toHaveAttribute('href','/my-batches/free-resources?class=11');
  await expect(page.locator('[data-dashboard-layout="compact"]')).toBeVisible();
  await expect(page.getByRole('navigation',{name:'Quick study tools'}).getByRole('link')).toHaveCount(4);
  await expect(page.locator('#ec2-group-learn')).toBeHidden();
  if(width===390){await expect(page.locator('.ec2-compact-search')).toBeVisible();await expect(page.locator('.ec2-search')).toBeHidden();}
  const bounds=await page.locator('.ec-home-feature').boundingBox();expect(bounds?.height||0).toBeLessThan(260);
  const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(axe.violations.filter(v=>v.impact==='critical'||v.impact==='serious').map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
  await page.goto('/qa/release-d008?state=enrolled');
  await expect(page.getByRole('link',{name:'Open free batch'})).toBeVisible();
  await page.goto('/qa/release-d008?state=unavailable');
  await expect(page.getByText('Study tasks unavailable.',{exact:true})).toBeVisible();
  await expect(page.getByText('Class schedule unavailable.',{exact:true})).toBeVisible();
  await expect(page.getByText('Course records unavailable.',{exact:true})).toBeVisible();
  await page.goto('/qa/release-d008?mode=onboarding');
  await expect(page.getByRole('heading',{name:'Make learning yours.'})).toBeVisible();
  await expect(page.getByRole('radio')).toHaveCount(12);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 }
 await page.goto('/qa/release-d008?mode=scope');
 await expect(page.getByRole('heading',{name:'No institution workspace selected'})).toBeVisible();
});

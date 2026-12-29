import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('shadcn Radix primitives are available through the EduCore UI kit',()=>{
 const components=['button','card','badge','avatar','progress','tabs','separator','tooltip','skeleton','alert','empty','table','input','label','dialog','popover','dropdown-menu','select','accordion','breadcrumb','switch'];
 for(const component of components){
  const source=read('src/components/ui/'+component+'.tsx');
  assert.ok(source.length>100,'component adapter missing: '+component);
  assert.ok(source.includes('data-slot=')||source.includes('buttonVariants'),'component adapter has no stable slot contract: '+component);
 }
 const css=read('src/app/ui-kit.css');
 for(const slot of ['.cn-button','.cn-card','.cn-badge','.cn-avatar','.cn-progress','.cn-tabs','.cn-dialog-content','.cn-popover-content','.cn-dropdown-content','.cn-select-content','.cn-accordion-item','.cn-switch','.cn-table']){
  assert.ok(css.includes(slot),'missing shared style '+slot);
 }
 assert.ok(css.includes('prefers-reduced-motion'));
});

test('the shared UI kit is enabled globally without replacing the EduCore application shell',()=>{
 const layout=read('src/app/layout.tsx');
 const shell=read('src/components/study/studio.tsx');
 const sidebar=read('src/features/student/shell/student-shell.tsx');
 assert.ok(layout.includes("import './ui-kit.css';"));
 assert.ok(layout.includes('className="ec-ui-kit"'));
 assert.ok(shell.includes('<StudentShell active={active}'));
 assert.ok(sidebar.includes('studentShellGroups.map')&&sidebar.includes('visibleStudentRoutes(section.id)')&&read('src/features/student/shell/route-manifest.mjs').includes('studentShellRoutes.filter'));
 assert.ok(!shell.includes('function IconNav'));
});

test('learner dashboard, achievements, progress and courses use reusable UI components',()=>{
 const home=read('src/components/study/student-home.tsx');
 const badges=read('src/components/study/student-badges.tsx');
 const progressPage=read('src/app/progress/page.tsx');
 const progress=read('src/components/study/student-progress.tsx');
 assert.ok(progressPage.includes('<AccountPage'));const account=read('src/features/student/account/views.tsx');assert.ok(account.includes('AccountHeading')&&account.includes('Metrics')&&account.includes('AccountEmpty'));
 const courses=read('src/components/study/account-learning.tsx');
 const loading=read('src/components/study/route-loading.tsx');
 assert.ok(home.includes("from '@/components/ui/select'")&&home.includes("from '@/components/ui/tooltip'")&&home.includes('<Progress'));
 assert.ok(badges.includes('<Tabs')&&badges.includes('<Badge')&&badges.includes('<Progress')&&badges.includes('<Card'));
 assert.ok(progress.includes('<Card')&&progress.includes('<Progress')&&progress.includes('<Empty'));
 assert.ok(courses.includes('<Badge')&&courses.includes('<Empty')&&courses.includes('<Alert'));
 assert.ok(loading.includes('StudentContentSkeleton')&&read('src/features/student/shell/student-skeleton.tsx').includes("from '@/features/student/design-system/primitives'")&&read('src/features/student/shell/student-skeleton.tsx').includes('<StudentSkeleton'));
});

test('tests, notifications, profile and institutional operations use the matching components',()=>{
 const tests=read('src/app/tests/page.tsx');
 const notifications=read('src/app/notifications/page.tsx');
 const profile=read('src/app/profile/page.tsx');
 const admin=read('src/app/admin/page.tsx');
 const academic=read('src/components/academic/workspace-frame.tsx');
 assert.ok(tests.includes('<Badge')&&tests.includes('<Empty')&&tests.includes('<Card'));
 assert.ok(notifications.includes('<Switch')&&notifications.includes('<Popover')&&notifications.includes('<Alert')&&notifications.includes('<Card'));
 assert.ok(profile.includes('ec-pn-avatar')&&profile.includes('alt="Profile picture"')&&profile.includes('action={updateStudentProfile}')&&profile.includes('name="class"'));
 const security=read('src/components/study/student-security.tsx');
 assert.ok(profile.includes('href="/account/security"')&&security.includes('<Dialog')&&security.includes('<DialogTrigger')&&security.includes('<Button'));
 assert.ok(admin.includes('<Table')&&admin.includes('<TableRow')&&admin.includes('<Input')&&admin.includes('<Badge'));
 assert.ok(academic.includes('<Accordion')&&academic.includes('<AccordionTrigger'));
});

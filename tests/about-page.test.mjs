import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('About EduCore uses a product-led layout and verified platform capabilities',()=>{
 const page=read('src/app/about/page.tsx');
 const experience=read('src/components/public/about-experience.tsx');
 const css=read('src/app/about/about.module.css');
 assert.ok(page.includes('AboutExperience'));
 assert.ok(experience.includes('THE EDUCORE STORY'));
 assert.ok(experience.includes('@rahuldev.educore'));
 assert.ok(experience.includes('LearningWorkspacePreview'));
 assert.ok(experience.includes('IntersectionObserver'));
 assert.ok(experience.includes('Classes and lessons'));
 assert.ok(experience.includes('Practice and assessments'));
 assert.ok(experience.includes('Notes and revision'));
 assert.ok(experience.includes('Doubt support'));
 assert.ok(css.includes('.previewFrame'));
 assert.ok(css.includes('@media(max-width:760px)'));
 assert.ok(css.includes('prefers-reduced-motion'));
 assert.ok(!experience.includes('images.unsplash.com'));
 assert.ok(!experience.includes('href="/home"')&&!experience.includes('href="/login"'));
 assert.ok(!experience.includes('href="/courses"')&&!experience.includes('href="/contact"'));
});

test('About does not invent social proof or expose additional public routes',()=>{
 const experience=read('src/components/public/about-experience.tsx');
 const nav=read('src/components/pw-reference/navigation.tsx');
 const institution=read('src/lib/institution-content.ts');
 const trust=read('src/lib/trust-content.ts');
 assert.ok(!experience.includes('registered students'));
 assert.ok(!experience.includes('success rate'));
 assert.ok(!experience.includes('testimonials'));
 assert.ok(!nav.includes("['About Us','/about']"));
 assert.ok(!institution.includes("['About','/about']"));
 assert.ok(!trust.includes("{href:'/about',title:'About'}"));
});
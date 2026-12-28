export const trustPages={
 privacy:{title:'Privacy notice',intro:'How the development preview handles information and where to request clarification.',sections:[
 ['Information used','Registered accounts use authentication information from Supabase. Institution workspaces may contain account profiles, membership, enrollment, class activity, assessments and verified guardian links. The demonstration student workspace also stores sample progress, preferences and simulated orders in your browser.'],
 ['Access and sharing','Institution access depends on role and membership checks. A guardian report requires a verified link. External meeting providers and authentication providers have their own notices. Staff should not share student details outside approved institutional processes.'],
 ['Your choices','You can sign out and change supported profile preferences. Browser-local demo data can be removed by clearing site storage; this does not delete a registered account or institution records. For account access, correction or deletion requests, contact the institution through the help centre.'],
 ['Before production use','The operator must confirm the data controller, purposes, lawful basis, retention schedule, provider list, contact channel and child-data procedures before this draft becomes a final privacy policy. Do not submit sensitive personal information in the preview.']]},
 terms:{title:'Terms of use',intro:'Conditions for responsibly exploring the EduCore development preview.',sections:[
 ['Preview status','The platform includes original sample content and simulated tools. A demo purchase, test result or booking does not establish a paid enrollment, verified result or live service commitment.'],
 ['Account responsibility','Use your own account, do not share passwords or bypass permission checks, and follow institution rules on course material and academic conduct.'],
 ['Academic material','Use learning materials in accordance with their licences and institution instructions. Do not upload material you lack permission to share.'],
 ['Production terms','The operating institution must approve the final service terms, eligibility, billing, cancellation and dispute process before offering a commercial service.']]},
 'refund-policy':{title:'Refund policy',intro:'Understand the difference between preview orders and actual fees.',sections:[
 ['Demo orders','Simulated checkout does not transfer funds. A browser-local demo order has no payment to refund.'],
 ['Institution fees','For any separately paid institutional fee, retain your official receipt and contact the institution. EduCore does not currently display a verified payment or refund ledger in the demo store.'],
 ['Production policy','Refund eligibility, timelines, charges and payment-provider procedures must be specified and approved before real payments are enabled. This page does not promise a refund period or override applicable rights.']]},
 'cancellation-policy':{title:'Cancellation policy',intro:'How to manage sample actions and request help with real services.',sections:[
 ['Demo activities','Demo mentorship and event registration can be cancelled in their respective student tools. These actions update the local preview only.'],
 ['Demo purchases','A simulated cart can be edited before confirmation. A sample order is not a real contract or recurring membership.'],
 ['Actual services','For a separately arranged institutional admission, class or paid service, contact the official institution to request cancellation. Final cancellation provisions must be approved before commerce is launched.']]},
 'cookie-policy':{title:'Cookies and local storage',intro:'Storage used by the learning preview and registered sessions.',sections:[
 ['Session cookies','Authentication uses session cookies to maintain a registered account. An optional preview cookie selects the demonstration presentation; it does not grant institutional privileges.'],
 ['Browser storage','Sample enrollments, study progress, practice, cart, wishlist, orders and preferences can persist on the current browser using local storage. Navigation position may use session storage.'],
 ['Manage storage','Use browser controls to clear cookies or storage. Clearing session cookies signs you out; clearing local storage can remove your sample progress and orders. The preview does not provide cross-device sync for these records.'],
 ['Production review','The operator must verify the full inventory of cookies, external providers and consent requirements before deploying additional analytics or advertising.']]},
 accessibility:{title:'Accessibility',intro:'Our design approach and how to report barriers.',sections:[
 ['Navigation','Use the Skip to content link, keyboard navigation, visible focus indicators and labelled form controls. Workspace layouts adapt to smaller screens.'],
 ['Motion','System reduced-motion settings are respected by the new workspace styles. The student preferences screen offers a reduced-motion option for the preview.'],
 ['Known limitations','Some earlier academic tools and third-party meeting services may behave differently on assistive technology. A full accessibility conformance audit has not yet been completed.'],
 ['Report a barrier','Use the help centre and describe the page, action and device or assistive technology. Avoid sharing passwords or confidential student records.']]},
 'academic-integrity':{title:'Academic integrity',intro:'Use educational resources in a way that supports honest learning.',sections:[
 ['Independent work','Follow the assessment instructions and institution rules. Do not impersonate another learner, share restricted answer keys, or bypass attempt limits.'],
 ['AI assistance','Use explanations and practice to develop understanding. Disclose AI assistance when your instructor requires it, and check important answers against course material.'],
 ['Reporting concerns','Raise concerns with authorized school staff. Do not publish another learner’s assessment results or personal information.']]},
 'community-guidelines':{title:'Community guidelines',intro:'Keep learning discussions constructive and safe.',sections:[
 ['Respectful participation','Discuss the academic topic, avoid harassment, threats and discriminatory language, and do not pressure other learners to share personal contact details.'],
 ['Protect privacy','Do not post passwords, addresses, private school records or another person’s identifying information. Share only material you have permission to share.'],
 ['Report harmful content','Contact the institution’s support channel if you encounter unsafe conduct. The preview community is browser-local and does not provide a staffed real-time moderation service.']]},
 'child-safety':{title:'Child safety',intro:'Safeguarding principles for learners and their guardians.',sections:[
 ['Safe learning','Keep communication focused on education. Do not request private contact information, intimate images or secret meetings from learners. Use approved institutional channels.'],
 ['Guardian access','Academic reports are restricted to institution-verified guardian links. An institution administrator must confirm the relationship and permission before creating a link; revocation removes report access.'],
 ['Raise a concern','If a learner is in immediate danger, seek local emergency help and contact a trusted adult. Report other safeguarding concerns to the institution through its approved contact channel.'],
 ['Launch requirements','Before a real student community or live service launches, the institution must establish accountable safeguarding staff, moderation and escalation procedures, and child-data handling policies.']]},
 grievance:{title:'Grievance and support',intro:'Find the right way to raise a concern about your account or academic experience.',sections:[
 ['What to include','Describe the issue, page and date, and an order or institutional reference if applicable. Never include your password, payment credentials or unrelated student records.'],
 ['Request help','Use the help centre for navigation and account concerns, or the institution contact page for academic records, guardian link disputes and fee questions.'],
 ['Escalation','The institution must designate an official grievance contact and publish its verified response process before commercial launch. No guaranteed turnaround or dedicated grievance officer is claimed for the preview.']]}
} as const;
export type TrustSlug=keyof typeof trustPages;
export const trustLinks=Object.entries(trustPages).map(([slug,page])=>({href:'/'+slug,title:page.title}));
import {requiresAuthentication} from '@/lib/route-policy.mjs';
export const publicRoutes=[{href:'/',title:'Home'},{href:'/programmes',title:'Programmes'},{href:'/batches',title:'Batches'},{href:'/courses',title:'Courses'},{href:'/centres',title:'Study centres'},{href:'/faculty',title:'Faculty'},{href:'/admission',title:'Admissions'},{href:'/scholarships',title:'Scholarships'},{href:'/notes',title:'Notes'},{href:'/pyqs',title:'Previous year questions'},{href:'/video-lectures',title:'Video lectures'},{href:'/mock-tests',title:'Practice tests'},{href:'/help',title:'Help centre'},{href:'/contact',title:'Contact'},...trustLinks,{href:'/sitemap',title:'Sitemap'}].filter(route=>!requiresAuthentication(route.href));

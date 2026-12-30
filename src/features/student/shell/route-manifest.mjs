/** D02 student shell routing. Page access remains owned by the existing server guards. */
export const studentShellRoutes = Object.freeze([
  {
    "id": "home",
    "path": "/home",
    "label": "Dashboard",
    "group": "home",
    "template": "dashboard"
  },
  {
    "id": "learning",
    "path": "/learn",
    "label": "Learning overview",
    "group": "learn",
    "template": "dashboard"
  },
  {
    "id": "courses",
    "path": "/my-batches",
    "label": "My courses",
    "group": "learn",
    "template": "catalogue"
  },
  {
    "id": "catalogue",
    "path": "/courses",
    "label": "Explore courses",
    "group": "learn",
    "template": "catalogue"
  },
  {
    "id": "study",
    "path": "/study",
    "label": "Study space",
    "group": "learn",
    "template": "reader"
  },
  {
    "id": "videos",
    "path": "/video-lectures",
    "label": "Video Guides",
    "group": "learn",
    "template": "catalogue"
  },
  {
    "id": "classes",
    "path": "/classes",
    "label": "Classes & schedule",
    "group": "learn",
    "template": "calendar"
  },
  {
    "id": "library",
    "path": "/library",
    "label": "Digital library",
    "group": "learn",
    "template": "catalogue"
  },
  {
    "id": "notes",
    "path": "/my-notes",
    "label": "My notes",
    "group": "learn",
    "template": "list"
  },
  {
    "id": "curriculum",
    "path": "/learning",
    "label": "Academic curriculum",
    "group": "learn",
    "template": "reader"
  },
  {
    "id": "practice",
    "path": "/practice",
    "label": "Practice center",
    "group": "practice",
    "template": "dashboard"
  },
  {
    "id": "questionBank",
    "path": "/question-bank",
    "label": "Question bank",
    "group": "practice",
    "template": "assessment"
  },
  {
    "id": "dpp",
    "path": "/dpp",
    "label": "Daily practice",
    "group": "practice",
    "template": "assessment"
  },
  {
    "id": "previousYear",
    "path": "/pyqs",
    "label": "Previous-year resources",
    "group": "practice",
    "template": "catalogue"
  },
  {
    "id": "tests",
    "path": "/tests",
    "label": "Test series",
    "group": "practice",
    "template": "assessment"
  },
  {
    "id": "assignments",
    "path": "/assessments",
    "label": "Assignments",
    "group": "practice",
    "template": "assessment"
  },
  {
    "id": "testHistory",
    "path": "/test-history",
    "label": "Test history",
    "group": "practice",
    "template": "report"
  },
  {
    "id": "flashcards",
    "path": "/flashcards",
    "label": "Flashcards",
    "group": "practice",
    "template": "reader"
  },
  {
    "id": "mistakes",
    "path": "/mistakes",
    "label": "Mistake notebook",
    "group": "practice",
    "template": "list"
  },
  {
    "id": "savedQuestions",
    "path": "/saved-questions",
    "label": "Saved questions",
    "group": "practice",
    "template": "list"
  },
  {
    "id": "formulas",
    "path": "/formula-sheets",
    "label": "Formula sheets",
    "group": "practice",
    "template": "reader"
  },
  {
    "id": "ncert",
    "path": "/ncert",
    "label": "NCERT resources",
    "group": "practice",
    "template": "reader"
  },
  {
    "id": "revision",
    "path": "/revision",
    "label": "Revision",
    "group": "practice",
    "template": "dashboard"
  },
  {
    "id": "mockTests",
    "path": "/mock-tests",
    "label": "Mock tests",
    "group": "practice",
    "template": "assessment"
  },
  {
    "id": "ask",
    "path": "/ask",
    "label": "Ask & connect",
    "group": "ask",
    "template": "dashboard"
  },
  {
    "id": "doubts",
    "path": "/doubts",
    "label": "My doubts",
    "group": "ask",
    "template": "thread"
  },
  {
    "id": "community",
    "path": "/community",
    "label": "Community",
    "group": "ask",
    "template": "thread"
  },
  {
    "id": "assistant",
    "path": "/ai",
    "label": "Study assistant",
    "group": "ask",
    "template": "thread"
  },
  {
    "id": "announcements",
    "path": "/announcements",
    "label": "Announcements",
    "group": "ask",
    "template": "list"
  },
  {
    "id": "events",
    "path": "/events",
    "label": "Events",
    "group": "ask",
    "template": "calendar"
  },
  {
    "id": "mentorship",
    "path": "/mentorship",
    "label": "Mentorship",
    "group": "ask",
    "template": "list"
  },
  {
    "id": "help",
    "path": "/help",
    "label": "Help centre",
    "group": "ask",
    "template": "list"
  },
  {
    "id": "records",
    "path": "/account/records",
    "label": "Academic records & support",
    "group": "ask",
    "template": "list"
  },
  {
    "id": "more",
    "path": "/more",
    "label": "More",
    "group": "more",
    "template": "directory"
  },
  {
    "id": "progress",
    "path": "/progress",
    "label": "Learning progress",
    "group": "more",
    "template": "report"
  },
  {
    "id": "performance",
    "path": "/performance",
    "label": "Performance",
    "group": "more",
    "template": "report"
  },
  {
    "id": "achievements",
    "path": "/achievements",
    "label": "Achievements",
    "group": "more",
    "template": "catalogue"
  },
  {
    "id": "certificates",
    "path": "/certificates",
    "label": "Certificates",
    "group": "more",
    "template": "list"
  },
  {
    "id": "calendar",
    "path": "/calendar",
    "label": "Academic calendar",
    "group": "more",
    "template": "calendar"
  },
  {
    "id": "notifications",
    "path": "/notifications",
    "label": "Notifications",
    "group": "more",
    "template": "list"
  },
  {
    "id": "profile",
    "path": "/profile",
    "label": "Profile",
    "group": "more",
    "template": "form"
  },
  {
    "id": "preferences",
    "path": "/settings",
    "label": "Preferences",
    "group": "more",
    "template": "form"
  },
  {
    "id": "security",
    "path": "/account/security",
    "label": "Account security",
    "group": "more",
    "template": "form"
  },
  {
    "id": "downloads",
    "path": "/downloads",
    "label": "Downloads",
    "group": "more",
    "template": "list"
  },
  {
    "id": "books",
    "path": "/books",
    "label": "Books",
    "group": "more",
    "template": "catalogue"
  },
  {
    "id": "store",
    "path": "/store",
    "label": "Store",
    "group": "more",
    "template": "catalogue"
  },
  {
    "id": "orders",
    "path": "/orders",
    "label": "Orders",
    "group": "more",
    "template": "list"
  },
  {
    "id": "bookmarks",
    "path": "/bookmarks",
    "label": "Favorites",
    "group": "more",
    "template": "catalogue"
  },
  {
    "id": "analysis",
    "path": "/analysis",
    "label": "Detailed analysis",
    "group": "more",
    "template": "report"
  },
  {
    "id": "reports",
    "path": "/reports",
    "label": "Reports",
    "group": "more",
    "template": "report"
  }
].map(route=>Object.freeze(route)));
export const studentShellGroups=Object.freeze([
 {id:'home',label:'Home',path:'/home'},
 {id:'learn',label:'Learn',path:'/learn'},
 {id:'practice',label:'Practice',path:'/practice'},
 {id:'ask',label:'Ask',path:'/ask'},
 {id:'more',label:'More',path:'/more'}
].map(route=>Object.freeze(route)));
const aliases=Object.freeze([
 {path:'/favorites',id:'bookmarks'},
 {path:'/qa/student-overview',id:'home'},{path:'/student',id:'home'},
 {path:'/batch',id:'courses'},{path:'/batches',id:'catalogue'},{path:'/lectures',id:'videos'},{path:'/lecture',id:'study'},{path:'/notes',id:'library'},
 {path:'/resources',id:'library'},{path:'/whiteboard',id:'study'},{path:'/live',id:'classes'},{path:'/py',id:'previousYear'},{path:'/test-pass',id:'tests'},
 {path:'/discussions',id:'community'},{path:'/admissions',id:'catalogue'},{path:'/account/payments',id:'orders'},{path:'/cart',id:'store'},{path:'/checkout',id:'store'},{path:'/wishlist',id:'store'},{path:'/subscriptions',id:'orders'},{path:'/security',id:'security'}
]);
/** @param {string} path */
export function cleanStudentPath(path){return '/'+path.split(/[?#]/,1)[0].replace(/^\/+|\/+$/g,'');}
/** @param {string} path @param {string} root */
const within=(path,root)=>path===root||path.startsWith(root+'/');
/** @param {string} pathname */
export function resolveStudentShellRoute(pathname){
 const path=cleanStudentPath(pathname);
 const candidates=[...studentShellRoutes.map(r=>({path:r.path,id:r.id})),...aliases];
 const match=candidates.filter(r=>within(path,r.path)).sort((a,b)=>b.path.length-a.path.length)[0];
 if(!match)return null;
 const route=studentShellRoutes.find(r=>r.id===match.id);
 if(!route)return null;
 const focus=/^\/tests\/[^/]+\/attempt(?:\/|$)/.test(path);
 const template=focus?'exam':(/^\/study\/[^/]+(?:\/|$)/.test(path)?'reader':(/^\/profile\/edit(?:\/|$)/.test(path)?'form':route.template));
 return {...route,template,focus,matchedPath:match.path};
}
/** Root loading may be visible to guests: never emit a student frame for public routes. @param {string} pathname */
export function studentLoadingRoute(pathname){
 const path=cleanStudentPath(pathname);
 if(within(path,'/courses')||within(path,'/batches'))return null;
 return resolveStudentShellRoute(path);
}

// The registry keeps legacy URLs valid; the visible menu is deliberately smaller.
const shortcutsByGroup=Object.freeze({
 home:[],learn:['courses','catalogue','classes','library','notes','videos','study','curriculum'],
 practice:['questionBank','dpp','previousYear','tests','assignments','testHistory','flashcards','mistakes','savedQuestions','formulas','ncert','revision','mockTests'],
 ask:['doubts','community','assistant','announcements','events','mentorship','help','records'],
 more:['profile','preferences','security','calendar','notifications','downloads','bookmarks','books','orders','store']
});
/**
 * @param {string} group
 * @returns {Array<(typeof studentShellRoutes)[number]>}
 */
export function visibleStudentRoutes(group){
 const ids=Object.entries(shortcutsByGroup).find(([key])=>key===group)?.[1]??[];
 return ids.flatMap(id=>studentShellRoutes.filter(route=>route.id===id));
}


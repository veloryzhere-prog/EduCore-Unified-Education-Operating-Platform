// Central route classification for middleware, landing navigation and crawler metadata.
// This is a UX/authentication boundary, not authorization. RLS, role checks and
// server-side action guards remain authoritative.
export const protectedRoots=Object.freeze([
 '/home','/student','/study','/batch','/batches','/courses','/lectures','/lecture','/notes','/my-notes','/pyqs','/py',
 '/video-lectures','/mock-tests','/tests','/test-history','/books','/question-bank','/formula-sheets','/flashcards',
 '/ncert','/revision','/saved-questions','/mistakes','/practice','/doubts','/community','/ai','/ask','/more','/progress',
 '/library','/my-batches','/live','/bookmarks','/favorites','/downloads','/profile','/events','/admissions',
 '/mentorship','/announcements','/notifications','/achievements','/settings','/store','/cart',
 '/wishlist','/orders','/order/success','/subscriptions','/test-pass','/performance','/analysis','/reports','/dpp','/resources',
 '/certificates','/account','/teacher','/parent','/admin','/finance','/institution-workspaces','/workspaces',
 '/learn','/learning','/classes','/assessments','/discussions','/whiteboard','/calendar','/commerce','/security','/checkout','/search'
]);
const catalogRoots=['/courses','/batches'];
/** @param {string} pathname */
export function canonicalPath(pathname){
 return pathname.replace(/\/+$/,'')||'/';
}
/** @param {string} pathname */
export function isPublicCatalogue(pathname){
 const path=canonicalPath(pathname);
 return catalogRoots.includes(path)
  || /^\/courses\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(path)
  || /^\/batches\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path);
}
/** @param {string} pathname */
export function requiresAuthentication(pathname){
 const path=canonicalPath(pathname);
 if(isPublicCatalogue(path))return false;
 return protectedRoots.some(root=>path===root||path.startsWith(root+'/'));
}
/** Only true compatibility aliases; never replace distinct implemented pages.
 * @param {string} pathname */
export function legacyDestination(pathname){
 const path=canonicalPath(pathname);
 if(path==='/live/preview'||path.startsWith('/live/preview/'))return '/live';
 if(path==='/batch'||path.startsWith('/batch/'))return '/my-batches';
 if(path==='/lectures'||path==='/lecture'||path.startsWith('/lecture/'))return '/video-lectures';
 if(path==='/py')return '/pyqs';
 return null;
}
export const crawlerDisallow=Object.freeze([...protectedRoots.filter(root=>!catalogRoots.includes(root)), '/auth','/login','/api','/qa']);


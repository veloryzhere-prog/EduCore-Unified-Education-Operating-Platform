import {Activity,AlarmClock,Archive,ArrowUpRight,Award,BookMarked,BookOpen,BookOpenCheck,CalendarDays,ChartNoAxesCombined,ClipboardCheck,ClipboardList,FileBadge,FileText,GraduationCap,Headphones,LibraryBig,LockKeyhole,Megaphone,MessageCircle,MessagesSquare,NotebookPen,Settings,ShoppingBag,Sparkles,Target,Users,Video} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';

const items={
 home:{id:'home',href:'/home',label:'Dashboard',icon:BookOpen},
 learning:{id:'learning',href:'/learning',label:'Learning overview',icon:GraduationCap},
 courses:{id:'courses',href:'/my-batches',label:'My courses',icon:BookOpenCheck},
 catalogue:{id:'catalogue',href:'/courses',label:'Explore courses',icon:LibraryBig},
 study:{id:'study',href:'/study',label:'Study space',icon:NotebookPen},
 classes:{id:'classes',href:'/classes',label:'Classes & schedule',icon:CalendarDays},
 library:{id:'library',href:'/library',label:'Digital library',icon:BookOpen},
 notes:{id:'notes',href:'/my-notes',label:'My notes',icon:FileText},
 practice:{id:'practice',href:'/practice',label:'Practice center',icon:Target},
 questionBank:{id:'questionBank',href:'/question-bank',label:'Question bank',icon:ClipboardCheck},
 tests:{id:'tests',href:'/tests',label:'Test series',icon:ClipboardList},
 assignments:{id:'assignments',href:'/assessments',label:'Assignments',icon:FileBadge},
 testHistory:{id:'testHistory',href:'/test-history',label:'Test history',icon:Archive},
 flashcards:{id:'flashcards',href:'/flashcards',label:'Flashcards',icon:BookMarked},
 revision:{id:'revision',href:'/revision',label:'Revision',icon:AlarmClock},
 ask:{id:'ask',href:'/ask',label:'Ask & connect',icon:MessagesSquare},
 doubts:{id:'doubts',href:'/doubts',label:'My doubts',icon:MessageCircle},
 community:{id:'community',href:'/community',label:'Community',icon:Users},
 assistant:{id:'assistant',href:'/ai',label:'Study assistant',icon:Sparkles},
 announcements:{id:'announcements',href:'/announcements',label:'Announcements',icon:Megaphone},
 events:{id:'events',href:'/events',label:'Events',icon:CalendarDays},
 mentorship:{id:'mentorship',href:'/mentorship',label:'Mentorship',icon:Headphones},
 help:{id:'help',href:'/help',label:'Help centre',icon:Headphones},
 records:{id:'records',href:'/account/records',label:'Academic records & support',icon:MessagesSquare},
 more:{id:'more',href:'/more',label:'More',icon:ArrowUpRight},
 progress:{id:'progress',href:'/progress',label:'Learning progress',icon:ChartNoAxesCombined},
 performance:{id:'performance',href:'/performance',label:'Performance',icon:Activity},
 achievements:{id:'achievements',href:'/achievements',label:'Achievements',icon:Award},
 certificates:{id:'certificates',href:'/certificates',label:'Certificates',icon:FileBadge},
 calendar:{id:'calendar',href:'/calendar',label:'Academic calendar',icon:CalendarDays},
 notifications:{id:'notifications',href:'/notifications',label:'Notifications',icon:Megaphone},
 profile:{id:'profile',href:'/profile',label:'Profile',icon:GraduationCap},
 preferences:{id:'preferences',href:'/settings',label:'Preferences',icon:Settings},
 security:{id:'security',href:'/account/security',label:'Account security',icon:LockKeyhole},
 downloads:{id:'downloads',href:'/downloads',label:'Downloads',icon:ArrowUpRight},
 books:{id:'books',href:'/books',label:'Books',icon:BookOpen},
 store:{id:'store',href:'/store',label:'Store',icon:ShoppingBag},
 orders:{id:'orders',href:'/orders',label:'Orders',icon:ClipboardList},
 bookmarks:{id:'bookmarks',href:'/bookmarks',label:'Bookmarks',icon:BookMarked}
} as const satisfies Record<string,{id:string;href:string;label:string;icon:LucideIcon}>;

export const studentNavigationItems=Object.values(items);
export type StudentNavigationId=keyof typeof items;
export const studentNavigationGroups=[
 {id:'learn',label:'Learn',items:[items.learning,items.courses,items.catalogue,items.study,items.classes,items.library,items.notes]},
 {id:'practice',label:'Practice',items:[items.practice,items.questionBank,items.tests,items.assignments,items.testHistory,items.flashcards,items.revision]},
 {id:'ask',label:'Ask & Connect',items:[items.ask,items.doubts,items.community,items.assistant,items.announcements,items.events,items.mentorship,items.help,items.records]},
 {id:'more',label:'More',items:[items.more,items.progress,items.performance,items.achievements,items.certificates,items.calendar,items.notifications,items.profile,items.preferences,items.security,items.downloads,items.books,items.store,items.orders,items.bookmarks]}
] as const;
export type StudentNavigationGroupId=typeof studentNavigationGroups[number]['id']|'start';

const aliases:Record<string,StudentNavigationId>={
 home:'home',dashboard:'home',student:'home',
 learning:'learning','my-batches':'courses',courses:'catalogue',study:'study',lecture:'study',lectures:'study','video-lectures':'study',whiteboard:'study',
 classes:'classes',schedule:'classes',live:'classes',calendar:'calendar',
 library:'library',resources:'library',notes:'library','my-notes':'notes',books:'books',downloads:'downloads',bookmarks:'bookmarks',
 practice:'practice','question-bank':'questionBank','mock-tests':'tests',tests:'tests',assessments:'assignments','test-history':'testHistory','test-pass':'tests',
 dpp:'practice',py:'practice',pyqs:'practice',flashcards:'flashcards',revision:'revision',mistakes:'practice','saved-questions':'practice','formula-sheets':'practice',ncert:'practice',
 ask:'ask',doubts:'doubts',discussions:'community',community:'community',ai:'assistant',assistant:'assistant',announcements:'announcements',events:'events',mentorship:'mentorship',support:'help',help:'help',
 'account':'records',records:'records',
 more:'more',progress:'progress',performance:'performance',analysis:'performance',reports:'performance',achievements:'achievements',certificates:'certificates',leaderboard:'performance',notifications:'notifications',
 profile:'profile',edit:'profile',settings:'preferences',preferences:'preferences',security:'security',orders:'orders',store:'store',wishlist:'store'
};
export function resolveStudentNavigation(active:string):StudentNavigationId|null{
 const clean=active.trim().toLowerCase().split(/[?#]/,1)[0].replace(/^\\/+|\\/+$/g,'');
 const segment=clean.split('/',1)[0]||'home';
 if(clean.startsWith('account/security'))return 'security';
 if(clean.startsWith('account/records'))return 'records';
 return aliases[segment]||null;
}
export function resolveStudentNavigationGroup(active:string):StudentNavigationGroupId{
 const id=resolveStudentNavigation(active);
 if(id==='home')return 'start';
 for(const group of studentNavigationGroups)if(group.items.some(item=>item.id===id))return group.id;
 return 'start';
}
export function studentNavigationLabel(active:string):string{
 const id=resolveStudentNavigation(active);
 return studentNavigationItems.find(item=>item.id===id)?.label||'Student workspace';
}

import {Award,Bell,BookOpen,CalendarDays,ClipboardCheck,GraduationCap,LayoutDashboard,Settings,Target,UserRound,Video} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';

export const studentNavigationItems = [
 {id:'home',href:'/home',label:'Dashboard',icon:LayoutDashboard},
 {id:'courses',href:'/my-batches',label:'My courses',icon:GraduationCap},
 {id:'library',href:'/library',label:'Digital Library',icon:BookOpen},
 {id:'practice',href:'/practice',label:'Practice',icon:Target},
 {id:'tests',href:'/tests',label:'Test Series',icon:ClipboardCheck},
 {id:'schedule',href:'/classes',label:'Schedule',icon:CalendarDays},
 {id:'videos',href:'/video-lectures',label:'Video Guides',icon:Video},
 {id:'notifications',href:'/notifications',label:'Notifications',icon:Bell},
 {id:'achievements',href:'/achievements',label:'Achievements',icon:Award},
 {id:'profile',href:'/profile',label:'Profile',icon:UserRound},
 {id:'settings',href:'/settings',label:'Settings',icon:Settings}
] as const satisfies ReadonlyArray<{id:string;href:string;label:string;icon:LucideIcon}>;
export type StudentNavigationId=typeof studentNavigationItems[number]['id'];
const aliases:Record<string,StudentNavigationId>={
 home:'home',dashboard:'home',student:'home',
 'my-batches':'courses',courses:'courses',learning:'courses',
 library:'library',resources:'library',notes:'library','my-notes':'library',books:'library',downloads:'library',bookmarks:'library',pyqs:'library',flashcards:'library','formula-sheets':'library',ncert:'library',
 practice:'practice',study:'practice','mock-tests':'practice',dpp:'practice',mistakes:'practice',revision:'practice','saved-questions':'practice','question-bank':'practice',whiteboard:'practice',doubts:'practice',discussions:'practice',community:'practice',assistant:'practice',ai:'practice',
 tests:'tests',assessments:'tests','test-history':'tests','test-pass':'tests',
 classes:'schedule',calendar:'schedule',live:'schedule',
 lectures:'videos','video-lectures':'videos',
 announcements:'notifications',notifications:'notifications',support:'notifications',
 achievements:'achievements',certificates:'achievements',progress:'achievements',performance:'achievements',leaderboard:'achievements',
 profile:'profile',settings:'settings',security:'settings'
};
export function resolveStudentNavigation(active:string):StudentNavigationId|null{
 const clean=active.trim().toLowerCase().split(/[?#]/,1)[0].replace(/^\\/+|\\/+$/g,'');
 const segment=clean.split('/',1)[0]||'home';
 if(aliases[segment])return aliases[segment];
 return studentNavigationItems.some(item=>item.id===segment)?segment as StudentNavigationId:null;
}
export function studentNavigationLabel(active:string):string{
 const id=resolveStudentNavigation(active);
 return studentNavigationItems.find(item=>item.id===id)?.label||'Student workspace';
}

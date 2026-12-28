'use client';
import Link from 'next/link';
import {ChevronDown} from 'lucide-react';
import {studentNavigationGroups,resolveStudentNavigation,resolveStudentNavigationGroup} from './student-navigation';
export function StudentSidebarNav({active}:{active:string}){
 const activeId=resolveStudentNavigation(active),activeGroup=resolveStudentNavigationGroup(active);
 return <nav className="nav ec-student-sidebar-nav" aria-label="Student navigation">
  <section className="ec-student-nav-start">
   <Link href="/home" className="ec-student-nav-link" aria-current={activeId==='home'?'page':undefined}>
    {activeId==='home'&&<span className="ec-student-nav-active-bg" aria-hidden="true"/>}
    <span className="ec-student-nav-link-content"><span className="ec-student-nav-home-mark" aria-hidden="true">⌂</span><span>Dashboard</span></span>
   </Link>
  </section>
  <div className="ec-student-nav-groups">
   {studentNavigationGroups.map(group=><details className="ec-student-nav-group" key={group.id} open={activeGroup===group.id}>
    <summary><span>{group.label}</span><ChevronDown size={15} aria-hidden="true"/></summary>
    <div className="ec-student-nav-group-items">
     {group.items.map(item=>{const Icon=item.icon,selected=activeId===item.id;return <Link key={item.id} href={item.href} className="ec-student-nav-link" aria-current={selected?'page':undefined}>
      {selected&&<span className="ec-student-nav-active-bg" aria-hidden="true"/>}
      <span className="ec-student-nav-link-content"><Icon className="i" aria-hidden="true"/><span>{item.label}</span></span>
     </Link>})}
    </div>
   </details>)}
  </div>
 </nav>;
}

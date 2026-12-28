'use client';
import Link from 'next/link';
import {studentNavigationItems,resolveStudentNavigation} from './student-navigation';
export function StudentSidebarNav({active}:{active:string}){
 const activeId=resolveStudentNavigation(active);
 return <nav className="nav ec-student-sidebar-nav" aria-label="Student navigation"><section>
  {studentNavigationItems.map(item=>{
   const Icon=item.icon,selected=activeId===item.id;
   return <Link key={item.id} href={item.href} className="ec-student-nav-link" aria-current={selected?'page':undefined}>
    {selected&&<span className="ec-student-nav-active-bg" aria-hidden="true"/>}
    <span className="ec-student-nav-link-content">
     <Icon className="i" aria-hidden="true"/><span>{item.label}</span>
    </span>
   </Link>;
  })}
 </section></nav>;
}

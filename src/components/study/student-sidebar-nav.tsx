'use client';
import Link from 'next/link';
import {motion,useReducedMotion} from 'motion/react';
import {studentNavigationItems,resolveStudentNavigation} from './student-navigation';
export function StudentSidebarNav({active}:{active:string}){
 const activeId=resolveStudentNavigation(active);
 const reduceMotion=useReducedMotion();
 return <nav className="nav ec-student-sidebar-nav" aria-label="Student navigation"><section>
  {studentNavigationItems.map((item,index)=>{
   const Icon=item.icon,selected=activeId===item.id;
   return <Link key={item.id} href={item.href} className="ec-student-nav-link" aria-current={selected?'page':undefined}>
    {selected&&<motion.span className="ec-student-nav-active-bg" initial={reduceMotion?false:{opacity:0,scaleX:.35}} animate={{opacity:1,scaleX:1}} transition={reduceMotion?{duration:0}:{type:'spring',stiffness:460,damping:34}} aria-hidden="true"/>}
    <motion.span className="ec-student-nav-link-content" initial={reduceMotion?false:{opacity:0,x:-3}} animate={{opacity:1,x:0}} whileHover={reduceMotion?undefined:{x:2}} whileTap={reduceMotion?undefined:{scale:.985}} transition={{duration:reduceMotion?0:.16,delay:reduceMotion?0:index*.012,ease:'easeOut'}}>
     <Icon className="i" aria-hidden="true"/><span>{item.label}</span>
    </motion.span>
   </Link>;
  })}
 </section></nav>;
}

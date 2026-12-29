'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from 'react';
import { ArrowRight, Bell, BookOpen, ChevronDown, ChevronRight, Ellipsis, GraduationCap, House, LogOut, Menu, MessagesSquare, Search, Target, X, type LucideIcon } from 'lucide-react';
import { signOut } from '@/app/auth/actions';
import { studentNavigationItems, resolveStudentNavigation } from '@/components/study/student-navigation';
import { resolveStudentShellRoute, studentShellGroups, studentShellRoutes, visibleStudentRoutes } from './route-manifest.mjs';

type ShellProps = {
  children: ReactNode;
  active: string;
  initial: string;
  accountName: string;
  showWorkspaces: boolean;
  announcement?: { title: string } | null;
  compactHome?: boolean;
};
const groupIcons:Record<string,LucideIcon>={home:House,learn:GraduationCap,practice:Target,ask:MessagesSquare,more:Ellipsis};
const routeIcons:Record<string,LucideIcon>=Object.fromEntries(studentNavigationItems.map(item=>[item.id,item.icon]));
const focusable='a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex="0"]';

export function StudentShell({ children, active, initial, accountName, showWorkspaces, announcement, compactHome=false }: ShellProps){
  const pathname=usePathname()||'';
  const resolved=resolveStudentShellRoute(pathname);
  const fallback=studentShellRoutes.find(r=>r.id===resolveStudentNavigation(active));
  const route=resolved??fallback;
  const group=studentShellGroups.find(g=>g.id===route?.group);
  const [expanded,setExpanded]=useState<string|null>(route?.group==='home'?(compactHome?null:'learn'):route?.group??null);
  const [drawerOpen,setDrawerOpen]=useState(false);
  const drawerButton=useRef<HTMLButtonElement>(null);
  const panel=useRef<HTMLElement>(null);
  const main=useRef<HTMLElement>(null);
  const priorPath=useRef(pathname);
  const focusAfterNavigation=useRef(false);

  useEffect(()=>{setExpanded(route?.group==='home'?(compactHome?null:'learn'):route?.group??null);setDrawerOpen(false)},[pathname,route?.group,compactHome]);
  useEffect(()=>{
    if(priorPath.current===pathname)return;
    priorPath.current=pathname;
    main.current?.scrollTo({top:0,left:0,behavior:'instant'});
    if(focusAfterNavigation.current){focusAfterNavigation.current=false;requestAnimationFrame(()=>main.current?.focus({preventScroll:true}));}
  },[pathname]);
  useEffect(()=>{
    if(!drawerOpen)return;
    const previousOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const media=window.matchMedia('(min-width: 1024px)');
    const candidates=()=>Array.from(panel.current?.querySelectorAll<HTMLElement>(focusable)??[]).filter(n=>n.getClientRects().length>0);
    const raf=requestAnimationFrame(()=>candidates()[0]?.focus());
    function close(){setDrawerOpen(false);requestAnimationFrame(()=>drawerButton.current?.focus())}
    function key(event:KeyboardEvent){
      if(event.key==='Escape'){event.preventDefault();close();return}
      if(event.key!=='Tab')return;
      const items=candidates(),first=items[0],last=items.at(-1);
      if(!first||!last)return;
      if(event.shiftKey&&(document.activeElement===first||!panel.current?.contains(document.activeElement))){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&(document.activeElement===last||!panel.current?.contains(document.activeElement))){event.preventDefault();first.focus()}
    }
    function resize(){if(media.matches)setDrawerOpen(false)}
    document.addEventListener('keydown',key);
    media.addEventListener('change',resize);
    return()=>{cancelAnimationFrame(raf);document.body.style.overflow=previousOverflow;document.removeEventListener('keydown',key);media.removeEventListener('change',resize)}
  },[drawerOpen]);
  function closeDrawer(restore=true){setDrawerOpen(false);if(restore)requestAnimationFrame(()=>drawerButton.current?.focus())}
  function followed(event:MouseEvent<HTMLAnchorElement>){if(drawerOpen){const target=new URL(event.currentTarget.href).pathname;if(target===pathname){closeDrawer();return}focusAfterNavigation.current=true;closeDrawer(false)}}

  return <div className="ec2-shell" data-ec-student data-student-shell-version="d02" data-ec-ui="study-desk" data-compact-home={compactHome?'true':undefined} data-drawer-open={drawerOpen?'true':'false'}>
    {drawerOpen&&<button type="button" className="ec2-backdrop" tabIndex={-1} aria-hidden="true" onClick={()=>closeDrawer()}/>}
    <aside id="ec-student-sidebar-panel" ref={panel} className="ec2-sidebar" data-student-sidebar="true" aria-label="Main navigation" role={drawerOpen?'dialog':undefined} aria-modal={drawerOpen||undefined}>
      <div className="ec2-brand-row">
        <Link href="/home" className="ec2-brand" onClick={followed} aria-label="EduCore. home"><span className="ec2-brand-mark" aria-hidden="true">e</span><span>EduCore<span className="ec2-brand-period">.</span></span></Link>
        <button type="button" className="ec2-icon-button ec2-close-drawer" onClick={()=>closeDrawer()} aria-label="Close navigation"><X size={22} aria-hidden="true"/></button>
      </div>
      <nav className="ec2-nav" aria-label="Student navigation">
        {studentShellGroups.map(section=>{
          const Icon=groupIcons[section.id]||BookOpen;
          const isExpanded=section.id===expanded;
          const isCurrent=section.id===route?.group;
          const sectionRoutes=visibleStudentRoutes(section.id);
          return <section className="ec2-nav-section" key={section.id} data-active={isCurrent?'true':'false'}>
            <div className="ec2-nav-section-head">
              <Link href={section.path} aria-current={route?.path===section.path?'page':undefined} onClick={followed} className="ec2-nav-parent"><Icon size={20} aria-hidden="true"/><span>{section.label==='Home'?'Dashboard':section.label==='Ask'?'Ask & Connect':section.label}</span></Link>
              {sectionRoutes.length>0&&<button type="button" className="ec2-expand" aria-label={(isExpanded?'Collapse ':'Expand ')+section.label+' navigation'} aria-expanded={isExpanded} aria-controls={'ec2-group-'+section.id} onClick={()=>setExpanded(isExpanded?null:section.id)}><ChevronDown size={17} aria-hidden="true"/></button>}
            </div>
            {sectionRoutes.length>0&&<div id={'ec2-group-'+section.id} className="ec2-nav-children" hidden={!isExpanded}>
              {sectionRoutes.map(item=>{const ChildIcon=routeIcons[item.id]||Icon;return <Link href={item.path} key={item.id} aria-current={route?.id===item.id?'page':undefined} onClick={followed}><ChildIcon size={17} aria-hidden="true"/><span>{item.label}</span></Link>})}
            </div>}
          </section>
        })}
      </nav>
      <div className="ec2-sidebar-bottom"><img className="ec2-study-art" src="/brand/educore-study-kit.webp" alt="" width={640} height={430}/><Link className="ec2-free-shortcut" href="/my-batches/free-resources" onClick={followed}><BookOpen size={19} aria-hidden="true"/><span>Free Resources <small>₹0</small></span><ChevronRight size={16} aria-hidden="true"/></Link>
        <Link className="ec2-help-link" href="/help" onClick={followed}>Help centre <ArrowRight size={16} aria-hidden="true"/></Link>
        <form action={signOut}><button className="ec2-signout" type="submit"><LogOut size={18} aria-hidden="true"/>Sign out</button></form>
      </div>
    </aside>
    <div className="ec2-workspace" inert={drawerOpen||undefined}>
      <header className="ec2-header">
        {announcement&&<div className="ec2-announcement"><Bell size={18} aria-hidden="true"/><div><strong>Announcement</strong><span>{announcement.title}</span></div><Link href="/announcements">View updates <ArrowRight size={16} aria-hidden="true"/></Link></div>}
        <div className="ec2-topbar">
          <button ref={drawerButton} type="button" id="ec2-menu-button" className="ec2-icon-button ec2-menu-button" onClick={()=>setDrawerOpen(true)} aria-label="Open navigation" aria-expanded={drawerOpen} aria-controls="ec-student-sidebar-panel"><Menu size={23} aria-hidden="true"/></button>
          <div className="ec2-top-title"><strong>{route?.label||'EduCore'}</strong></div>
          <form action="/library" method="get" role="search" className="ec2-search"><Search size={19} aria-hidden="true"/><label className="ec2-sr" htmlFor="ec-student-global-search">Search the study library</label><input id="ec-student-global-search" name="q" type="search" placeholder="Search the study library" maxLength={100}/><button type="submit" aria-label="Search library"><ArrowRight size={18} aria-hidden="true"/></button></form>
          <div className="ec2-quick-actions">
            {<Link href="/library" className="ec2-icon-button ec2-compact-search" aria-label="Search library"><Search size={20} aria-hidden="true"/></Link>}
            {showWorkspaces&&<Link href="/workspaces" className="ec2-workspaces" aria-label="Switch workspace">Workspaces</Link>}
            <Link href="/notifications" className="ec2-icon-button" aria-label="Notifications"><Bell size={21} aria-hidden="true"/></Link>
            <Link href="/profile" className="ec2-account" aria-current={route?.id==='profile'?'page':undefined} aria-label={accountName+" — open profile"}><span className="ec2-account-initial" data-avatar-letter={initial} aria-hidden="true">{initial}</span><span className="ec2-account-name">{accountName}</span></Link>
          </div>
        </div>
        {route&&route.id!=='home'&&<nav className="ec2-breadcrumb" aria-label="Breadcrumb"><Link href="/home">Home</Link><ChevronRight size={13} aria-hidden="true"/>{group&&group.path!==route.path&&<><Link href={group.path}>{group.label}</Link><ChevronRight size={13} aria-hidden="true"/></>}<span aria-current="page">{route.label}</span></nav>}
      </header>
      <main id="main" ref={main} className="ec2-content" tabIndex={-1}>{children}</main>
    </div>
    <nav className="ec2-mobile-dock ec-cp-mobile-links" aria-label="Quick student navigation" inert={drawerOpen||undefined}>
      {studentShellGroups.map(item=>{const Icon=groupIcons[item.id]||BookOpen;return <Link href={item.path} key={item.id} aria-current={route?.group===item.id?'page':undefined}><Icon size={21} aria-hidden="true"/><span>{item.label}</span></Link>})}
    </nav>
  </div>
}

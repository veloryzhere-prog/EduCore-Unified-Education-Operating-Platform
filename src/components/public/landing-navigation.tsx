'use client';

import Link from 'next/link';
import {useState} from 'react';
import {ChevronDown,GraduationCap,Menu,ShoppingBag,UserCircle2,X,ArrowUpRight} from 'lucide-react';

const categoryGroups=[
  {title:'Competitive exams',items:[['IIT JEE','/batches?category=jee'],['NEET','/batches?category=neet']]},
  {title:'School learning',items:[['Class 11','/batches?category=class-11'],['Class 12','/batches?category=class-12']]},
  {title:'Study resources',items:[['Notes','/notes'],['Previous year questions','/pyqs'],['Mock tests','/mock-tests'],['Video lectures','/video-lectures']]}
];

export function EduCoreLandingNav({signedIn=false}:{signedIn?:boolean}){
  const [categoriesOpen,setCategoriesOpen]=useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);
  const close=()=>{setCategoriesOpen(false);setMobileOpen(false)};
  return <header className="ec-pw-header">
    <nav className="ec-pw-nav" aria-label="Main navigation">
      <Link href="/" className="ec-pw-brand" aria-label="EduCore home" onClick={close}>
        <span className="ec-pw-brand-mark"><GraduationCap size={22} strokeWidth={1.9}/></span>
      </Link>
      <div className="ec-pw-nav-left">
        <div className="ec-pw-courses">
          <button type="button" aria-expanded={categoriesOpen} aria-controls="ec-pw-course-menu" onClick={()=>setCategoriesOpen(value=>!value)}>All Courses <ChevronDown size={12}/></button>
          {categoriesOpen&&<div className="ec-pw-course-menu" id="ec-pw-course-menu">
            {categoryGroups.map(group=><section key={group.title}><b>{group.title}</b>{group.items.map(([label,href])=><Link key={href} href={href} onClick={close}>{label}<ArrowUpRight size={12}/></Link>)}</section>)}
          </div>}
        </div>
        <Link href="/centres">Centres</Link>
        <Link href="/notes">Study Resources</Link>
        <Link href="/doubts">Ask Doubt</Link>
      </div>
      <div className="ec-pw-nav-right">
        <Link href="/store" className="ec-pw-store"><ShoppingBag size={15}/> Study Store</Link>
        <Link href={signedIn?'/home':'/login'} data-auth-modal={signedIn?undefined:'true'} className="ec-pw-profile" aria-label={signedIn?'Open student dashboard':'Student login'}><UserCircle2 size={29}/><ChevronDown size={11}/></Link>
      </div>
      <button className="ec-pw-menu-button" type="button" aria-label={mobileOpen?'Close menu':'Open menu'} aria-expanded={mobileOpen} onClick={()=>setMobileOpen(value=>!value)}>{mobileOpen?<X size={20}/>:<Menu size={20}/>}</button>
    </nav>
    {mobileOpen&&<div className="ec-pw-mobile-menu">
      <button type="button" onClick={()=>setCategoriesOpen(value=>!value)} aria-expanded={categoriesOpen}>All Courses <ChevronDown size={14}/></button>
      {categoriesOpen&&<div className="ec-pw-mobile-categories">{categoryGroups.map(group=><section key={group.title}><b>{group.title}</b>{group.items.map(([label,href])=><Link href={href} key={href} onClick={close}>{label}</Link>)}</section>)}</div>}
      <Link href="/centres" onClick={close}>Centres</Link><Link href="/notes" onClick={close}>Study Resources</Link><Link href="/doubts" onClick={close}>Ask Doubt</Link><Link href="/store" onClick={close}>Study Store</Link><Link href={signedIn?'/home':'/login'} data-auth-modal={signedIn?undefined:'true'} onClick={close}>{signedIn?'My learning':'Login'}</Link>
    </div>}
  </header>;
}

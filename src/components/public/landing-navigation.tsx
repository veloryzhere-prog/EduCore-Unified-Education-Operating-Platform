'use client';

import Link from 'next/link';
import {useState} from 'react';
import {ArrowUpRight,ChevronDown,GraduationCap,Menu,Search,X} from 'lucide-react';

const categoryGroups=[
  {title:'Competitive exams',items:[['IIT JEE','/batches?category=jee'],['NEET','/batches?category=neet']]},
  {title:'School learning',items:[['Class 11','/batches?category=class-11'],['Class 12','/batches?category=class-12']]},
  {title:'Study resources',items:[['Notes','/notes'],['Previous year questions','/pyqs'],['Mock tests','/mock-tests']]}
];

const navItems=[
  ['Programmes','/batches'],
  ['Faculty','/faculty'],
  ['Study resources','/notes'],
  ['Ask a doubt','/doubts']
];

export function EduCoreLandingNav({signedIn=false}:{signedIn?:boolean}){
  const [categoriesOpen,setCategoriesOpen]=useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);

  const closeMenus=()=>{setCategoriesOpen(false);setMobileOpen(false)};

  return <header className="ec-landing-header">
    <nav className="ec-landing-nav" aria-label="Main navigation">
      <Link href="/" className="ec-landing-brand" aria-label="EduCore home" onClick={closeMenus}>
        <span className="ec-landing-brand-mark"><GraduationCap size={21} strokeWidth={1.8}/></span>
        <span>EduCore<span className="ec-landing-brand-dot">.</span></span>
      </Link>

      <form className="ec-landing-search" action="/batches" role="search">
        <Search size={14} aria-hidden="true"/>
        <input type="search" name="q" maxLength={120} placeholder="Search courses" aria-label="Search courses"/>
        <button type="submit" aria-label="Search courses"><ArrowUpRight size={14}/></button>
      </form>

      <div className="ec-landing-nav-links">
        <div className="ec-landing-nav-dropdown">
          <button type="button" className="ec-landing-nav-link" aria-expanded={categoriesOpen} aria-controls="ec-landing-category-menu" onClick={()=>setCategoriesOpen(v=>!v)}>
            All courses <ChevronDown size={14}/>
          </button>
          {categoriesOpen&&<div className="ec-landing-category-menu" id="ec-landing-category-menu">
            {categoryGroups.map(group=><div className="ec-landing-category-group" key={group.title}>
              <p>{group.title}</p>
              {group.items.map(([label,href])=><Link key={href} href={href} onClick={closeMenus}>{label}<ArrowUpRight size={13}/></Link>)}
            </div>)}
          </div>}
        </div>
        {navItems.map(([label,href])=><Link className="ec-landing-nav-link" key={href} href={href}>{label}</Link>)}
      </div>

      <div className="ec-landing-nav-actions">
        <Link className="ec-landing-login" href={signedIn?"/home":"/login"}>{signedIn?"Go to dashboard":"Student login"}</Link>
        <Link className="ec-landing-nav-cta" href="/batches">Explore programmes <ArrowUpRight size={15}/></Link>
      </div>

      <button className="ec-landing-menu-toggle" type="button" aria-label={mobileOpen?'Close navigation':'Open navigation'} aria-expanded={mobileOpen} aria-controls="ec-landing-mobile-menu" onClick={()=>setMobileOpen(v=>!v)}>
        {mobileOpen?<X size={20}/>:<Menu size={20}/>}
      </button>
    </nav>

    {mobileOpen&&<div className="ec-landing-mobile-menu" id="ec-landing-mobile-menu">
      <form className="ec-landing-search ec-landing-search-mobile" action="/batches" role="search">
        <Search size={14} aria-hidden="true"/>
        <input type="search" name="q" maxLength={120} placeholder="Search courses" aria-label="Search courses"/>
        <button type="submit" aria-label="Search courses"><ArrowUpRight size={14}/></button>
      </form>
      <button type="button" className="ec-landing-mobile-category-toggle" aria-expanded={categoriesOpen} onClick={()=>setCategoriesOpen(v=>!v)}>All courses <ChevronDown size={15}/></button>
      {categoriesOpen&&<div className="ec-landing-mobile-categories">{categoryGroups.map(group=><div key={group.title}>
        <p>{group.title}</p>
        {group.items.map(([label,href])=><Link href={href} key={href} onClick={closeMenus}>{label}</Link>)}
      </div>)}</div>}
      {navItems.map(([label,href])=><Link href={href} key={href} onClick={closeMenus}>{label}</Link>)}
      <div className="ec-landing-mobile-actions"><Link href={signedIn?"/home":"/login"} onClick={closeMenus}>{signedIn?"Go to dashboard":"Student login"}</Link><Link href="/batches" onClick={closeMenus}>Explore programmes <ArrowUpRight size={14}/></Link></div>
    </div>}
  </header>;
}

'use client';
import Link from 'next/link';
import {useEffect,useRef,useState,type MouseEvent} from 'react';
import {ArrowUpRight,ChevronDown,Menu,ShoppingBag,X} from 'lucide-react';
const categoryGroups=[
 {title:'Competitive exams',items:[['IIT JEE','/batches?category=jee'],['NEET','/batches?category=neet']]},
 {title:'School learning',items:[['Class 11','/batches?category=class-11'],['Class 12','/batches?category=class-12']]},
 {title:'Discover',items:[['All published courses','/courses'],['All published batches','/batches']]}
];
export function EduCoreLandingNav({signedIn=false}:{signedIn?:boolean}){
 const [categoriesOpen,setCategoriesOpen]=useState(false),[mobileOpen,setMobileOpen]=useState(false);
 const root=useRef<HTMLElement>(null),categoryButton=useRef<HTMLButtonElement>(null),menuButton=useRef<HTMLButtonElement>(null);
 function close(){setCategoriesOpen(false);setMobileOpen(false)}
 function onLink(event:MouseEvent<HTMLAnchorElement>){if(!event.defaultPrevented)close()}
 useEffect(()=>{
  function onKey(event:KeyboardEvent){if(event.key!=='Escape'||event.defaultPrevented)return;if(categoriesOpen){setCategoriesOpen(false);categoryButton.current?.focus()}else if(mobileOpen){setMobileOpen(false);menuButton.current?.focus()}}
  function onPointer(event:PointerEvent){if(event.target instanceof Element&&event.target.closest('.ec-auth-backdrop'))return;if(root.current&&!root.current.contains(event.target as Node)){setCategoriesOpen(false);setMobileOpen(false)}}
  window.addEventListener('keydown',onKey);document.addEventListener('pointerdown',onPointer);
  return()=>{window.removeEventListener('keydown',onKey);document.removeEventListener('pointerdown',onPointer)};
 },[categoriesOpen,mobileOpen]);
 return <header className="ec-public-header" ref={root}><nav className="ec-public-nav" aria-label="Main navigation">
  <Link href="/" className="ec-public-wordmark" aria-label="EduCore home" onClick={onLink}>EduCore<span>.</span></Link>
  <button type="button" className="ec-public-menu-toggle" ref={menuButton} aria-label={mobileOpen?'Close menu':'Open menu'} aria-expanded={mobileOpen} aria-controls="ec-public-nav-links" onClick={()=>{setMobileOpen(!mobileOpen);setCategoriesOpen(false)}}>{mobileOpen?<X size={26}/>:<Menu size={26}/>}</button>
  <div id="ec-public-nav-links" className="ec-public-nav-links" data-open={mobileOpen}>
   <div className="ec-public-nav-middle">
    <div className="ec-public-dropdown">
     <button type="button" ref={categoryButton} aria-expanded={categoriesOpen} aria-controls="ec-public-category-menu" onClick={()=>setCategoriesOpen(!categoriesOpen)}>All Courses <ChevronDown size={15}/></button>
     {categoriesOpen&&<div className="ec-public-category-menu" id="ec-public-category-menu">{categoryGroups.map(group=><section key={group.title}><h3>{group.title}</h3>{group.items.map(([label,href])=><Link key={href} href={href} onClick={onLink}>{label}<ArrowUpRight size={14}/></Link>)}</section>)}</div>}
    </div>
    <Link href="/centres" onClick={onLink}>Centres</Link><Link href="/notes" onClick={onLink}>Study Resources</Link><Link href="/doubts" onClick={onLink}>Ask Doubt</Link>
   </div>
   <div className="ec-public-nav-actions">
    <Link href="/store" className="ec-pw-store" onClick={onLink}><ShoppingBag size={17}/> Study Store</Link>
    {signedIn?<Link className="ec-public-button ec-public-primary" href="/home" onClick={onLink}>My learning <ArrowUpRight size={16}/></Link>:<><Link className="ec-public-login" href="/auth?mode=register" data-auth-modal="true" onClick={onLink}>Sign up</Link><Link className="ec-public-button ec-public-primary" href="/login" data-auth-modal="true" aria-label="Student login" onClick={onLink}>Log in</Link></>}
   </div>
  </div>
 </nav></header>;
}

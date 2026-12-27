'use client';
import Link from 'next/link';
import {trustLinks} from '@/lib/trust-content';
import {useState,useEffect} from 'react';
import {ChevronDown,ChevronRight,Menu,X,BookOpen,Search,ArrowRight} from 'lucide-react';
const groups=[
 {title:'Competitive Exams',description:'IIT JEE, NEET',items:[{title:'IIT JEE',href:'/batches?category=jee'},{title:'NEET',href:'/batches?category=neet'}]},
 {title:'School Preparation',description:'Class 11, Class 12, Boards',items:[{title:'Class 11',href:'/batches?category=class-11'},{title:'Class 12',href:'/batches?category=class-12'}]},
 {title:'Study Resources',description:'Notes, PYQs, Mock Tests, Video Lectures',items:[{title:'Notes',href:'/notes'},{title:'PYQs',href:'/pyqs'},{title:'Mock Tests',href:'/mock-tests'},{title:'Video Lectures',href:'/video-lectures'}]}
];
const links=[['Courses','/courses'],['About Us','/about'],['Mentors','/faculty'],['Blog','/news'],['Contact','/contact']];
export function PWNav({signedIn=false}:{signedIn?:boolean}){
 const [open,O]=useState(false),[mobile,M]=useState(false),[group,G]=useState(0);
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==='Escape'){O(false);M(false)}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[]);
 return <nav className="pw-nav ec-site-nav" aria-label="Main navigation">
  <div className="ec-nav-top">
   <Link href={signedIn?"/home":"/"} aria-label="EduCore home" className="ec-wordmark">EduCore<span>.</span></Link>
   <form className="ec-nav-search" action="/batches" role="search">
    <Search size={16} aria-hidden="true"/>
    <input type="search" name="q" maxLength={120} placeholder="Search any course" aria-label="Search courses"/>
    <button type="submit" aria-label="Search courses"><ArrowRight size={15}/></button>
   </form>
   <Link className="ec-login-link" href={signedIn?'/home':'/login'}>{signedIn?'My learning':'Login'}</Link>
   <button type="button" className="ec-nav-mobile" aria-label="Toggle navigation" aria-expanded={mobile} aria-controls="ec-mobile-navigation" onClick={()=>M(!mobile)}>{mobile?<X size={19}/>:<Menu size={19}/>}</button>
  </div>
  <div className="ec-nav-bottom">
   <div className="ec-nav-links">
    <div className="ec-nav-category">
     <button type="button" aria-expanded={open} aria-controls="ec-category-dropdown" onClick={()=>O(!open)}><Menu size={13}/> Categories <ChevronDown size={13}/></button>
     {open&&<div className="dropdown" id="ec-category-dropdown">
      <div className="dropdown-1">{groups.map((g,i)=><button type="button" key={g.title} className={'dropdown-11 '+(group===i?'selected':'')} onClick={()=>G(i)}><div className="comepetive1"><p className="exam1">{g.title}</p><p className="exam2">{g.description}</p></div><ChevronRight size={18}/></button>)}</div>
      <div className="dropdown-2">{groups[group].items.map(g=><Link key={g.href} className="dropdown-22" href={g.href} onClick={()=>O(false)}><BookOpen size={23}/><p>{g.title}</p></Link>)}</div>
     </div>}
    </div>
    {links.map(([name,href])=><Link key={href} href={href}>{name}</Link>)}
   </div>
  </div>
  {mobile&&<div className="ec-mobile-navigation" id="ec-mobile-navigation">
   <div className="ec-mobile-navigation-links"><button type="button" onClick={()=>O(!open)} aria-expanded={open}>Categories <ChevronDown size={14}/></button>{links.map(([name,href])=><Link key={href} href={href} onClick={()=>M(false)}>{name}</Link>)}</div>
   {open&&<div className="ec-mobile-category-list">{groups.map(g=><div key={g.title}><b>{g.title}</b>{g.items.map(item=><Link key={item.href} href={item.href} onClick={()=>{M(false);O(false)}}>{item.title}</Link>)}</div>)}</div>}
  </div>}
 </nav>
}
export function PWFooter(){return <footer className="footer"><div className="footer-container"><div className="footer-left"><Link href="/" className="ec-wordmark ec-footer-wordmark">EduCore<span>.</span></Link><h3>Learn with direction.</h3><p>Learning resources, classroom tools and exam preparation in one place.</p><Link className="getstart" href="/batches">Explore courses <ArrowRight size={15}/></Link></div><div className="footer-right">{[{title:'Company',links:[['About Us','/about'],['Faculty','/faculty'],['Results','/results'],['Study Centres','/centres'],['Programmes','/programmes'],['Admissions','/admission'],['Scholarships','/scholarships'],['Contact Us','/contact'],['Help centre','/help']]},{title:'Popular Exams',links:[['IIT JEE','/batches?category=jee'],['NEET','/batches?category=neet'],['Class 11','/batches?category=class-11'],['Class 12','/batches?category=class-12']]},{title:'Study Resources',links:[['Notes','/notes'],['PYQs','/pyqs'],['Mock Tests','/mock-tests'],['Video Lectures','/video-lectures']]},{title:'Quick Links',links:[['All batches','/batches'],['Free learning','/study'],['My applications','/admissions'],['My account','/login']]}].map(c=><div className="footer-col" key={c.title}><h4>{c.title}</h4>{c.links.map(([l,h])=><Link key={h} href={h}>{l}</Link>)}</div>)}</div></div><nav className="ec-policy-footer" aria-label="Policies and support">{trustLinks.map(l=><Link key={l.href} href={l.href}>{l.title}</Link>)}<Link href="/sitemap">Sitemap</Link></nav><p className="ec-image-credit">Images served from Unsplash. <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">View image licence</a>.</p></footer>}

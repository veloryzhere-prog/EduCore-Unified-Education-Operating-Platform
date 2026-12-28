'use client';
import Link from 'next/link';
import {useState} from 'react';
import {ArrowUpRight,BookOpen,ChevronLeft,ChevronRight,ClipboardCheck,MessageCircle} from 'lucide-react';

const features=[
 {title:'Turn revision into a routine.',copy:'Find your notes, previous year questions and learning materials in one place.',label:'Explore study resources',href:'/notes',Icon:BookOpen,tone:'yellow'},
 {title:'Make practice count.',copy:'Check your understanding with available tests and question practice.',label:'Explore practice',href:'/practice',Icon:ClipboardCheck,tone:'lilac'},
 {title:'Ask, learn, move forward.',copy:'Access course-scoped discussions and support for your learning journey.',label:'Get learning support',href:'/ask',Icon:MessageCircle,tone:'peach'}
] as const;
export function LandingPromoBanner(){
 const [active,setActive]=useState(0);
 const current=features[active],Icon=current.Icon;
 function move(delta:number){setActive(index=>(index+delta+features.length)%features.length)}
 return <section className={'ec-public-feature ec-public-tone-'+current.tone} aria-label="Explore EduCore learning tools">
  <div aria-live="polite"><h2>{current.title}</h2><p>{current.copy}</p><Link href={current.href} className="ec-public-button ec-public-dark">{current.label} <ArrowUpRight size={18}/></Link></div>
  <div className="ec-public-feature-visual" aria-hidden="true"><div><Icon size={97} strokeWidth={1.4}/></div><span>✳</span><i/></div>
  <div className="ec-public-feature-controls"><button type="button" aria-label="Previous announcement" onClick={()=>move(-1)}><ChevronLeft size={21}/></button><span>{active+1} / {features.length}</span><button type="button" aria-label="Next announcement" onClick={()=>move(1)}><ChevronRight size={21}/></button></div>
 </section>;
}

'use client';

import {useState} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';

const promotions=[
  {eyebrow:'EDUCORE LEARNING',title:'Get ready for a smarter learning experience',cardTop:'COMING',cardBottom:'SOON',cardName:'EDUCORE\nLEARNING'},
  {eyebrow:'CLASSES · PRACTICE · SUPPORT',title:'Everything you need to move forward, in one place',cardTop:'YOUR',cardBottom:'NEXT STEP',cardName:'STARTS HERE'},
  {eyebrow:'BUILT AROUND YOUR GOALS',title:'Make every study session count towards your next goal',cardTop:'LEARN',cardBottom:'WITH FOCUS',cardName:'EDUCORE'}
];

export function LandingPromoBanner(){
  const [active,setActive]=useState(0);
  const current=promotions[active];
  const move=(delta:number)=>setActive(index=>(index+delta+promotions.length)%promotions.length);
  return <section className="ec-pw-promo" aria-label="EduCore announcements">
    <svg className="ec-pw-promo-art" viewBox="0 0 1000 226" preserveAspectRatio="none" aria-hidden="true">
      <path className="wave-yellow" d="M-10 48 C8 22 24 22 42 48 S76 74 94 48 S128 22 146 48 S180 74 198 48"/>
      <path className="wave-white" d="M850 -12 C824 12 876 20 850 44 S876 76 850 100 S876 132 850 156"/>
      <path className="wave-white" d="M878 -12 C852 12 904 20 878 44 S904 76 878 100 S904 132 878 156"/>
      <path className="wave-white" d="M906 -12 C880 12 932 20 906 44 S932 76 906 100 S932 132 906 156"/>
      <path className="wave-outline" d="M930 120 C948 102 966 102 984 120 S1020 138 1038 120"/>
      <path className="wave-outline" d="M930 143 C948 125 966 125 984 143 S1020 161 1038 143"/>
      <circle cx="458" cy="6" r="18" className="promo-orbit"/>
      <circle cx="490" cy="26" r="10" className="promo-orbit-fill"/>
    </svg>
    <div className="ec-pw-promo-inner">
      <div className="ec-pw-promo-copy">
        <span>{current.eyebrow}</span>
        <h2>{current.title}</h2>
      </div>
      <div className="ec-pw-promo-card" aria-label={current.cardName.replace('\n',' ')}>
        <small>{current.cardTop}</small>
        <strong>{current.cardBottom}</strong>
        <b>{current.cardName.split('\n').map((part,index)=><span key={part}>{part}{index===0&&current.cardName.includes('\n')?<br/>:null}</span>)}</b>
      </div>
    </div>
    <div className="ec-pw-promo-arrows">
      <button type="button" onClick={()=>move(-1)} aria-label="Previous announcement"><ChevronLeft size={17}/></button>
      <button type="button" onClick={()=>move(1)} aria-label="Next announcement"><ChevronRight size={17}/></button>
    </div>
    <div className="ec-pw-promo-dots" aria-label={`Announcement ${active+1} of ${promotions.length}`}>
      {promotions.map((item,index)=><button key={item.eyebrow} type="button" aria-label={`Show announcement ${index+1}`} aria-current={active===index} onClick={()=>setActive(index)}/>)}
    </div>
  </section>;
}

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
      {promotions.map((item,index)=><button key={item.eyebrow} type="button" aria-label={`Show announcement ${index+1}`} aria-current={active===index?'true':undefined} onClick={()=>setActive(index)}/>)}
    </div>
  </section>;
}

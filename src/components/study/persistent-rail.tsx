'use client';
import {useLayoutEffect,useRef,type ReactNode} from 'react';
const KEY='educore:student-rail:v1';
type Position={top:number;left:number};
let position:Position={top:0,left:0};
function read():Position{try{const raw=sessionStorage.getItem(KEY);if(raw){const p=JSON.parse(raw);if(Number.isFinite(p.top)&&Number.isFinite(p.left))return {top:Math.max(0,p.top),left:Math.max(0,p.left)}}}catch{}return position}
function persist(p:Position){position=p;try{sessionStorage.setItem(KEY,JSON.stringify(p))}catch{}}
export function PersistentRail({children}:{children:ReactNode}){
 const ref=useRef<HTMLElement>(null);
 useLayoutEffect(()=>{
  const rail=ref.current;if(!rail)return;
  const nav=rail.querySelector('nav');
  const saved=read();const desktop=window.matchMedia('(min-width:761px)');
  function restore(){if(desktop.matches)rail!.scrollTop=saved.top;else if(nav)nav.scrollLeft=saved.left}
  restore();
  // Store both axes independently: the desktop rail and mobile strip are different scroll containers.
  let raf=0;function flush(){const prev=read();persist(desktop.matches?{...prev,top:rail!.scrollTop}:{...prev,left:nav?.scrollLeft??0})}function record(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;flush()})}
  rail.addEventListener('scroll',record,{passive:true});nav?.addEventListener('scroll',record,{passive:true});
  rail.addEventListener('click',flush,true);window.addEventListener('pagehide',flush);
  return()=>{rail.removeEventListener('scroll',record);nav?.removeEventListener('scroll',record);rail.removeEventListener('click',flush,true);window.removeEventListener('pagehide',flush);if(raf)cancelAnimationFrame(raf)}
 },[]);
 return <aside ref={ref} className="studio-rail" data-ec-persistent-rail>{children}</aside>
}

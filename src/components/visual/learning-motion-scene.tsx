'use client';

import {useRef} from 'react';
import type {PointerEvent} from 'react';
import {BookOpen,ClipboardCheck,Sparkles,Video} from 'lucide-react';

type Variant='hero'|'workspace';

export function LearningMotionScene({variant='hero'}:{variant?:Variant}){
 const ref=useRef<HTMLDivElement>(null);
 function move(event:PointerEvent<HTMLDivElement>){
  if(event.pointerType==='touch'||!ref.current)return;
  const box=event.currentTarget.getBoundingClientRect();
  const x=((event.clientX-box.left)/box.width)*2-1;
  const y=((event.clientY-box.top)/box.height)*2-1;
  ref.current.style.setProperty('--scene-rx',String(-y*8)+'deg');
  ref.current.style.setProperty('--scene-ry',String(x*11)+'deg');
 }
 function reset(){
  ref.current?.style.setProperty('--scene-rx','0deg');
  ref.current?.style.setProperty('--scene-ry','0deg');
 }
 return <div
  ref={ref}
  className={'ec-motion-scene ec-motion-scene--'+variant}
  role="img"
  aria-label="A gently animated three-dimensional learning sculpture with orbiting course, class, notes and practice cards"
  onPointerMove={move}
  onPointerLeave={reset}
 >
  <div className="ec-motion-stage-grid" aria-hidden="true"/>
  <div className="ec-motion-stage-glow ec-motion-stage-glow-one" aria-hidden="true"/>
  <div className="ec-motion-stage-glow ec-motion-stage-glow-two" aria-hidden="true"/>
  <div className="ec-motion-orbit ec-motion-orbit-one" aria-hidden="true"/>
  <div className="ec-motion-orbit ec-motion-orbit-two" aria-hidden="true"/>
  <div className="ec-motion-orbit ec-motion-orbit-three" aria-hidden="true"/>
  <div className="ec-motion-object-stack" aria-hidden="true">
   <span className="ec-motion-object ec-motion-ring"/>
   <span className="ec-motion-object ec-motion-ring-inner"/>
   <span className="ec-motion-object ec-motion-jelly"/>
   <span className="ec-motion-object ec-motion-glass"/>
   <span className="ec-motion-object ec-motion-petal"/>
   <span className="ec-motion-object ec-motion-orb"/>
   <span className="ec-motion-object ec-motion-pearl"/>
   <span className="ec-motion-object ec-motion-spark"/>
  </div>
  <div className="ec-motion-float-card ec-motion-card-class">
   <span className="ec-motion-card-icon"><Video size={15}/></span>
   <span><small>LIVE CLASS</small><strong>Learn together</strong></span>
   <i/>
  </div>
  <div className="ec-motion-float-card ec-motion-card-notes">
   <span className="ec-motion-card-icon"><BookOpen size={15}/></span>
   <span><small>YOUR LIBRARY</small><strong>Ideas in motion</strong></span>
  </div>
  <div className="ec-motion-float-card ec-motion-card-practice">
   <span className="ec-motion-card-icon"><ClipboardCheck size={15}/></span>
   <span><small>PRACTICE</small><strong>Build confidence</strong></span>
  </div>
  <span className="ec-motion-annotation ec-motion-annotation-one">LEARN</span>
  <span className="ec-motion-annotation ec-motion-annotation-two">CREATE</span>
  <span className="ec-motion-annotation ec-motion-annotation-three">GROW</span>
  <div className="ec-motion-scene-caption"><span><Sparkles size={13}/></span><small>YOUR LEARNING UNIVERSE</small></div>
 </div>
}

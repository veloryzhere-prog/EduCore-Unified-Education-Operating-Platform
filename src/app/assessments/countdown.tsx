'use client';
import {useEffect,useState} from 'react';
export function Countdown({deadline}:{deadline:string}){
 const [seconds,setSeconds]=useState<number|null>(null);
 useEffect(()=>{const tick=()=>setSeconds(Math.max(0,Math.ceil((Date.parse(deadline)-Date.now())/1000)));tick();const timer=setInterval(tick,1000);return()=>clearInterval(timer)},[deadline]);
 return <p className="notice" role="timer">{seconds===null?'Checking time…':seconds===0?'Deadline reached. Saved answers will be graded. Refresh to view result.':Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' remaining'}</p>;
}

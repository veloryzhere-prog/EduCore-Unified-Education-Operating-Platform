'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
export function MotionPreference(){const path=usePathname();useEffect(()=>{const sync=()=>{let reduced=false;try{reduced=JSON.parse(localStorage.getItem('educore:student-support:v1')||'null')?.preferences?.reducedMotion===true}catch{}document.documentElement.toggleAttribute('data-ec-reduced-motion',reduced)};sync();window.addEventListener('storage',sync);window.addEventListener('educore:motion-preference',sync);return()=>{window.removeEventListener('storage',sync);window.removeEventListener('educore:motion-preference',sync)}},[path]);return null}

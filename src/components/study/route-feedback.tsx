'use client';

import {useEffect,useRef,useState} from 'react';
import {usePathname,useSearchParams} from 'next/navigation';
import {LoadingPill} from './edu-core-loader';

export function RouteFeedback(){
 const pathname=usePathname(),query=useSearchParams().toString();
 const [pending,setPending]=useState(false);
 const timeout=useRef<ReturnType<typeof setTimeout>|null>(null);

 useEffect(()=>{
  setPending(false);
  if(timeout.current)clearTimeout(timeout.current);
  timeout.current=null;
 },[pathname,query]);

 useEffect(()=>{
  const root=document.documentElement;
  if(pending)root.setAttribute('data-ec-route-pending','');
  else root.removeAttribute('data-ec-route-pending');
  return()=>root.removeAttribute('data-ec-route-pending');
 },[pending]);

 useEffect(()=>{
  function clear(){
   setPending(false);
   if(timeout.current)clearTimeout(timeout.current);
   timeout.current=null;
  }
  function begin(){
   setPending(true);
   if(timeout.current)clearTimeout(timeout.current);
   timeout.current=setTimeout(clear,15000);
  }
  function onClick(e:MouseEvent){
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   const a=(e.target as Element|null)?.closest?.('a[href]') as HTMLAnchorElement|null;
   if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
   const u=new URL(a.href,location.href);
   if(u.origin!==location.origin||u.pathname===location.pathname&&u.search===location.search)return;
   begin();
  }
  function onSubmit(e:SubmitEvent){
   if(e.defaultPrevented||!(e.target instanceof HTMLFormElement))return;
   const form=e.target;
   if(form.method.toLowerCase()!=='get'||form.target&&form.target!=='_self')return;
   const u=new URL(form.action,location.href);
   if(u.origin===location.origin)begin();
  }
  document.addEventListener('click',onClick,true);
  document.addEventListener('submit',onSubmit);
  window.addEventListener('popstate',clear);
  window.addEventListener('pageshow',clear);
  return()=>{
   document.removeEventListener('click',onClick,true);
   document.removeEventListener('submit',onSubmit);
   window.removeEventListener('popstate',clear);
   window.removeEventListener('pageshow',clear);
   if(timeout.current)clearTimeout(timeout.current);
  };
 },[]);

 return pending?(
  <div className="ec-route-loading">
   <LoadingPill label="Loading your workspace" detail="Just a moment..."/>
  </div>
 ):null;
}

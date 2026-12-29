'use client';

import {useEffect,useRef,useState} from 'react';
import {usePathname,useSearchParams} from 'next/navigation';

export function RouteFeedback(){
 const pathname=usePathname(),query=useSearchParams().toString();
 const routeKey=pathname+(query?'?'+query:'');
 const previousRoute=useRef(routeKey);
 const [pending,setPending]=useState(false);
 const timeout=useRef<ReturnType<typeof setTimeout>|null>(null);

 useEffect(()=>{
  if(previousRoute.current!==routeKey){
   previousRoute.current=routeKey;
   const hash=window.location.hash;
   if(hash){
    let id=hash.slice(1);try{id=decodeURIComponent(id)}catch{/* preserve safe literal hash */}
    window.requestAnimationFrame(()=>{
     const anchor=document.getElementById(id);
     if(anchor)anchor.scrollIntoView({block:'start'});
    });
   }else{
    window.scrollTo(0,0);
    document.querySelectorAll<HTMLElement>('.ec2-content,.ec-campusly .main,.ec-campusly .ct').forEach(node=>{node.scrollTop=0});
   }
  }
  setPending(false);
  if(timeout.current)clearTimeout(timeout.current);
  timeout.current=null;
 },[routeKey]);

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
  <div className="ec-route-progress" role="status" aria-live="polite">
   <span className="ec-route-progress-label">Loading next page</span>
   <i aria-hidden="true"/>
  </div>
 ):null;
}

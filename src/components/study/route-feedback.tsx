'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname,useSearchParams} from 'next/navigation';
import {EduCoreLoadingMark} from './edu-core-loader';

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
  <div className="ec-route-loading" role="status" aria-live="polite" aria-busy="true">
   <div className="ec-route-loading-track" aria-hidden="true"/>
   <EduCoreLoadingMark compact/>
   <span className="ec-route-loading-label">Opening your next page</span>
  </div>
 ):null;
}

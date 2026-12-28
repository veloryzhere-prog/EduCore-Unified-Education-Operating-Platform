'use client';
import {useEffect,useRef,useState} from 'react';
import {Menu} from 'lucide-react';
import {usePathname} from 'next/navigation';

// The existing checkbox controls the responsive CSS. This button supplies
// native keyboard operation, disclosure state and predictable focus handling.
export function StudentMobileDrawer(){
 const [open,setOpen]=useState(false),button=useRef<HTMLButtonElement>(null);
 const pathname=usePathname();
 useEffect(()=>{
  const checkbox=document.getElementById('ec-campusly-nav') as HTMLInputElement|null;
  const sidebar=document.getElementById('ec-student-sidebar-panel');
  if(!checkbox||!sidebar)return;
  const isMobile=window.matchMedia('(max-width:900px)');
  const focusables=()=>Array.from(sidebar.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),summary,[tabindex="0"]')).filter(item=>item.getClientRects().length>0);
  function sync(){
   const expanded=checkbox!.checked&&isMobile.matches;
   setOpen(expanded);
   if(expanded)requestAnimationFrame(()=>focusables()[0]?.focus());
   else if(isMobile.matches&&sidebar!.contains(document.activeElement))button.current?.focus();
  }
  function close(restore:boolean){checkbox!.checked=false;setOpen(false);if(restore)button.current?.focus()}
  function onKey(event:KeyboardEvent){
   if(!checkbox!.checked||!isMobile.matches)return;
   if(event.key==='Escape'){event.preventDefault();close(true);return;}
   if(event.key==='Tab'){
    const items=focusables();if(!items.length)return;
    const first=items[0],last=items[items.length-1];
    if(event.shiftKey&&(document.activeElement===first||!sidebar!.contains(document.activeElement))){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&(document.activeElement===last||!sidebar!.contains(document.activeElement))){event.preventDefault();first.focus()}
   }
  }
  function onLink(event:MouseEvent){if(event.target instanceof Element&&event.target.closest('a[href]')&&isMobile.matches)close(false)}
  function onResize(){if(!isMobile.matches)close(false)}
  checkbox.addEventListener('change',sync);document.addEventListener('keydown',onKey);sidebar.addEventListener('click',onLink);isMobile.addEventListener('change',onResize);
  checkbox.checked=false;setOpen(false);
  return()=>{checkbox.removeEventListener('change',sync);document.removeEventListener('keydown',onKey);sidebar.removeEventListener('click',onLink);isMobile.removeEventListener('change',onResize);checkbox.checked=false};
 },[pathname]);
 function toggle(){const input=document.getElementById('ec-campusly-nav') as HTMLInputElement|null;if(input){input.checked=!input.checked;input.dispatchEvent(new Event('change',{bubbles:true}));}}
 return <button ref={button} type="button" className="ib burger ec-p3-drawer-button" aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} aria-controls="ec-student-sidebar-panel" onClick={toggle}><Menu className="i" aria-hidden="true"/></button>;
}

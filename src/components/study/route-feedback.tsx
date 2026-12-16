'use client';
import {useEffect,useState} from 'react';
import {usePathname,useSearchParams} from 'next/navigation';
export function RouteFeedback(){const pathname=usePathname(),query=useSearchParams().toString();const [pending,setPending]=useState(false);
 useEffect(()=>{setPending(false)},[pathname,query]);
 useEffect(()=>{let timeout:ReturnType<typeof setTimeout>|undefined;function done(){setPending(false);if(timeout)clearTimeout(timeout)}function onClick(e:MouseEvent){if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=(e.target as Element|null)?.closest?.('a[href]') as HTMLAnchorElement|null;if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname===location.pathname&&u.search===location.search)return;setPending(true);if(timeout)clearTimeout(timeout);timeout=setTimeout(done,12000)}document.addEventListener('click',onClick,true);window.addEventListener('popstate',done);return()=>{document.removeEventListener('click',onClick,true);window.removeEventListener('popstate',done);if(timeout)clearTimeout(timeout)}},[]);
 return pending?<div className="ec-route-loading" role="status" aria-live="polite"><div className="ec-route-loading-track"/><span>Loading page…</span></div>:null}

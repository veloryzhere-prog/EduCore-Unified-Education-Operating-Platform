'use client';

import {useEffect,useRef,useState} from 'react';

type TurnstileOptions = {
  sitekey: string;
  callback: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: () => void;
  theme?: 'light' | 'dark' | 'auto';
};
declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: TurnstileOptions) => string;
      remove: (widgetId: string) => void;
    };
  }
}

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function TurnstileField({
  name='captchaToken',
  onToken
}:{
  name?: string;
  onToken?: (token:string)=>void;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const notify = useRef(onToken);
  const [token,setToken] = useState('');
  const [failed,setFailed] = useState(false);

  useEffect(()=>{notify.current=onToken},[onToken]);

  useEffect(()=>{
    if(!siteKey || !mount.current) return;
    let widgetId:string|undefined;
    let cancelled=false;
    let script:HTMLScriptElement|null=null;

    const fail=()=>{
      if(cancelled) return;
      setToken('');
      notify.current?.('');
      setFailed(true);
    };
    const render=()=>{
      if(cancelled || !mount.current || !window.turnstile || widgetId) return;
      try {
        widgetId=window.turnstile.render(mount.current,{
          sitekey:siteKey,
          theme:'light',
          callback:(value)=>{
            setToken(value);
            notify.current?.(value);
            setFailed(false);
          },
          'expired-callback':()=>{
            setToken('');
            notify.current?.('');
          },
          'error-callback':fail
        });
      } catch {
        fail();
      }
    };

    if(window.turnstile) {
      render();
    } else {
      script=document.querySelector<HTMLScriptElement>('script[data-educore-turnstile]');
      if(!script) {
        script=document.createElement('script');
        script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async=true;
        script.defer=true;
        script.dataset.educoreTurnstile='true';
        document.head.appendChild(script);
      }
      script.addEventListener('load',render);
      script.addEventListener('error',fail);
    }

    return ()=>{
      cancelled=true;
      script?.removeEventListener('load',render);
      script?.removeEventListener('error',fail);
      if(widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  },[]);

  if(!siteKey) return null;
  return <div className="ec-turnstile" aria-label="Security verification">
    <div ref={mount}/>
    {name&&<input type="hidden" name={name} value={token}/>}
    {failed&&<p role="alert">Security verification could not load. Refresh the page or use another sign-in method.</p>}
  </div>;
}

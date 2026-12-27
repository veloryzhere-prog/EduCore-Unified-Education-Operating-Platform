const INTERNAL_ORIGIN='https://educore.internal';

export function safeNextPath(value:string|null|undefined,fallback='/home'){
  if(!value||!value.startsWith('/')||value.startsWith('//')||value.includes('\\'))return fallback;
  try{
    const url=new URL(value,INTERNAL_ORIGIN);
    if(url.origin!==INTERNAL_ORIGIN)return fallback;
    if(url.pathname==='/auth'||url.pathname==='/login'||url.pathname==='/auth/callback'||url.pathname==='/auth/google'||url.pathname==='/auth/complete-profile'||url.pathname==='/auth/continue'||url.pathname==='/auth/reset'||url.pathname.startsWith('/auth/'))return fallback;
    return url.pathname+url.search+url.hash;
  }catch{return fallback}
}

export function normalizeIndianMobile(value:string){
  const compact=value.trim().replace(/[\s()-]/g,'');
  if(/^\+91[6-9]\d{9}$/.test(compact))return compact;
  if(/^91[6-9]\d{9}$/.test(compact))return '+'+compact;
  if(/^[6-9]\d{9}$/.test(compact))return '+91'+compact;
  return null;
}

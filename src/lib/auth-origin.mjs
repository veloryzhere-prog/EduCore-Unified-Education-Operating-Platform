// The two deployed EduCore hosts are trusted even when APP_ORIGIN is absent at runtime.
export const EDUCORE_ORIGIN='https://educore.veloryz.online';
export const EDUCORE_WORKER_ORIGIN='https://educore-unified-education-operating-platform.aryanrajsingh12on.workers.dev';
export function resolveAuthOrigin(requestOrigin,configured,allowLocal=false){
 function parse(value){try{const u=new URL(value);if(u.username||u.password||u.pathname!=='/'||u.search||u.hash)return null;return u;}catch{return null;}}
 const request=parse(requestOrigin),expected=parse(configured);
 if(!request)return null;
 if(request.protocol==='https:'&&!request.port){
  if([EDUCORE_ORIGIN,EDUCORE_WORKER_ORIGIN].includes(request.origin))return request.origin;
  if(expected?.protocol==='https:'&&expected.origin===request.origin)return request.origin;
 }
 if(allowLocal&&request.protocol==='http:'&&['localhost','127.0.0.1'].includes(request.hostname)&&request.port==='3000')return request.origin;
 return null;
}

// Allow browser-managed delivery endpoints only; never dispatch to arbitrary user URLs.
export function validPushEndpoint(value){
 if(typeof value!=='string'||value.length>2048)return false;
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&u.pathname.length>1&&(
 u.hostname==='fcm.googleapis.com'||u.hostname==='updates.push.services.mozilla.com'||u.hostname==='web.push.apple.com'||u.hostname.endsWith('.notify.windows.com'));}catch{return false}
}
export function validPushKeys(keys){
 return typeof keys?.p256dh==='string'&&/^[A-Za-z0-9_-]{87}$/.test(keys.p256dh)&&typeof keys?.auth==='string'&&/^[A-Za-z0-9_-]{22}$/.test(keys.auth);
}

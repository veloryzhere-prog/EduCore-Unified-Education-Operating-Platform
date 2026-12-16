// Only the configured custom origin, this project's Workers hostname, or local development.
export function resolveAuthOrigin(requestOrigin,configured,allowLocal=false){
 function parse(value){try{const u=new URL(value);if(u.username||u.password||u.pathname!=='/'||u.search||u.hash)return null;return u;}catch{return null;}}
 const request=parse(requestOrigin),expected=parse(configured);
 if(!request)return null;
 if(request.protocol==='https:'&&!request.port){
  if(expected?.protocol==='https:'&&expected.origin===request.origin)return request.origin;
  if(/^educore-unified-education-operating-platform\.[a-z0-9-]+\.workers\.dev$/.test(request.hostname))return request.origin;
 }
 if(allowLocal&&request.protocol==='http:'&&['localhost','127.0.0.1'].includes(request.hostname)&&request.port==='3000')return request.origin;
 return null;
}

/** @param {unknown} value */
export function connectPage(value){return typeof value==='string'&&/^[1-9][0-9]{0,3}$/.test(value)?Number(value):1;}
/** @param {unknown} value @param {number} max */
export function connectQuery(value,max=100){return typeof value==='string'?value.trim().slice(0,max):'';}
/** @param {{org_id:string,id:string}} batch @param {boolean} mine @param {boolean} compose */
export function boardHref(batch,mine=false,compose=false){const q=new URLSearchParams({org:batch.org_id,batch:batch.id});if(mine)q.set('mine','1');if(compose)q.set('compose','1');return '/discussions?'+q.toString()+(compose?'#new-thread':'');}
/** @param {string} value */
export function connectDate(value){const d=new Date(value);return Number.isNaN(d.getTime())?'Date unavailable':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}).format(d)+' IST';}
/** @param {{org_id:string,batch_id:string,starts_at:string,ends_at:string}} item @param {{org_id:string,id:string}[]} batches @param {number} now */
export function eligibleSession(item,batches,now){const start=Date.parse(item.starts_at),end=Date.parse(item.ends_at);return Number.isFinite(start)&&Number.isFinite(end)&&start<end&&end>now&&batches.some(b=>b.org_id===item.org_id&&b.id===item.batch_id);}

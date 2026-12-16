import {readLocal,writeLocal,enrolledIds,STORE_KEY} from './student-local';
import {productById,type Product} from './store-catalog';
export type CartLine={id:string;quantity:number};
export type OrderLine={id:string;title:string;quantity:number;price:number;category:Product['category'];physical:boolean;batchSlug?:string;href?:string};
export type Order={id:string;created:number;items:OrderLine[];subtotal:number;discount:number;total:number;coupon:string;method:'simulation';status:'simulated'};
export type StoreState={cart:CartLine[];wishlist:string[];coupon:string;orders:Order[]};
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const limit=(p:Product)=>p.physical?5:1;
const validLine=(v:unknown):v is OrderLine=>record(v)&&typeof v.id==='string'&&!!productById(v.id)&&typeof v.title==='string'&&typeof v.quantity==='number'&&Number.isInteger(v.quantity)&&v.quantity>=1&&v.quantity<=5&&typeof v.price==='number'&&Number.isSafeInteger(v.price)&&v.price>=0&&typeof v.physical==='boolean';
export function getStore():StoreState{const s:StoreState={cart:[],wishlist:[],coupon:'',orders:[]};const raw=readLocal<unknown>(STORE_KEY,null);if(!record(raw))return s;
 if(Array.isArray(raw.cart))for(const x of raw.cart){if(!record(x)||typeof x.id!=='string'||typeof x.quantity!=='number'||!Number.isFinite(x.quantity))continue;const p=productById(x.id);if(p&&!s.cart.some(y=>y.id===x.id)&&x.quantity>=1)s.cart.push({id:p.id,quantity:Math.min(limit(p),Math.floor(x.quantity))})}
 if(Array.isArray(raw.wishlist))s.wishlist=[...new Set(raw.wishlist.filter((x):x is string=>typeof x==='string'&&!!productById(x)))];
 if(raw.coupon==='STUDY10')s.coupon='STUDY10';
 if(Array.isArray(raw.orders))s.orders=raw.orders.filter((o):o is Order=>record(o)&&typeof o.id==='string'&&/^EC-[a-zA-Z0-9-]+$/.test(o.id)&&typeof o.created==='number'&&Number.isFinite(o.created)&&Array.isArray(o.items)&&o.items.length>0&&o.items.every(validLine)&&typeof o.subtotal==='number'&&Number.isSafeInteger(o.subtotal)&&typeof o.discount==='number'&&Number.isSafeInteger(o.discount)&&typeof o.total==='number'&&Number.isSafeInteger(o.total)&&o.subtotal>=0&&o.discount>=0&&o.total===o.subtotal-o.discount&&o.method==='simulation'&&o.status==='simulated').slice(0,200);return s}
const save=(s:StoreState)=>writeLocal(STORE_KEY,s);
export function owned(p:Product,s=getStore()){return !p.physical&&(s.orders.some(o=>o.items.some(i=>i.id===p.id))||!!p.batchSlug&&enrolledIds().includes(p.batchSlug))}
export function setQuantity(id:string,quantity:number){const p=productById(id),s=getStore();if(!p||!Number.isInteger(quantity)||quantity<0||quantity>limit(p)||(quantity>0&&owned(p,s)))return false;s.cart=s.cart.filter(x=>x.id!==id);if(quantity)s.cart.push({id,quantity});return save(s)}
export function addCart(id:string){const p=productById(id),s=getStore();if(!p||owned(p,s))return false;const q=s.cart.find(x=>x.id===id)?.quantity||0;return setQuantity(id,Math.min(limit(p),q+1))}
export function toggleWishlist(id:string){if(!productById(id))return false;const s=getStore();s.wishlist=s.wishlist.includes(id)?s.wishlist.filter(x=>x!==id):[...s.wishlist,id];return save(s)}
export function applyCoupon(code:string){const c=code.trim().toUpperCase();if(c!==''&&c!=='STUDY10')return false;const s=getStore();s.coupon=c;return save(s)}
export function quote(s:StoreState){const items=s.cart.flatMap(l=>{const p=productById(l.id);return p?[{id:p.id,title:p.title,quantity:l.quantity,price:p.price,category:p.category,physical:p.physical,batchSlug:p.batchSlug,href:p.href}]:[]});const subtotal=items.reduce((n,l)=>n+l.price*l.quantity,0),discount=s.coupon==='STUDY10'?Math.floor(subtotal/10):0;return {items,subtotal,discount,total:subtotal-discount}}
export function purchase():Order|null{const s=getStore();if(!s.cart.length||s.cart.some(l=>{const p=productById(l.id);return !p||owned(p,s)}))return null;const q=quote(s);if(!q.items.length)return null;const o:Order={...q,id:'EC-'+crypto.randomUUID(),created:Date.now(),coupon:s.coupon,method:'simulation',status:'simulated'};return save({...s,cart:[],coupon:'',orders:[o,...s.orders].slice(0,200)})?o:null}

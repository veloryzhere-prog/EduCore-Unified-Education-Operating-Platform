import {beforeEach,describe,expect,it,vi} from 'vitest';
import {getStore,addCart,setQuantity,toggleWishlist,applyCoupon,quote,purchase,owned} from '../src/lib/store-local';
import {productById,products} from '../src/lib/store-catalog';
import {enrolledIds,STORE_KEY} from '../src/lib/student-local';
let memory:Map<string,string>;
beforeEach(()=>{memory=new Map();vi.stubGlobal('localStorage',{getItem:(k:string)=>memory.get(k)??null,setItem:(k:string,v:string)=>memory.set(k,v)})});
describe('academic store simulation',()=>{
it('has unique products and integer paise prices',()=>{expect(new Set(products.map(p=>p.id)).size).toBe(products.length);expect(products.every(p=>Number.isSafeInteger(p.price)&&p.price>=0)).toBe(true)});
it('persists cart and wishlist, validates products and caps units',()=>{expect(addCart('unknown')).toBe(false);expect(addCart('physics-module')).toBe(true);expect(setQuantity('physics-module',5)).toBe(true);expect(setQuantity('physics-module',6)).toBe(false);expect(addCart('jee-tests')).toBe(true);expect(setQuantity('jee-tests',2)).toBe(false);expect(toggleWishlist('physics-module')).toBe(true);expect(getStore().wishlist).toEqual(['physics-module']);expect(getStore().cart).toHaveLength(2)});
it('applies coupon and snapshots order, clears cart and rejects repeat purchase',()=>{addCart('physics-module');expect(applyCoupon('invalid')).toBe(false);expect(applyCoupon(' study10 ')).toBe(true);expect(quote(getStore()).total).toBe(44910);const o=purchase();expect(o?.status).toBe('simulated');expect(o?.items[0].title).toBe('Mechanics Practice Module');expect(getStore().orders[0]).toEqual(o);expect(getStore().cart).toHaveLength(0);expect(purchase()).toBeNull()});
it('purchased demo batch becomes available in My Batches and cannot be repurchased',()=>{addCart('demo-jee-2027');expect(purchase()).not.toBeNull();expect(enrolledIds()).toContain('demo-jee-2027');expect(owned(productById('demo-jee-2027')!)).toBe(true);expect(addCart('demo-jee-2027')).toBe(false)});
it('handles malformed storage and failed persistence without a false receipt',()=>{memory.set(STORE_KEY,JSON.stringify({cart:[{id:'unknown',quantity:1}],orders:[null],wishlist:['bogus']}));expect(getStore().cart).toEqual([]);addCart('physics-module');vi.stubGlobal('localStorage',{getItem:(k:string)=>memory.get(k)??null,setItem:()=>{throw Error('quota')}});expect(purchase()).toBeNull();expect(getStore().cart).toHaveLength(1)});
});

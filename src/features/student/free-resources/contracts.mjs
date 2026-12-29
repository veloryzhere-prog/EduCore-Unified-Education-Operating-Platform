export const classLevels=Object.freeze(Array.from({length:12},(_,i)=>i+1));
export const resourceSections=Object.freeze([
 {id:'ncert',label:'NCERT Solutions',copy:'Chapter-by-chapter textbook explanations.',tone:'lavender'},
 {id:'notes',label:'Free Notes',copy:'Clear, subject-wise study material.',tone:'sunshine'},
 {id:'questions',label:'Question Practice',copy:'Practice by subject and chapter.',tone:'mint'},
 {id:'formulas',label:'Formula Sheets',copy:'Key concepts and formulas at a glance.',tone:'lavender'},
 {id:'revision',label:'Revision',copy:'Review important topics at your pace.',tone:'sunshine'},
 {id:'pyqs',label:'Previous-year Resources',copy:'Explore released previous-year material.',tone:'mint'},
 {id:'sample-papers',label:'Sample Papers',copy:'Prepare with published sample papers.',tone:'lavender'},
 {id:'videos',label:'Video Lessons',copy:'Watch published educational videos.',tone:'sunshine'}
]);
/** @param {unknown} value */
export function parseClass(value){if(typeof value==='number'&&Number.isInteger(value)&&classLevels.includes(value))return value;if(typeof value==='string'&&/^(?:[1-9]|1[0-2])$/.test(value))return Number(value);return null;}
/** @param {unknown} value */
export function parseSection(value){return typeof value==='string'&&resourceSections.some(s=>s.id===value)?value:null;}
/** @param {unknown} value */
export function safeResourceUrl(value){if(typeof value!=='string'||value.length>2000)return null;try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.includes('.')?u.href:null;}catch{return null;}}
/** @param {unknown} value */
export function isResourceId(value){return typeof value==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);}
/** @param {unknown} value @param {number} cap */
export function cleanFilter(value,cap){return typeof value==='string'?value.trim().slice(0,cap):'';}

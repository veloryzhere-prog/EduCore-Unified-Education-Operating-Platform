// Browser-only demo state. No authentication or actual enrollment privileges.
export const STUDENT_KEYS={enrollments:'educore-demo-batches',batch:'educore:active-batch:v1',progress:'educore:lecture-progress:v1',bookmarks:'educore:lecture-bookmarks:v1',recent:'educore:recent-lecture:v1'} as const;
export function readLocal<T>(key:string,fallback:T):T{try{const v=localStorage.getItem(key);return v===null?fallback:JSON.parse(v)??fallback}catch{return fallback}}
export function writeLocal(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
export function enrolledIds():string[]{const v=readLocal<unknown>(STUDENT_KEYS.enrollments,[]);return Array.isArray(v)?v.filter((x):x is string=>typeof x==='string'):[]}

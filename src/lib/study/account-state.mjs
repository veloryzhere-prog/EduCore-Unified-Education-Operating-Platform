import {requiresMfa} from '../workspaces.mjs';
/** Student-facing disclosure only; RLS and server role checks remain authoritative.
 * @template {{id:string,roles:string[]}} T @param {T[]} organizations @param {string|null|undefined} aal */
export function studentOrganizations(organizations,aal){
 return organizations.filter(org=>org.roles.includes('student')&&(!requiresMfa(org.roles)||aal==='aal2'));
}
/** @template {{org_id:string,batch_id:string}} T @param {T[]} rows @param {{org_id:string,batch_id:string}[]} enrollments */
export function enrolledRows(rows,enrollments){
 const allowed=new Set(enrollments.map(row=>row.org_id+':'+row.batch_id));
 return rows.filter(row=>allowed.has(row.org_id+':'+row.batch_id));
}
/** @param {{sources?:{courses:boolean,classes:boolean,tasks:boolean,progress:boolean},unavailable:boolean}|null} data @param {'courses'|'classes'|'tasks'|'progress'} source */
export function accountSourceReady(data,source){return !!data&&(data.sources?.[source]??!data.unavailable);}

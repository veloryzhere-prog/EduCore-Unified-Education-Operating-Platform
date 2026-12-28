// The four user-facing OSes; legacy AI and commerce routes remain capabilities.
import {allowedWorkspace,requiresMfa} from './workspaces.mjs';
export const primaryOS=Object.freeze(['student','teacher','parent','admin']);
export const academicRoles=Object.freeze(['owner','admin','teacher','student']);
export const osNames=Object.freeze({student:'Student OS',teacher:'Teacher OS',parent:'Parent OS',admin:'Institute Admin OS'});
export function workspaceHref(role,org){
 if(!primaryOS.includes(role)&&role!=='commerce')throw new Error('Unknown workspace');
 return role==='student'?'/home':'/'+role+(org?'?org='+encodeURIComponent(org):'');
}
export function availableOS(roles){
 return primaryOS.filter(role=>allowedWorkspace(role,roles));
}
/** @param {{id:string,roles:string[]}[]} organizations @param {string|null|undefined} aal */
export function workspaceEntries(organizations,aal){
 return organizations.flatMap(org=>availableOS(org.roles).map(role=>({role,org:org.id,href:workspaceHref(role,org.id),verificationRequired:requiresMfa(org.roles)&&aal!=='aal2'})));
}
/** @param {{id:string,roles:string[]}[]} organizations @param {string|undefined} requested */
export function academicOrganization(organizations,requested){
 return organizations.find(o=>(requested===undefined||o.id===requested)&&o.roles.some(r=>academicRoles.includes(r)));
}
/** @template {{id:string,title:string,status:string}} T @param {{roles:string[],assigned:string[],enrolled:string[],batches:T[]}} input */
export function academicBatchScope({roles,assigned,enrolled,batches}){
 const admin=roles.includes('owner')||roles.includes('admin');
 const teaches=new Set(roles.includes('teacher')?assigned:[]);
 const studies=new Set(roles.includes('student')?enrolled:[]);
 return batches.filter(b=>admin||teaches.has(b.id)||(studies.has(b.id)&&b.status==='active')).map(b=>({...b,canManage:admin||teaches.has(b.id),canStudy:studies.has(b.id)}));
}
/** @template {{id:string}} T @param {T[]} batches @param {string|undefined} requested */
export function selectAcademicBatch(batches,requested){
 return requested===undefined?batches[0]:batches.find(b=>b.id===requested);
}
export function academicHome(roles,canManage,org){
 return workspaceHref(roles.includes('owner')||roles.includes('admin')?'admin':roles.includes('teacher')&&(canManage||!roles.includes('student'))?'teacher':'student',org);
}
export function scopedLink(path,org,batch){
 const [base,hash]=path.split('#');
 const query=new URLSearchParams({org});
 if(batch)query.set('batch',batch);
 return base+'?'+query.toString()+(hash?'#'+hash:'');
}

/** Keep explicit deep links. A default staff/guardian sign-in opens role selection.
 * @param {string} next @param {{roles:string[]}[]} organizations */
export function defaultSignInDestination(next,organizations){
 return next==='/home'&&organizations.some(org=>org.roles.some(role=>['owner','admin','teacher','parent','finance'].includes(role)))?'/workspaces':next;
}

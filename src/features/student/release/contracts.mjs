import {parseClass} from '../free-resources/contracts.mjs';
import {resolveStudentShellRoute} from '../shell/route-manifest.mjs';
/** @param {{roles:string[]}[]} organizations */
export function independentLearner(organizations){return !organizations.some(o=>o.roles.some(r=>r!=='student'));}
/** @param {{roles:string[]}[]} organizations @param {string} destination */
export function onboardingApplies(organizations,destination){return independentLearner(organizations)&&!!resolveStudentShellRoute(destination)&&!/^\/(account\/security|security)(?:[/?#]|$)/.test(destination);}
/** @param {unknown} level @param {boolean} failed */
export function classState(level,failed){return failed?'unavailable':parseClass(level)?'ready':'required';}
/** @param {unknown} email */
export function validRegistrationEmail(email){return typeof email==='string'&&email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);}
/** @param {string} destination */
export function onboardingHref(destination){return '/auth/complete-profile?next='+encodeURIComponent(destination);}

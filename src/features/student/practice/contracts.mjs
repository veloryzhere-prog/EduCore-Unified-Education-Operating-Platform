export const practiceModes=Object.freeze(['bank','dpp','saved','mistakes','flashcards']);
export const difficulties=Object.freeze(['foundation','standard','challenge']);
/** @param {unknown} value */
export function practiceMode(value){return typeof value==='string'&&practiceModes.includes(value)?value:'bank';}
/** @param {unknown} value */
export function practiceOption(value){return typeof value==='string'&&/^[0-3]$/.test(value)?Number(value):null;}
/** @param {unknown} value */
export function practiceDifficulty(value){return typeof value==='string'&&difficulties.includes(value)?value:'';}
/** @param {Date} date */
export function practiceDate(date){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);}
export const practicePaths=Object.freeze({bank:'/question-bank',dpp:'/dpp',saved:'/saved-questions',mistakes:'/mistakes',flashcards:'/flashcards'});

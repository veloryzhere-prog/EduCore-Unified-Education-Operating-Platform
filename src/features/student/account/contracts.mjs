/** @param {unknown} value */
export function accountPage(value){return typeof value==='string'&&/^[1-9][0-9]{0,3}$/.test(value)?Number(value):1;}
/** @param {number|null} numerator @param {number|null} denominator */
export function percent(numerator,denominator){return typeof numerator==='number'&&typeof denominator==='number'&&Number.isFinite(numerator)&&Number.isFinite(denominator)&&denominator>0&&numerator>=0&&numerator<=denominator?Math.round(numerator/denominator*100):null;}
/** @param {number|null} count @param {number} target */
export function milestone(count,target){return count===null?'Unavailable':count>=target?'Completed':'In progress';}
/** @param {string} section @param {number|null} level @param {string} [item] */
export function resourceHref(section,level,item){const q=new URLSearchParams({section});if(level)q.set('class',String(level));if(item)q.set('item',item);return '/my-batches/free-resources?'+q.toString();}

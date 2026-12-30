export const favoriteKinds=Object.freeze(['course','batch','enrolled','free-batch','note','resource','practice']);
/** @param {unknown} kind @param {unknown} id */
export function validFavorite(kind,id){return typeof kind==='string'&&favoriteKinds.includes(kind)&&typeof id==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);}
export const favoriteFilters=Object.freeze(['all','courses','notes','resources','practice']);
/** @param {unknown} value */
export function favoriteFilter(value){return typeof value==='string'&&favoriteFilters.includes(value)?value:'all';}
/** @param {string} kind @param {string} [resourceKind] */
export function favoriteCategory(kind,resourceKind){return ['course','batch','enrolled','free-batch'].includes(kind)?'courses':kind==='note'||(kind==='resource'&&resourceKind==='notes')?'notes':kind==='practice'?'practice':'resources';}

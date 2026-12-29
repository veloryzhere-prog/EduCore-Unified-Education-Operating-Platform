// Shared presentation rules only; the exam service remains authoritative.
export const examStatuses=['Available now','In progress','Time elapsed','Upcoming','Attempted','Closed','Unavailable'];
/** @param {{submitted_at?:string|null,deadline?:string|null}} attempt @param {number} now */
export function attemptStatus(attempt,now){
 if(attempt.submitted_at)return 'Submitted';
 const deadline=Date.parse(attempt.deadline||'');
 return !Number.isFinite(deadline)?'Unavailable':deadline<=now?'Time elapsed':'In progress';
}
/** @param {{opens_at:string,closes_at:string}} exam @param {{submitted_at?:string|null,deadline?:string|null}|null|undefined} attempt @param {number} now */
export function examStatus(exam,attempt,now){
 if(attempt){const status=attemptStatus(attempt,now);return status==='Submitted'?'Attempted':status;}
 const opens=Date.parse(exam.opens_at),closes=Date.parse(exam.closes_at);
 if(!Number.isFinite(opens)||!Number.isFinite(closes)||closes<=opens)return 'Unavailable';
 return closes<=now?'Closed':opens>now?'Upcoming':'Available now';
}
/** @param {{submitted_at?:string|null,score?:number|null,max_score?:number|null}} attempt */
export function scoredAttempt(attempt){
 return !!attempt.submitted_at&&typeof attempt.score==='number'&&Number.isFinite(attempt.score)&&typeof attempt.max_score==='number'&&Number.isFinite(attempt.max_score)&&attempt.max_score>0;
}
/** @param {{submitted_at?:string|null,score?:number|null,max_score?:number|null}[]} attempts */
export function averageScore(attempts){
 const scored=attempts.filter(scoredAttempt);
 return scored.length?Math.round(scored.reduce((sum,a)=>sum+100*Number(a.score)/Number(a.max_score),0)/scored.length):null;
}
/** @param {string} status @param {string} query @param {boolean} preview @param {string} previewState */
export function historyHref(status,query,preview=false,previewState='empty'){
 const params=new URLSearchParams();
 if(preview&&previewState!=='empty')params.set('state',previewState);
 if(status&&status!=='All attempts')params.set('status',status);
 if(query.trim())params.set('q',query.trim().slice(0,100));
 return (preview?'/qa/test-history':'/test-history')+(params.size?'?'+params.toString():'');
}

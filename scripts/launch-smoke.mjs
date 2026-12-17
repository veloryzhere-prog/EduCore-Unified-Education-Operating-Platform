// Bounded smoke/load check. Never targets production by default.
import {performance} from 'node:perf_hooks';
const base=new URL(process.env.EDUCORE_TEST_ORIGIN||'http://127.0.0.1:3000');
if(!['127.0.0.1','localhost'].includes(base.hostname)&&process.env.EDUCORE_ALLOW_STAGING_LOAD!=='1')throw Error('Use an isolated staging origin, not production.');
const results=[];const paths=['/home','/study','/api/health','/auth'];
for(let round=0;round<5;round++)await Promise.all(Array.from({length:8},async(_,i)=>{
 const start=performance.now();try{const r=await fetch(new URL(paths[i%paths.length],base),{signal:AbortSignal.timeout(10000),redirect:'error'});await r.arrayBuffer();results.push({ok:r.ok,ms:performance.now()-start});}catch{results.push({ok:false,ms:performance.now()-start})}
}));
const sorted=results.map(r=>r.ms).sort((a,b)=>a-b);const output={requests:results.length,concurrency:8,errors:results.filter(r=>!r.ok).length,p50_ms:Math.round(sorted[Math.floor(sorted.length*.5)]),p95_ms:Math.round(sorted[Math.ceil(sorted.length*.95)-1])};console.log(JSON.stringify(output));if(output.errors)process.exit(1);

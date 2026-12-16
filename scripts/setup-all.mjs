// Deterministic installation from reviewed exact top-level pins; never upgrade the manifest automatically.
import {spawnSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
const p=JSON.parse(readFileSync('package.json','utf8'));
if(p.name!=='educore')throw Error('Run from EduCore repository root');
for(const [name,version] of Object.entries({...p.dependencies,...p.devDependencies}))if(!/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(version))throw Error('Unpinned package: '+name);
const npm=process.platform==='win32'?'npm.cmd':'npm';
function run(args){const r=spawnSync(npm,args,{stdio:'inherit',shell:process.platform==='win32'});if(r.error||r.status!==0)throw Error('Failed: npm '+args.join(' '));}
run(existsSync('package-lock.json')?['ci','--no-audit','--no-fund']:['install','--no-audit','--no-fund']);
run(['run','verify:packages']);run(['run','verify']);run(['run','test:unit']);run(['run','cf:build']);
console.log('Dependencies and Cloudflare build verified. Review and commit generated lockfile if new. Browser and configured-provider tests are separate.');

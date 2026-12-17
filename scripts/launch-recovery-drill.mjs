// Isolated staging only. PostgreSQL client utilities must be installed. Does not export live student data.
import {spawnSync} from 'node:child_process';
import {mkdirSync,existsSync,chmodSync} from 'node:fs';
import {resolve} from 'node:path';
const {EDUCORE_DRILL_SOURCE,EDUCORE_DRILL_TARGET,EDUCORE_DRILL_CONFIRM,EDUCORE_DRILL_DIR}=process.env;
if(EDUCORE_DRILL_CONFIRM!=='SYNTHETIC_STAGING_ONLY'||!EDUCORE_DRILL_SOURCE||!EDUCORE_DRILL_TARGET||!EDUCORE_DRILL_DIR)throw Error('Requires two isolated synthetic staging databases and explicit confirmation.');
const src=new URL(EDUCORE_DRILL_SOURCE),dst=new URL(EDUCORE_DRILL_TARGET);
if(!['postgres:','postgresql:'].includes(src.protocol)||!['postgres:','postgresql:'].includes(dst.protocol)||src.host===dst.host)throw Error('Separate database hosts required; never point at production.');
const directory=resolve(EDUCORE_DRILL_DIR);if(existsSync(directory))throw Error('Use a new restricted directory.');
mkdirSync(directory,{mode:0o700});chmodSync(directory,0o700);
const file=resolve(directory,'educore-public.dump');
function run(binary,args,url){const {hostname,port,username,password,pathname,searchParams}=new URL(url);const {status,error}=spawnSync(binary,args,{env:{...process.env,PGHOST:hostname,PGPORT:port||'5432',PGUSER:decodeURIComponent(username),PGPASSWORD:decodeURIComponent(password),PGDATABASE:pathname.slice(1),PGSSLMODE:searchParams.get('sslmode')||'require'},stdio:'inherit'});if(error||status!==0)throw Error(binary+' failed; inspect staging only.')}
run('pg_dump',['--format=custom','--schema=public','--no-owner','--no-acl','--file',file],EDUCORE_DRILL_SOURCE);
chmodSync(file,0o600);
// Target must be empty and pre-provisioned with auth/storage and custom roles; no --clean or drop operations.
run('pg_restore',['--exit-on-error','--single-transaction','--no-owner','--no-acl','--dbname',decodeURIComponent(dst.pathname.slice(1)),file],EDUCORE_DRILL_TARGET);
console.log('Public-schema drill finished. Validate grants, RLS, dependent schemas and application flows separately. Securely remove the restricted synthetic archive when finished.');

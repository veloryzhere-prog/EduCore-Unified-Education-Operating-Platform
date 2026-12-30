import test from 'node:test';
import assert from 'node:assert/strict';
import {EDUCORE_ORIGIN,EDUCORE_WORKER_ORIGIN,resolveAuthOrigin} from '../src/lib/auth-origin.mjs';
test('custom domain and exact Workers host remain trusted with missing or stale configuration',()=>{
 for(const host of [EDUCORE_ORIGIN,EDUCORE_WORKER_ORIGIN]){
  assert.equal(resolveAuthOrigin(host,undefined),host);
  assert.equal(resolveAuthOrigin(host,EDUCORE_WORKER_ORIGIN),host);
 }
});
test('auth redirects reject unrelated hosts, spoofed lookalikes and insecure production URLs',()=>{
 for(const host of ['https://educore.veloryz.online.evil.example','https://educore-unified-education-operating-platform.attacker.workers.dev','http://educore.veloryz.online','https://educore.veloryz.online:444','https://evil.example','https://x@educore.veloryz.online','https://educore.veloryz.online/path','https://educore.veloryz.online?foo=bar']){
  assert.equal(resolveAuthOrigin(host,EDUCORE_WORKER_ORIGIN),null);
 }
 assert.equal(resolveAuthOrigin('http://localhost:3000',undefined),null);
 assert.equal(resolveAuthOrigin('http://localhost:3000',undefined,true),'http://localhost:3000');
});

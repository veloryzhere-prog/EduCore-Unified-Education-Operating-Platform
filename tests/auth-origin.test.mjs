import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveAuthOrigin,EDUCORE_WORKER_ORIGIN} from '../src/lib/auth-origin.mjs';
const worker=EDUCORE_WORKER_ORIGIN;
test('dedicated worker works despite stale localhost origin',()=>assert.equal(resolveAuthOrigin(worker,'http://localhost:3000'),worker));
test('configured custom host works',()=>assert.equal(resolveAuthOrigin('https://example.edu','https://example.edu'),'https://example.edu'));
test('arbitrary host, lookalike, HTTP and nonstandard port denied',()=>{for(const origin of ['https://evil.example','https://educore-unified-education-operating-platform.example.workers.dev','https://educore-unified-education-operating-platform.example.workers.dev.evil.example','http://educore-unified-education-operating-platform.example.workers.dev','https://educore-unified-education-operating-platform.example.workers.dev:1234'])assert.equal(resolveAuthOrigin(origin,'https://example.edu'),null)});
test('localhost development only',()=>{assert.equal(resolveAuthOrigin('http://localhost:3000','',true),'http://localhost:3000');assert.equal(resolveAuthOrigin('http://localhost:3000','',false),null)});
test('invalid path, credentials and query denied',()=>{for(const origin of ['https://example.edu/a','https://a@example.edu','https://example.edu/?a=b'])assert.equal(resolveAuthOrigin(origin,'https://example.edu'),null)});

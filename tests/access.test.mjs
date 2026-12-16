import test from 'node:test';
import assert from 'node:assert/strict';
import {allowedWorkspace,requiresMfa,workspaces} from '../src/lib/workspaces.mjs';
test('six OS registry',()=>assert.equal(Object.keys(workspaces).length,6));
test('student cannot open privileged workspaces',()=>{for(const name of ['admin','teacher','commerce','parent'])assert.equal(allowedWorkspace(name,['student']),false)});
test('finance may open commerce but not administration',()=>{assert.equal(allowedWorkspace('commerce',['finance']),true);assert.equal(allowedWorkspace('admin',['finance']),false)});
test('no roles and invalid paths fail closed',()=>{assert.equal(allowedWorkspace('student',[]),false);assert.equal(allowedWorkspace('__proto__',['owner']),false)});
test('privileged users require MFA',()=>{for(const role of ['owner','admin','teacher','finance','support','moderator'])assert.equal(requiresMfa([role]),true);assert.equal(requiresMfa(['student']),false)});

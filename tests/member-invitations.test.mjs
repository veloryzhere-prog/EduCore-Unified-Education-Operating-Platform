import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('member invitations use the Supabase Auth Admin API only on the trusted server',()=>{
 const helper=read('src/lib/supabase/admin.ts');
 const actions=read('src/app/admin/actions.ts');
 const invite=actions.slice(actions.indexOf('export async function inviteMember'),actions.indexOf('export async function grantMemberRole'));
 assert.ok(helper.startsWith("import 'server-only'"));
 assert.ok(helper.includes('SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY'));
 assert.ok(!helper.includes('NEXT_PUBLIC_SUPABASE_SECRET_KEY')&&!helper.includes('NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY'));
 assert.ok(invite.includes('ownerContext(form)'));
 assert.ok(invite.includes('supabaseAdminClient()'));
 assert.ok(invite.includes('admin.auth.admin.inviteUserByEmail'));
 assert.ok(invite.includes("new URL('/home?notice=invite-accepted',appOrigin())"));
 assert.ok(invite.includes("value(form,'email').toLowerCase()")&&invite.includes('email.length>254'));
 assert.ok(!invite.includes("from('ec_memberships')")&&!invite.includes("from('ec_roles')")&&!invite.includes('ec_grant_member_role'));
 assert.ok(actions.includes("ctx.aal!=='aal2'")&&actions.includes("o.roles.includes('owner')"));
});

test('an invitation does not grant a role and the UI requires a separate verified grant',()=>{
 const page=read('src/app/admin/page.tsx');
 const invite=page.slice(page.indexOf('Send account invitation')-1200,page.indexOf('Grant approved access'));
 assert.ok(page.includes('action={inviteMember}'));
 assert.ok(page.includes('isOwner&&'));
 assert.ok(page.includes('does not create an institution membership or assign a role'));
 assert.ok(page.includes('Invite email address')&&page.includes('Owner roles cannot be assigned'));
 assert.ok(page.includes('verify the person’s Auth user ID and grant the approved role'));
 assert.ok(invite.includes('type="email"'));
});

test('invitation acceptance uses the SSR token-hash callback and an allowed origin',()=>{
 const callback=read('src/app/auth/callback/route.ts');
 const config=read('src/lib/supabase/config.ts');
 const setup=read('docs/SETUP.md');
 const env=read('.env.example');
 assert.ok(callback.includes("'invite'")&&callback.includes('verifyOtp({token_hash:tokenHash,type:emailType})'));
 assert.ok(callback.includes("response.headers.set('Location','/auth/continue?next='+encodeURIComponent(next))"));
 assert.ok(config.includes('function appOrigin()')&&config.includes('APP_ORIGIN'));
 assert.ok(setup.includes('SUPABASE_SECRET_KEY')&&setup.includes('Invite user')&&setup.includes('email template'));
 assert.ok(setup.includes('/auth/callback?token_hash=')&&setup.includes('type=invite'));
 assert.ok(setup.includes('does **not** create an organization membership or grant a role'));
 assert.ok(env.includes('SUPABASE_SECRET_KEY='));
});

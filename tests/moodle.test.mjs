import test from 'node:test';
import assert from 'node:assert/strict';
import {moodleEndpoint,moodleCall,getMoodleOverview,getMoodleCourseOutline,REQUIRED_FUNCTIONS} from '../src/lib/moodle/client.mjs';
const config={base:'https://moodle.example.edu',token:'test-token'};
function fixture(includeAll=true){
 const calls=[];
 const request=async (url,options)=>{
  const p=options.body;calls.push({url,options,params:Object.fromEntries(p.entries())});
  const fn=p.get('wsfunction');
  if(fn==='core_webservice_get_site_info')return Response.json({sitename:'Test LMS',release:'5.3',userid:42,functions:(includeAll?REQUIRED_FUNCTIONS:REQUIRED_FUNCTIONS.slice(0,1)).map(name=>({name})),username:'private',userprivateaccesskey:'private'});
  if(fn==='core_enrol_get_users_courses')return Response.json([{id:1,fullname:'Site home'},{id:9,fullname:'Physics',shortname:'PHY',visible:1,summary:'private'}]);
  if(fn==='core_course_get_contents')return Response.json([{id:4,name:'Chapter 1',modules:[{id:6,name:'Quiz',modname:'quiz',contents:[{fileurl:'private'}]}]}]);
  throw Error('Unexpected call');
 };
 return {calls,request};
}
test('REST endpoint requires HTTPS; preserves subdirectory',()=>{assert.equal(moodleEndpoint('https://example.edu/lms/'),'https://example.edu/lms/webservice/rest/server.php');for(const url of ['http://example.edu','https://u:p@example.edu','https://example.edu/?token=x','https://example.edu:8443'])assert.throws(()=>moodleEndpoint(url))});
test('only approved functions, POST token and no redirects',async()=>{const f=fixture();const data=await getMoodleOverview(config,f.request);assert.equal(data.courses.length,1);assert.equal(data.courses[0].id,9);assert.equal(f.calls[1].params.userid,'42');assert.equal(f.calls[1].params.returnusercount,'0');for(const call of f.calls){assert.equal(call.options.method,'POST');assert.equal(call.options.redirect,'error');assert.equal(call.params.wstoken,'test-token');assert.ok(!call.url.includes('test-token'));}assert.ok(!JSON.stringify(data).includes('private'));await assert.rejects(moodleCall(config,'core_user_delete_users',{},f.request));await assert.rejects(moodleCall(config,'core_webservice_get_site_info',{wstoken:'override'},f.request))});
test('missing required service functions prevents catalog reads',async()=>{const f=fixture(false);const data=await getMoodleOverview(config,f.request);assert.equal(f.calls.length,1);assert.equal(data.missing.length,2);assert.equal(data.courses.length,0)});
test('course outline scope checked before requesting content',async()=>{const f=fixture();await assert.rejects(getMoodleCourseOutline(config,999,f.request),/course_not_in_service_scope/);assert.equal(f.calls.length,2);const result=await getMoodleCourseOutline(config,9,f.request);assert.equal(result[0].modules[0].type,'quiz');assert.equal(f.calls.at(-1).params['options[0][name]'],'excludecontents');assert.ok(!JSON.stringify(result).includes('private'))});
test('Moodle exceptions with HTTP 200 fail closed',async()=>{await assert.rejects(moodleCall(config,'core_webservice_get_site_info',{},async()=>Response.json({exception:'webservice_access_exception',errorcode:'accessexception'})),/moodle_service_error/)});

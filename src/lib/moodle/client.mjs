// Server-side Moodle REST transport. Never import from a client component.
export const REQUIRED_FUNCTIONS=Object.freeze(['core_webservice_get_site_info','core_enrol_get_users_courses','core_course_get_contents']);
const allowed=new Set(REQUIRED_FUNCTIONS);
export function moodleEndpoint(base){
 const u=new URL(base);
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.port||u.hostname==='localhost')throw Error('invalid_moodle_url');
 return u.origin+u.pathname.replace(/\/+$/,'')+'/webservice/rest/server.php';
}
export async function moodleCall(config,fn,params={},request=fetch){
 if(!allowed.has(fn))throw Error('unsupported_moodle_function');
 if(!config.token||typeof config.token!=='string')throw Error('moodle_not_configured');
 const body=new URLSearchParams({wstoken:config.token,wsfunction:fn,moodlewsrestformat:'json'});
 for(const [key,value] of Object.entries(params)){
  if(['wstoken','wsfunction','moodlewsrestformat'].includes(key))throw Error('reserved_parameter');
  body.set(key,String(value));
 }
 const res=await request(moodleEndpoint(config.base),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','Accept':'application/json'},body,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000)});
 if(!res.ok)throw Error('moodle_http_error');
 const data=await res.json();
 if(!data||typeof data!=='object'||data.exception||data.errorcode)throw Error('moodle_service_error');
 return data;
}
function clean(value,max=200){return typeof value==='string'?value.slice(0,max):'';}
/** @typedef {{id:number,name:string,shortname:string,visible:boolean}} MoodleCourse */
/** @typedef {{site:string,release:string,missing:readonly string[],courses:MoodleCourse[]}} MoodleOverview */
/** @typedef {{id:number,name:string,type:string}} MoodleModule */
/** @typedef {{id:number,name:string,modules:MoodleModule[]}} MoodleSection */
/** @param {{base:string,token:string}} config @param {typeof fetch} [request] @returns {Promise<MoodleOverview>} */
export async function getMoodleOverview(config,request=fetch){
 const info=await moodleCall(config,'core_webservice_get_site_info',{},request);
 if(!Number.isSafeInteger(info.userid)||info.userid<=0||!Array.isArray(info.functions))throw Error('invalid_moodle_site_info');
 const functions=new Set(info.functions.map(f=>f?.name));
 const missing=REQUIRED_FUNCTIONS.filter(fn=>!functions.has(fn));
 const summary={site:clean(info.sitename),release:clean(info.release),missing,courses:[]};
 if(missing.length)return summary;
 const courses=await moodleCall(config,'core_enrol_get_users_courses',{userid:info.userid,returnusercount:0},request);
 if(!Array.isArray(courses))throw Error('invalid_moodle_courses');
 return {...summary,courses:courses.filter(c=>Number.isSafeInteger(c?.id)&&c.id>1).slice(0,200).map(c=>({id:c.id,name:clean(c.fullname),shortname:clean(c.shortname),visible:c.visible===1||c.visible===true}))};
}
/** @param {{base:string,token:string}} config @param {number} courseId @param {typeof fetch} [request] @returns {Promise<MoodleSection[]>} */
export async function getMoodleCourseOutline(config,courseId,request=fetch){
 if(!Number.isSafeInteger(courseId)||courseId<=1)throw Error('invalid_course_id');
 const overview=await getMoodleOverview(config,request);
 if(overview.missing.length||!overview.courses.some(c=>c.id===courseId))throw Error('course_not_in_service_scope');
 const sections=await moodleCall(config,'core_course_get_contents',{courseid:courseId,'options[0][name]':'excludecontents','options[0][value]':'1'},request);
 if(!Array.isArray(sections))throw Error('invalid_course_contents');
 return sections.filter(s=>Number.isSafeInteger(s?.id)).slice(0,100).map(s=>({id:s.id,name:clean(s.name),modules:Array.isArray(s.modules)?s.modules.filter(m=>Number.isSafeInteger(m?.id)).slice(0,200).map(m=>({id:m.id,name:clean(m.name),type:clean(m.modname,60)})):[]}));
}

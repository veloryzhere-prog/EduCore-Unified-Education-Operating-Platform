export const workspaces=Object.freeze({
 student:{label:'Student OS',description:'Classes, learning resources and academic progress',roles:['student'],sections:['My courses','Live classroom','Study materials','Practice & tests','Doubts','Performance']},
 teacher:{label:'Teacher OS',description:'Assigned teaching batches and academic operations',roles:['teacher'],sections:['Teaching schedule','Course authoring','Classroom studio','Question bank','Assessment management','Doubts']},
 parent:{label:'Parent OS',description:'Verified children and their academic journey',roles:['parent'],sections:['Linked students','Attendance','Progress reports','Fee records']},
 admin:{label:'Administration OS',description:'Institution and access administration',roles:['owner','admin'],sections:['People & permissions','Courses & batches','Enrollment','Audit history','Institution settings']},
 ai:{label:'Academic AI OS',description:'Course-grounded learning intelligence',roles:['student','teacher','owner','admin'],sections:['Academic assistant','Knowledge sources','Practice assistance','Usage controls']},
 commerce:{label:'Commerce OS',description:'Authorized commercial operations',roles:['owner','admin','finance'],sections:['Admissions','Orders & enrollment','Fees & payments','Refunds','Reporting']}
});
export function allowedWorkspace(name,roles){
 return Object.hasOwn(workspaces,name)&&workspaces[name].roles.some(role=>roles.includes(role));
}
export function requiresMfa(roles){
 return roles.some(role=>['owner','admin','teacher','finance','support','moderator'].includes(role));
}

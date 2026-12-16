export const goals=[{id:'jee',name:'IIT JEE',detail:'Engineering entrance preparation',icon:'∑'},{id:'neet',name:'NEET UG',detail:'Medical entrance preparation',icon:'+'},{id:'school',name:'School & boards',detail:'Classroom concepts and revision',icon:'Aa'},{id:'foundation',name:'Foundation',detail:'Build strong fundamentals',icon:'△'},{id:'other',name:'Explore all',detail:'Find your learning path',icon:'↗'}] as const;
export const validGoal=(v:unknown):v is typeof goals[number]['id']=>goals.some(g=>g.id===v);
export const goalName=(v:string)=>goals.find(g=>g.id===v)?.name||'All courses';

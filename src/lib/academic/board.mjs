// Shape-only snapshots: no images, linked elements, external embeds, or arbitrary app-state.
const types=new Set(['rectangle','diamond','ellipse','arrow','line','freedraw','text','frame']);
export function safeBoard(input){
 if(!Array.isArray(input)||input.length>2000)return [];
 return input.filter(e=>e&&typeof e==='object'&&types.has(e.type)&&typeof e.id==='string'&&e.id.length<=100&&[e.x,e.y,e.width,e.height,e.angle].every(Number.isFinite)).map(e=>({...e,link:null,customData:undefined}));
}

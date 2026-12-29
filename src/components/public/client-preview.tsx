'use client';
import {useEffect,useRef,useState} from 'react';
import {motion,MotionConfig,useReducedMotion} from 'motion/react';
import {ArrowRight,Info,X} from 'lucide-react';
import {usePathname} from 'next/navigation';

function ConstructionArt(){
 const reduced=useReducedMotion();
 const loop={duration:3,repeat:Infinity,ease:'easeInOut' as const};
 return <svg viewBox="0 0 340 156" width="100%" height="156" aria-hidden="true">
 <rect x="53" y="20" width="234" height="112" rx="8" fill="#fff" stroke="#293449" strokeWidth="4"/>
 <path d="M53 39H287" stroke="#293449" strokeWidth="3"/><circle cx="65" cy="30" r="3" fill="#e8b34c"/><circle cx="76" cy="30" r="3" fill="#a6a0d8"/>
 <rect x="66" y="49" width="105" height="45" rx="4" fill="#e9e5f8"/><rect x="180" y="49" width="93" height="19" rx="4" fill="#f8e5b6"/><rect x="180" y="75" width="93" height="19" rx="4" fill="#e4e9f2"/>
 <path d="M69 107H163M69 116H143" stroke="#b5bed0" strokeWidth="5" strokeLinecap="round"/>
 <path d="M170 132V145M139 146H201" stroke="#293449" strokeWidth="5" strokeLinecap="round"/>
 <motion.g animate={reduced?{}:{rotate:360}} transition={{duration:12,repeat:Infinity,ease:'linear'}} style={{transformOrigin:'86px 100px'}}>
 <circle cx="86" cy="100" r="17" fill="#6579ae"/>{Array.from({length:8},(_,i)=><rect key={i} x="81" y="78" width="10" height="12" rx="2" fill="#6579ae" transform={'rotate('+i*45+' 86 100)'}/>)}<circle cx="86" cy="100" r="8" fill="#f8fafc"/></motion.g>
 <path d="M270 145V73H305V145M270 90H305M270 113H305M270 136H305M270 90L305 113M305 113L270 136" fill="none" stroke="#8893a8" strokeWidth="2"/>
 <motion.g animate={reduced?{}:{y:[0,-3,0]}} transition={loop}><circle cx="283" cy="54" r="7" fill="#d99b77"/><path d="M274 52Q283 39 292 52Z" fill="#eab84d"/><path d="M279 62L291 62L297 83H274Z" fill="#b76b65"/><path d="M279 82L276 101M291 82L296 101" stroke="#293449" strokeWidth="6" strokeLinecap="round"/><motion.path d="M279 65L264 56L256 44" stroke="#d99b77" strokeWidth="5" fill="none" strokeLinecap="round" animate={reduced?{}:{rotate:[0,12,0]}} style={{transformOrigin:'279px 65px'}} transition={loop}/></motion.g>
 <motion.g animate={reduced?{}:{y:[0,-4,0]}} transition={loop}><circle cx="42" cy="99" r="7" fill="#b77d5e"/><path d="M33 97Q42 84 51 97Z" fill="#eab84d"/><path d="M35 107H48L54 127H30Z" fill="#7887b7"/><path d="M36 126L32 145M46 126L51 145" stroke="#293449" strokeWidth="6" strokeLinecap="round"/><path d="M47 110L63 98" stroke="#b77d5e" strokeWidth="5" strokeLinecap="round"/></motion.g>
 <path d="M17 148H323" stroke="#cbd2df" strokeWidth="2"/>
 <motion.g animate={reduced?{}:{opacity:[.45,1,.45]}} transition={loop}><rect x="114" y="4" width="112" height="25" rx="5" fill="#f3c65c"/><text x="170" y="20" textAnchor="middle" fontSize="10" fontWeight="800" fill="#293449">UNDER CONSTRUCTION</text></motion.g>
 </svg>;
}
export function ClientPreview(){
 const path=usePathname();
 const [ready,setReady]=useState(false);
 const [open,setOpen]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 const eligible=path==='/' || !/^\/(admin|auth|api|staff|teacher|institute)(\/|$)/.test(path);
 useEffect(()=>{setReady(true);try{setOpen(!sessionStorage.getItem('ec-preview-v1'));}catch{setOpen(true);}},[]);
 useEffect(()=>{const el=dialog.current;if(!el)return;if(open&&eligible&&!el.open)el.showModal();else if((!open||!eligible)&&el.open)el.close();},[open,eligible,ready]);
 function dismiss(){try{sessionStorage.setItem('ec-preview-v1','1');}catch{}setOpen(false);}
 if(!ready||!eligible)return null;
 return <MotionConfig reducedMotion="user"><style>{`
 .ec-preview-dialog{position:fixed;inset:0;margin:auto;width:min(440px,calc(100% - 32px));max-height:calc(100dvh - 32px);overflow:auto;border:1px solid #fff;border-radius:26px;background:rgba(255,255,255,.97);color:#253047;padding:0;box-shadow:0 24px 100px #17203340;font-family:inherit}
 .ec-preview-dialog::backdrop{background:#17203366;backdrop-filter:blur(12px)}
 .ec-preview-body{padding:24px;position:relative}
 .ec-preview-close{position:absolute;right:16px;top:16px;border:0;background:#eef0f5;border-radius:50%;padding:8px;display:grid;place-items:center;cursor:pointer;color:#253047}
 .ec-preview-pill{position:fixed;right:16px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:40;display:flex;align-items:center;gap:8px;background:#fff;color:#253047;border:1px solid #d9dce5;border-radius:99px;padding:9px 13px;font-size:12px;font-weight:650;box-shadow:0 5px 24px #17203322;cursor:pointer}
 @media(min-width:768px){.ec-preview-pill{bottom:20px}}
 .ec-preview-action{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;background:#253047;color:white;border:0;border-radius:12px;padding:14px;font:inherit;font-weight:650;cursor:pointer}
 .ec-preview-dialog button:focus-visible,.ec-preview-pill:focus-visible{outline:3px solid #8776c5;outline-offset:3px}
 `}</style>
 <dialog ref={dialog} className="ec-preview-dialog" aria-labelledby="ec-preview-title" onCancel={e=>{e.preventDefault();dismiss();}}>
 {open&&<motion.div className="ec-preview-body" initial={{opacity:0,scale:.94,y:12}} animate={{opacity:1,scale:1,y:0}} transition={{type:'spring',stiffness:260,damping:24}}>
 <button className="ec-preview-close" onClick={dismiss} aria-label="Close preview notice"><X size={18}/></button>
 <div style={{fontSize:13,fontWeight:750,letterSpacing:'.04em'}}>EduCore <span style={{fontWeight:400,color:'#687386'}}> / VÉLORYZ Studio</span></div>
 <ConstructionArt/>
 <div style={{fontSize:12,fontWeight:700,color:'#805b12',marginBottom:8}}>● DEVELOPMENT PREVIEW</div>
 <h2 id="ec-preview-title" style={{fontSize:27,lineHeight:1.15,letterSpacing:'-.04em',margin:'0 0 12px'}}>EduCore — Currently in development</h2>
 <p style={{fontSize:14,lineHeight:1.65,color:'#566176',margin:'0 0 16px'}}>Welcome to an interactive preview of EduCore. The platform is currently under active development, and you are welcome to explore it.</p>
 <p style={{fontSize:12,lineHeight:1.5,background:'#f3f1f8',padding:12,borderRadius:10,margin:'0 0 18px'}}>Some pages, features and integrations may be incomplete or may not yet reflect the final experience. Thank you for taking the time to explore our work.</p>
 <motion.button whileTap={{scale:.98}} className="ec-preview-action" onClick={dismiss}>Explore EduCore <ArrowRight size={18}/></motion.button>
 <p style={{textAlign:'center',fontSize:11,color:'#687386',margin:'12px 0 0'}}>Powered by VÉLORYZ Studio · <a href="https://veloryz.online" target="_blank" rel="noopener noreferrer" style={{color:'#354a80',textDecoration:'underline'}}>Visit our studio ↗</a></p>
 </motion.div>}
 </dialog>
 {!open&&<motion.button initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="ec-preview-pill" onClick={()=>setOpen(true)}><span aria-hidden="true" style={{color:'#b17a13'}}>●</span> Development preview <Info size={15}/></motion.button>}
 </MotionConfig>;
}

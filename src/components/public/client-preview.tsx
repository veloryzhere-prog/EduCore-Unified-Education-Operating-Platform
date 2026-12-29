'use client';
import {useEffect,useRef,useState} from 'react';
import {motion,MotionConfig,useReducedMotion} from 'motion/react';
import {ArrowRight,Info,X} from 'lucide-react';
import {usePathname} from 'next/navigation';

function ConstructionArt(){
 const reduced=useReducedMotion();
 return <motion.img src="/brand/under-construction.webp" alt="Illustration of workers constructing a website" width={511} height={360} style={{display:'block',width:'100%',height:'auto',maxHeight:230,objectFit:'contain',margin:'12px auto'}} initial={{opacity:0,y:reduced?0:8}} animate={{opacity:1,y:0}} transition={{duration:.45}}/>;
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

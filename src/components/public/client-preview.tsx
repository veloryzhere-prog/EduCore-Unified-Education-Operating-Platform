'use client';
import {useEffect,useRef,useState} from 'react';
import {motion,MotionConfig,useReducedMotion} from 'motion/react';
import {ArrowUpRight,X} from 'lucide-react';
import {usePathname} from 'next/navigation';

export function ClientPreview(){
 const path=usePathname();
 const reduced=useReducedMotion();
 const [ready,setReady]=useState(false);
 const [open,setOpen]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 const eligible=path==='/' || !/^\/(admin|auth|api|staff|teacher|institute|qa)(\/|$)/.test(path);
 useEffect(()=>{setReady(true);try{setOpen(!sessionStorage.getItem('ec-preview-v2'));}catch{setOpen(true);}},[]);
 useEffect(()=>{const el=dialog.current;if(!el)return;if(open&&eligible&&!el.open)el.showModal();else if((!open||!eligible)&&el.open)el.close();},[open,eligible,ready]);
 function dismiss(){try{sessionStorage.setItem('ec-preview-v2','1');}catch{}setOpen(false);}
 const reveal=(delay:number)=>({initial:{opacity:0,y:reduced?0:8},animate:{opacity:1,y:0},transition:{duration:reduced?0:.38,delay:reduced?0:delay}});
 if(!ready||!eligible)return null;
 return <MotionConfig reducedMotion="user"><style>{`
 .ec-preview-dialog{position:fixed;inset:0;margin:auto;width:min(380px,calc(100% - 28px));max-height:calc(100dvh - 28px);overflow:auto;border:1px solid #e5e3dd;border-radius:22px;background:#fff;color:#1b1b19;padding:0;box-shadow:0 24px 90px #17171438;font-family:'Inter Variable',Inter,system-ui,sans-serif}
 .ec-preview-dialog::backdrop{background:#24231f55;backdrop-filter:blur(9px)}
 .ec-preview-body{padding:20px 22px 16px;position:relative}
 .ec-preview-top{display:flex;align-items:center;justify-content:space-between}
 .ec-preview-brand{font-size:17px;font-weight:750;letter-spacing:-.055em}
 .ec-preview-close{border:0;background:transparent;border-radius:50%;padding:6px;display:grid;place-items:center;cursor:pointer;color:#686862}
 .ec-preview-close:hover{background:#f2f1ed}
 .ec-preview-art{display:block;width:100%;height:144px;object-fit:contain;margin:4px auto 10px}
 .ec-preview-eyebrow{font-size:10px;letter-spacing:.14em;text-transform:uppercase;font-weight:650;color:#746b59;margin:0 0 7px}
 .ec-preview-title{font-size:27px;line-height:1.08;font-weight:650;letter-spacing:-.055em;margin:0 0 10px;color:#1b1b19}
 .ec-preview-copy{font-size:13px;line-height:1.55;color:#62625c;margin:0 0 17px;letter-spacing:-.012em}
 .ec-preview-action{display:flex;align-items:center;justify-content:space-between;width:100%;background:#1e211e;color:#fff;border:0;border-radius:10px;padding:12px 14px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;transition:background .2s}
 .ec-preview-action:hover{background:#383c36}
 .ec-preview-action svg{transition:transform .2s}
 .ec-preview-action:hover svg{transform:translate(2px,-2px)}
 .ec-preview-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid #eae9e4;margin-top:15px;padding-top:12px}
 .ec-preview-credit{font-size:10px;color:#77766f;line-height:1.4}
 .ec-preview-credit strong{display:block;color:#24241f;font-size:11px;letter-spacing:.035em;font-weight:700}
 .ec-preview-link{display:flex;align-items:center;gap:4px;font-size:11px;color:#35352f;text-decoration:none;font-weight:550;white-space:nowrap}
 .ec-preview-link:hover{text-decoration:underline}
 .ec-preview-pill{position:fixed;right:16px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:40;display:flex;align-items:center;gap:8px;background:#fff;color:#292923;border:1px solid #e1e0da;border-radius:99px;padding:9px 13px;font-family:'Inter Variable',Inter,system-ui,sans-serif;font-size:11px;font-weight:600;box-shadow:0 5px 24px #17203315;cursor:pointer}
 @media(min-width:768px){.ec-preview-pill{bottom:20px}}
 @media(max-height:560px){.ec-preview-art{height:100px}.ec-preview-body{padding:14px 18px}}
 .ec-preview-dialog button:focus-visible,.ec-preview-dialog a:focus-visible,.ec-preview-pill:focus-visible{outline:2px solid #806c45;outline-offset:3px}
 @media(prefers-reduced-motion:reduce){.ec-preview-action,.ec-preview-action svg{transition:none}}
 `}</style>
 <dialog ref={dialog} className="ec-preview-dialog" aria-labelledby="ec-preview-title" aria-describedby="ec-preview-copy" onCancel={e=>{e.preventDefault();dismiss();}}>
 {open&&<motion.div className="ec-preview-body" initial={{opacity:0,scale:reduced?1:.96,y:reduced?0:12}} animate={{opacity:1,scale:1,y:0}} transition={reduced?{duration:0}:{type:'spring',stiffness:300,damping:27}}>
 <motion.div className="ec-preview-top" {...reveal(0)}><span className="ec-preview-brand">EduCore</span><button className="ec-preview-close" onClick={dismiss} aria-label="Close preview notice"><X size={17}/></button></motion.div>
 <motion.img className="ec-preview-art" src="/brand/under-construction.webp" alt="Illustration of workers constructing a website" width={511} height={360} {...reveal(.06)}/>
 <motion.div {...reveal(.12)}>
 <p className="ec-preview-eyebrow">Development preview</p>
 <h2 id="ec-preview-title" className="ec-preview-title">A first look at what's taking shape.</h2>
 <p id="ec-preview-copy" className="ec-preview-copy">EduCore is under active development. Feel free to explore the platform, keeping in mind that some pages and features are still being refined.</p>
 </motion.div>
 <motion.div {...reveal(.18)}><motion.button whileTap={reduced?{}:{scale:.98}} className="ec-preview-action" onClick={dismiss}>Explore EduCore <ArrowUpRight size={17}/></motion.button></motion.div>
 <motion.footer className="ec-preview-footer" {...reveal(.24)}><span className="ec-preview-credit">Powered by<strong>VÉLORYZ STUDIO</strong></span><a className="ec-preview-link" href="https://veloryz.online" target="_blank" rel="noopener noreferrer">Visit studio <ArrowUpRight size={13}/></a></motion.footer>
 </motion.div>}
 </dialog>
 {!open&&<motion.button initial={{opacity:0,y:reduced?0:8}} animate={{opacity:1,y:0}} className="ec-preview-pill" onClick={()=>setOpen(true)}>Development preview <ArrowUpRight size={13}/></motion.button>}
 </MotionConfig>;
}

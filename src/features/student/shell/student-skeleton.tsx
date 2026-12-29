import {StudentSkeleton} from '@/features/student/design-system/primitives';

const shapes = (count:number)=>Array.from({length:count},(_,i)=>i);
function Lines({count=3}:{count?:number}){return <div className="ec2-skeleton-lines">{shapes(count).map(i=><StudentSkeleton key={i} width={i===count-1?'62%':'100%'} height={13}/>)}</div>}
function Cards({count=6,shortcuts=false}:{count?:number;shortcuts?:boolean}){return <div className={"ec2-skeleton-grid"+(shortcuts?" ec-desk-loading-shortcuts":"")}>{shapes(count).map(i=><div className="ec2-skeleton-panel" key={i}><StudentSkeleton height={126}/><Lines count={2}/></div>)}</div>}
function Rows({count=5}:{count?:number}){return <div className="ec2-skeleton-panel ec2-skeleton-rows">{shapes(count).map(i=><div className="ec2-skeleton-row" key={i}><StudentSkeleton width={42} height={42}/><Lines count={2}/><StudentSkeleton width={56} height={24}/></div>)}</div>}

/** Content-only template. No cloned navigation, controls, account or fabricated data. */
export function StudentContentSkeleton({template,label}:{template:string;label:string}){
 return <section data-ec-student className="ec2-loading" data-skeleton-template={template} aria-busy="true">
  <p className="ec2-sr" role="status">Loading {label}</p>
  <div aria-hidden="true" className="ec2-loading-body">
   <div className="ec2-skeleton-title"><StudentSkeleton width="min(180px,55%)" height={12}/><StudentSkeleton width="min(360px,85%)" height={34}/><StudentSkeleton width="min(490px,95%)" height={14}/></div>
   {template==='dashboard'?<><div className="ec-desk-loading-top"><div className="ec2-skeleton-panel ec2-skeleton-hero"><StudentSkeleton width="78%" height={30}/><Lines/><StudentSkeleton width={130} height={44}/></div><div className="ec2-skeleton-panel"><StudentSkeleton width="65%" height={30}/><Lines count={4}/><StudentSkeleton height={44}/></div></div><Cards count={4} shortcuts/><Rows count={3}/></>:
    template==='catalogue'||template==='directory'?<><StudentSkeleton height={44}/><Cards count={template==='directory'?6:4}/></>:
    template==='calendar'?<><div className="ec2-skeleton-panel ec2-skeleton-calendar">{shapes(7).map(i=><StudentSkeleton key={i} height={62}/>)}</div><Rows/></>:
    template==='thread'?<><div className="ec2-skeleton-panel"><Lines count={2}/></div><Rows count={4}/><StudentSkeleton height={60}/></>:
    template==='reader'?<div className="ec2-skeleton-panel"><StudentSkeleton height={180}/><Lines count={5}/><Lines count={4}/></div>:
    template==='form'?<div className="ec2-skeleton-panel ec2-skeleton-form">{shapes(4).map(i=><div className="ec2-skeleton-lines" key={i}><StudentSkeleton width={100} height={13}/><StudentSkeleton height={44}/></div>)}</div>:
    template==='exam'?<div className="ec2-skeleton-panel"><StudentSkeleton width="60%" height={25}/><Lines count={3}/>{shapes(4).map(i=><StudentSkeleton height={48} key={i}/>)}</div>:
    template==='report'?<><Cards count={3}/><div className="ec2-skeleton-panel"><StudentSkeleton height={180}/></div><Rows count={3}/></>:
    <Rows count={6}/>}
  </div>
 </section>;
}

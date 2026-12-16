import type {ComponentProps,ReactNode} from 'react';
import Link from 'next/link';
export function PageHeading({title,description,actions}:{title:string;description?:string;actions?:ReactNode}){return <header className="ec-page-heading"><div><h1>{title}</h1>{description&&<p>{description}</p>}</div>{actions&&<div className="ec-heading-actions">{actions}</div>}</header>}
export function Surface({className='',...props}:ComponentProps<'section'>){return <section className={'ec-surface '+className} {...props}/>}
export function ActionLink({variant='primary',className='',...props}:ComponentProps<typeof Link>&{variant?:'primary'|'outline'}){return <Link className={(variant==='primary'?'ec-action':'ec-outline')+' '+className} {...props}/>}
export function Action({variant='primary',className='',type='button',...props}:ComponentProps<'button'>&{variant?:'primary'|'outline'}){return <button type={type} className={(variant==='primary'?'ec-action':'ec-outline')+' '+className} {...props}/>}
export function EmptyState({title,description,action}:{title:string;description?:string;action?:ReactNode}){return <section className="ec-empty"><h2>{title}</h2>{description&&<p>{description}</p>}{action}</section>}
export function PreviewLabel({children='Development preview'}:{children?:ReactNode}){return <span className="ec-demo-label">{children}</span>}

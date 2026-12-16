'use client';
import {useFormStatus} from 'react-dom';
import type {ReactNode} from 'react';
export function ActionButton({children,className='button',pending='Saving…'}:{children:ReactNode;className?:string;pending?:string}){const {pending:busy}=useFormStatus();return <button className={className} type="submit" disabled={busy} aria-busy={busy}>{busy?<><span className="academy-spinner" aria-hidden="true"/>{pending}</>:children}</button>}

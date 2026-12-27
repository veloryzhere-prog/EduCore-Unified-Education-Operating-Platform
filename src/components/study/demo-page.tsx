import {StudyFrame} from './studio';
import {uiSession} from '@/lib/ui-session';
import type {ReactNode} from 'react';
export async function DemoPage({active,children}:{active:string;children:ReactNode}){
 const session=await uiSession();
 return <StudyFrame email={session.email} active={active}>{children}</StudyFrame>;
}

import type {ReactNode} from 'react';
import {PWNav,PWFooter} from '@/components/pw-reference/navigation';
import {StudyFrame} from '@/components/study/studio';
import {uiSession} from '@/lib/ui-session';

export async function BoltShell({children,active='courses'}:{children:ReactNode;active?:string}){
 const session=await uiSession();
 if(session.signedIn)return <StudyFrame email={session.email} active={active}>{children}</StudyFrame>;
 return <div className="bolt-site pw-reference pw-inner"><PWNav/><main id="main">{children}</main><PWFooter/></div>;
}

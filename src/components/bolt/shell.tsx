import type {ReactNode} from 'react';
import Link from 'next/link';
import {ArrowUpRight,BookOpen,GraduationCap,Menu,MessageCircle} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {uiSession} from '@/lib/ui-session';

const publicLinks=[['Courses','/courses'],['Batches','/batches'],['Study library','/library'],['About EduCore','/about']] as const;
export async function BoltShell({children,active='courses'}:{children:ReactNode;active?:string}){
 const session=await uiSession();
 if(session.signedIn)return <StudyFrame email={session.email||undefined} active={active}>{children}</StudyFrame>;
 return <div className="ec-v2-public-shell">
  <header className="ec-v2-public-nav">
   <Link href="/" className="ec-v2-brand"><span className="ec-v2-brand-symbol">e</span><span><strong>EduCore</strong><small>LEARNING, IN MOTION</small></span></Link>
   <nav aria-label="Public navigation">{publicLinks.map(([label,href])=><Link key={href} href={href} aria-current={active===label.toLowerCase()?'page':undefined}>{label}</Link>)}</nav>
   <div><Link href="/contact" className="ec-v2-public-contact"><MessageCircle size={15}/> Contact</Link><Link href="/auth" className="ec-v2-public-signin">Sign in <ArrowUpRight size={15}/></Link></div>
  </header>
  <main id="main" className="ec-v2-public-main">{children}</main>
  <footer className="ec-v2-public-footer">
   <div><Link href="/" className="ec-v2-brand"><span className="ec-v2-brand-symbol">e</span><span><strong>EduCore</strong><small>LEARNING, IN MOTION</small></span></Link><p>One space for classes, practice, resources and the next step in your learning.</p></div>
   <div><span>EXPLORE</span>{publicLinks.map(([label,href])=><Link href={href} key={href}>{label}</Link>)}</div>
   <div><span>STUDENT SPACE</span><Link href="/my-batches">My courses</Link><Link href="/calendar">Schedule</Link><Link href="/help">Help centre</Link><Link href="/contact">Contact us</Link></div>
   <small className="ec-v2-footer-bottom">EDUCORE · LEARN WITH DIRECTION</small>
  </footer>
 </div>;
}

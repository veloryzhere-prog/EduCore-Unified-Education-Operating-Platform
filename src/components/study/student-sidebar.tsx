import Link from 'next/link';
import {ArrowUpRight,LogOut,Zap} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {signOut} from '@/app/auth/actions';
import {StudentSidebarNav} from './student-sidebar-nav';
export function StudentSidebar({active}:{active:string}){
 return <aside id="ec-student-sidebar-panel" className="sb" data-student-sidebar="true" aria-label="Main navigation">
  <Link href="/home" className="brand"><span className="mk">e</span><span><strong>EduCore</strong><small>Student workspace</small></span></Link>
  <StudentSidebarNav active={active}/>
  <section className="ec-filko-sidebar-promo"><span className="ec-filko-promo-mark"><Zap size={25}/></span><h2>Your next level starts here</h2><Button asChild className="ec-filko-promo-button"><Link href="/courses">Explore courses <ArrowUpRight size={15}/></Link></Button></section>
  <div className="foot"><Link href="/help">Help centre</Link><br/><form action={signOut}><button type="submit" className="ec-cp-signout"><LogOut className="i"/> Sign out</button></form></div>
 </aside>;
}

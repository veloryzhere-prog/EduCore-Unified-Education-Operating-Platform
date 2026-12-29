import Link from 'next/link';
import {BookOpen,FileText,PlayCircle,ArrowUpRight} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {ResourceGrid} from './resource-grid';
import {resources,type Kind} from '@/lib/bolt/resources';
import {serverClient} from '@/lib/supabase/server';
const info={notes:{title:'Notes',description:'Chapter-wise published notes for your exam and class.',icon:BookOpen,active:'notes'},pyqs:{title:'Previous year papers',description:'Browse published question papers by exam, subject and year.',icon:FileText,active:'pyqs'},'video-lectures':{title:'Recorded lessons',description:'Explore institution-published video lessons by subject and exam.',icon:PlayCircle,active:'video-lectures'}};
export async function ResourcePage({kind}:{kind:Kind}){
 const s=await serverClient();
 const [{rows,error},{data:{user}}]=await Promise.all([resources(kind),s.auth.getUser()]);
 const {title,description,icon:Icon,active}=info[kind];
 return <StudyFrame email={user?.email} active={active}><div className="ec-campusly-page ec-cp-resource-page ec-desk-learn">
  <header className="ph"><div><div className="crumb">STUDY <span aria-hidden="true">/</span> RESOURCES</div><h1>{title}</h1><p>{description}</p></div><Link className="btn" href="/library">Digital library <ArrowUpRight className="i"/></Link></header>
  <nav aria-label="Resource types" className="ec-cp-resource-tabs">{(['video-lectures','notes','pyqs'] as const).map(k=><Link key={k} href={'/'+k} aria-current={kind===k?'page':undefined}>{info[k].title}</Link>)}</nav>
  {kind==='pyqs'&&<p className="mb-5"><Link className="btn" href="/my-batches/free-resources?section=pyqs">Class-wise Free Resources <ArrowUpRight className="i"/></Link></p>}
  <ResourceGrid kind={kind} rows={rows} error={error}/>
 </div></StudyFrame>;
}


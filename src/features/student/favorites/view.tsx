import Link from 'next/link';
import {Heart,BookOpen,GraduationCap,NotebookPen,Target,ArrowRight} from 'lucide-react';
import {access} from '@/lib/access';
import {StudyFrame} from '@/components/study/studio';
import {loadFavorites} from './data';
import {favoriteFilter} from './contracts.mjs';
import {FavoriteButton} from './button';
const filters=[['all','All'],['courses','Courses & batches'],['notes','Notes'],['resources','Resources'],['practice','Practice']] as const;
const icons={courses:GraduationCap,notes:NotebookPen,resources:BookOpen,practice:Target};
export async function FavoritesPage({filter}:{filter?:string}){
 const {supabase,user}=await access(),data=await loadFavorites(supabase,user.id),selected=favoriteFilter(filter);
 const items=data.items.filter(i=>selected==='all'||i.category===selected);
 return <StudyFrame email={user.email||user.phone} active="bookmarks"><div className="ec-favorites-page">
 <header className="ec-favorites-hero"><div><h1>Your favorites</h1><p>Keep the courses and study material you want to return to, all in one place.</p></div><img src="/brand/educore-study-kit.webp" width={640} height={430} alt=""/></header>
 <nav aria-label="Favorite categories" className="ec-favorites-tabs">{filters.map(([id,title])=><Link key={id} href={'/bookmarks'+(id==='all'?'':'?filter='+id)} aria-current={id===selected?'page':undefined}>{title}</Link>)}</nav>
 {data.unavailable&&<p role="status">Some favorites could not be refreshed. Try again shortly.</p>}
 {data.limited&&<p role="status">Showing your latest 200 saves in each source.</p>}
 {items.length?<div className="ec-favorites-grid">{items.map(item=>{const Icon=icons[item.category as keyof typeof icons]||Heart;return <article key={item.kind+':'+item.id} className="ec-favorites-card"><span className="ec-favorites-art" data-category={item.category}><Icon aria-hidden="true" size={24}/></span><div><h2>{item.title}</h2><p>{item.subtitle}</p>{item.href&&<Link href={item.href}>Open <ArrowRight size={15}/></Link>}</div><FavoriteButton kind={item.kind} id={item.id} saved label={item.title}/></article>})}</div>:<section className="ec-favorites-empty"><Heart size={42} aria-hidden="true"/><h2>{data.unavailable?'Favorites could not be loaded':selected==='all'?'Nothing favorited yet':'No favorites in this category'}</h2><p>Tap the heart on a course, note or resource to save it here.</p><div><Link href="/courses">Explore courses <ArrowRight size={16}/></Link> <Link href="/library">Browse library <ArrowRight size={16}/></Link></div></section>}
 </div></StudyFrame>
}

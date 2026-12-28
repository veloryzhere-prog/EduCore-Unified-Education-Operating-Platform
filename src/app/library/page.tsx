import Link from 'next/link';
import {Search,BookOpen,FileText,ClipboardList,Video,Calculator,ArrowUpRight,ArrowRight,GraduationCap} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {books,subjects} from '@/lib/academic-demo';
import {lessons} from '@/lib/study/lessons.mjs';
const coverImages:Record<string,string>={
 Physics:'https://images.unsplash.com/photo-1741699428220-65f37f3fbbcb?auto=format&fit=crop&w=900&q=82',
 Chemistry:'https://images.unsplash.com/photo-1778735940467-1335c201966d?auto=format&fit=crop&w=900&q=82',
 Mathematics:'https://images.unsplash.com/photo-1756032433560-56547efed550?auto=format&fit=crop&w=900&q=82',
 Biology:'https://images.unsplash.com/photo-1741699428220-65f37f3fbbcb?auto=format&fit=crop&w=900&q=82',
 'Study skills':'https://images.unsplash.com/photo-1756032433560-56547efed550?auto=format&fit=crop&w=900&q=82'
};
export const dynamic='force-dynamic';
const resources=[
 {title:'Notes',description:'Chapter-wise notes and study material',href:'/notes',icon:FileText,meta:'STUDY MATERIAL'},
 {title:'Daily practice',description:'Practice questions organised by chapter',href:'/dpp',icon:ClipboardList,meta:'DPP'},
 {title:'Test series',description:'Assess your preparation with tests',href:'/tests',icon:GraduationCap,meta:'ASSESSMENTS'},
 {title:'Video lectures',description:'Watch recorded lessons and explanations',href:'/video-lectures',icon:Video,meta:'LECTURES'},
 {title:'Formula sheets',description:'Quick-reference formulas for revision',href:'/formula-sheets',icon:Calculator,meta:'REVISION'},
];
export async function StudentLibraryView({searchParams,preview=false}:{searchParams:Promise<{q?:string;subject?:string}>;preview?:boolean}){
 const params=await searchParams;
 const baseHref=preview?'/qa/student-library':'/library';
 const query=(params.q||'').trim().toLowerCase();
 const subject=params.subject||'All';
 const filteredBooks=books.filter((book:any)=>(subject==='All'||book.subject===subject)&&(!query||(book.title+' '+book.subject).toLowerCase().includes(query)));
 const filteredLessons=lessons.filter((lesson:any)=>(subject==='All'||lesson.subject===subject)&&(!query||(lesson.title+' '+lesson.subject).toLowerCase().includes(query)));
 return <StudyFrame active="library" preview={preview}><div className="ec-pw-library">
  <header className="ec-pw-library-head"><div><span className="ec-pw-library-kicker">STUDY MATERIAL</span><h1>Digital Library</h1><p>Browse subject collections, original study modules, chapter notes and learning tools.</p></div><div className="ec-pw-library-count"><BookOpen size={18}/><strong>{books.length+lessons.length}</strong><span>learning resources</span></div></header>
  <aside className="ec-pw-library-source-note" role="note"><span>Sample collection</span><p>These are EduCore original study modules and sample lessons for preview. They are not publisher-issued eBooks, licensed past papers or institution-uploaded material.</p></aside>
  <section className="ec-pw-library-search-panel">
   <div><span className="ec-pw-library-kicker">YOUR STUDY SPACE</span><h2>What would you like to study?</h2><p>Search by subject, chapter or resource title.</p></div>
   <form action={baseHref} method="get" className="ec-pw-library-search"><Search size={19}/><input aria-label="Search library resources" name="q" type="search" defaultValue={params.q||''} placeholder="Search notes, books, chapters and topics"/><button type="submit">Search</button></form>
  </section>
  <nav className="ec-pw-library-subjects" aria-label="Filter by subject">{['All',...subjects].map(item=><Link key={item} aria-current={subject===item?'page':undefined} href={baseHref+'?subject='+encodeURIComponent(item)+(query?'&q='+encodeURIComponent(query):'')}>{item}</Link>)}</nav>
  <section className="ec-pw-library-section"><header><div><span className="ec-pw-library-kicker">QUICK ACCESS</span><h2>Study resources</h2></div></header><div className="ec-pw-library-tools">{resources.map(({title,description,href,icon:Icon,meta})=><Link href={href} key={href} className="ec-pw-library-tool"><span className="ec-pw-library-tool-icon"><Icon size={21}/></span><span className="ec-pw-library-tool-meta">{meta}</span><strong>{title}</strong><small>{description}</small><ArrowUpRight size={17} className="ec-pw-library-tool-arrow"/></Link>)}</div></section>
  <section className="ec-pw-library-section"><header><div><span className="ec-pw-library-kicker">DIGITAL BOOKS</span><h2>Explore your books</h2><p>{filteredBooks.length} collections</p></div><Link href="/books">View all books <ArrowRight size={15}/></Link></header><div className="ec-pw-library-books">{filteredBooks.map((book:any,index:number)=><Link className="ec-pw-library-book" href={'/books/'+book.id} key={book.id}><span className={'ec-pw-library-book-cover cover-'+(index%4)} style={{backgroundColor:book.color,backgroundImage:'linear-gradient(180deg,rgba(13,27,35,.04),rgba(13,27,35,.72)),url('+(coverImages[book.subject]||coverImages.Physics)+')'}}><BookOpen size={25}/><small>EDUCORE SAMPLE MODULE</small><strong>{book.title}</strong><em>{book.subject}</em></span><span className="ec-pw-library-book-info"><strong>{book.title}</strong><small>{book.subject} · {book.lessons.length} chapters</small></span></Link>)}</div></section>
  <section className="ec-pw-library-section"><header><div><span className="ec-pw-library-kicker">CHAPTER RESOURCES</span><h2>Browse lessons and notes</h2><p>{filteredLessons.length} chapters available</p></div><Link href="/notes">All notes <ArrowRight size={15}/></Link></header><div className="ec-pw-library-chapters">{filteredLessons.slice(0,12).map((lesson:any)=><Link href={'/notes/'+lesson.id} key={lesson.id}><span><FileText size={17}/></span><span><strong>{lesson.title}</strong><small>{lesson.subject} · {lesson.minutes} min</small></span><ArrowUpRight size={16}/></Link>)}</div>{!filteredBooks.length&&!filteredLessons.length&&<p className="ec-pw-library-empty">No resources match this search. Try another subject or keyword.</p>}</section>
 </div></StudyFrame>;
}

export default async function Library({searchParams}:{searchParams:Promise<{q?:string;subject?:string}>}){
 return StudentLibraryView({searchParams});
}

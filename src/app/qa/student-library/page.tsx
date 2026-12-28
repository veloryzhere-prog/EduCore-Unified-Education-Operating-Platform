import {notFound} from 'next/navigation';
import {StudentLibraryView} from '@/app/library/page';
export const dynamic='force-dynamic';
export default function StudentLibraryPreview(){
 if(process.env.NODE_ENV==='production')notFound();
 return <StudentLibraryView searchParams={Promise.resolve({})} preview/>;
}

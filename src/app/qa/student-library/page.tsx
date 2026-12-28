import {notFound} from 'next/navigation';
import {StudentLibraryView} from '@/components/study/student-library-page';
export const dynamic='force-dynamic';
export default function StudentLibraryPreview({searchParams}:{searchParams:Promise<{q?:string;subject?:string}>}){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 return <StudentLibraryView searchParams={searchParams} preview/>;
}

import {StudentLibraryView} from '@/components/study/student-library-page';
export const dynamic='force-dynamic';
export default async function Library({searchParams}:{searchParams:Promise<{q?:string;subject?:string}>}){
 return StudentLibraryView({searchParams});
}

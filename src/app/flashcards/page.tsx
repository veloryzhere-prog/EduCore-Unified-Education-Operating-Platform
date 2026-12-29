import {PracticePage} from '@/features/student/practice/page';
import type {PracticeQuery} from '@/features/student/practice/data';
export const dynamic='force-dynamic';
export default function Page({searchParams}:{searchParams:Promise<PracticeQuery>}){return <PracticePage mode="flashcards" searchParams={searchParams}/>}

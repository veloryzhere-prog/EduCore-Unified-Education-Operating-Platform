import {PracticeResourcePage} from '@/features/student/practice/resource-page';
import type {FreeQuery} from '@/features/student/free-resources/data';
export const dynamic='force-dynamic';
export default function Page({searchParams}:{searchParams:Promise<FreeQuery>}){return <PracticeResourcePage active="formula-sheets" section="formulas" searchParams={searchParams}/>}

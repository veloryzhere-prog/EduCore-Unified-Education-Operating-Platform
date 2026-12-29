import {EventsPage} from '@/features/student/connect/pages';
export const dynamic='force-dynamic';
export default async function Page({params}:{params:Promise<{id:string}>}){return <EventsPage id={(await params).id}/>}

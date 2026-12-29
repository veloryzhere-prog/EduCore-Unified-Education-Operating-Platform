import {AccountResources} from '@/features/student/account/resources';
import type {FreeQuery} from '@/features/student/free-resources/data';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<FreeQuery>}){return <AccountResources mode="bookmarks" searchParams={searchParams}/>;}

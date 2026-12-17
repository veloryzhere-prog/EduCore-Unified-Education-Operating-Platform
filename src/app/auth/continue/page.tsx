import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
export const dynamic='force-dynamic';
export default async function Continue(){await access();redirect('/workspaces')}

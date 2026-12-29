import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
export default async function Page(){await access();redirect('/account/payments');}

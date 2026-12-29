import {access} from '@/lib/access';
import {redirect} from 'next/navigation';
export default async function Page(){await access();redirect('/pyqs');}

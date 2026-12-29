import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
export default async function BookDetail(){await access();redirect('/books');}

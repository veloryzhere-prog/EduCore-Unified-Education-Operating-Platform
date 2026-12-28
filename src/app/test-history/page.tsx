import {redirect} from 'next/navigation';

export default function TestHistory(){
  redirect('/tests?status=Attempted');
}

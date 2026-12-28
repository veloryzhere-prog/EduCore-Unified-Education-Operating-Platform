import {Suspense} from 'react';
import {StudentRouteLoading} from '@/components/study/route-loading';

export default function Loading(){
 return <Suspense fallback={null}><StudentRouteLoading/></Suspense>;
}

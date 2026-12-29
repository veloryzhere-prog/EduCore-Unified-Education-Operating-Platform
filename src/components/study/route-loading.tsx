'use client';

import {usePathname} from 'next/navigation';
import {studentLoadingRoute} from '@/features/student/shell/route-manifest.mjs';
import {StudentContentSkeleton} from '@/features/student/shell/student-skeleton';

export function StudentRouteLoading(){
 const route=studentLoadingRoute(usePathname()||'/');
 if(!route)return null;
 return <StudentContentSkeleton template={route.template} label={route.label}/>;
}

'use client';
import * as React from 'react';
import {Progress as ProgressPrimitive} from 'radix-ui';
import {cn} from '@/lib/utils';
function Progress({className,value,max=100,...props}:React.ComponentProps<typeof ProgressPrimitive.Root>){const bounded=typeof value==='number'?Math.min(max,Math.max(0,value)):0;return <ProgressPrimitive.Root data-slot="progress" className={cn('cn-progress',className)} value={value} max={max} {...props}><ProgressPrimitive.Indicator data-slot="progress-indicator" className="cn-progress-indicator" style={{transform:`translateX(-${100-(max?bounded/max*100:0)}%)`}}/></ProgressPrimitive.Root>;}
export {Progress};
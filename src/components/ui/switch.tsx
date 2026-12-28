'use client';
import * as React from 'react';
import {Switch as Primitive} from 'radix-ui';
import {cn} from '@/lib/utils';
function Switch({className,...props}:React.ComponentProps<typeof Primitive.Root>){return <Primitive.Root data-slot="switch" className={cn('cn-switch',className)} {...props}><Primitive.Thumb data-slot="switch-thumb" className="cn-switch-thumb"/></Primitive.Root>;}
export {Switch};
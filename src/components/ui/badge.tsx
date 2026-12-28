import * as React from 'react';
import {cva,type VariantProps} from 'class-variance-authority';
import {Slot} from 'radix-ui';
import {cn} from '@/lib/utils';
export const badgeVariants=cva('cn-badge inline-flex w-fit shrink-0 items-center justify-center gap-1.5 whitespace-nowrap',{variants:{variant:{default:'cn-badge-variant-default',secondary:'cn-badge-variant-secondary',outline:'cn-badge-variant-outline',destructive:'cn-badge-variant-destructive',success:'cn-badge-variant-success',warning:'cn-badge-variant-warning',info:'cn-badge-variant-info',ghost:'cn-badge-variant-ghost'}},defaultVariants:{variant:'default'}});
export function Badge({className,variant='default',asChild=false,...props}:React.ComponentProps<'span'>&VariantProps<typeof badgeVariants>&{asChild?:boolean}){const Comp=asChild?Slot.Root:'span';return <Comp data-slot="badge" data-variant={variant} className={cn(badgeVariants({variant}),className)} {...props}/>;}
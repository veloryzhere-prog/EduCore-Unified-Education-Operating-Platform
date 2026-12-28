import * as React from 'react';
import {cva,type VariantProps} from 'class-variance-authority';
import {cn} from '@/lib/utils';
function Empty({className,...props}:React.ComponentProps<'div'>){return <div data-slot="empty" className={cn('cn-empty',className)} {...props}/>;}
function EmptyHeader({className,...props}:React.ComponentProps<'div'>){return <div data-slot="empty-header" className={cn('cn-empty-header',className)} {...props}/>;}
const emptyMediaVariants=cva('cn-empty-media',{variants:{variant:{default:'cn-empty-media-default',icon:'cn-empty-media-icon'}},defaultVariants:{variant:'default'}});
function EmptyMedia({className,variant='default',...props}:React.ComponentProps<'div'>&VariantProps<typeof emptyMediaVariants>){return <div data-slot="empty-media" className={cn(emptyMediaVariants({variant}),className)} {...props}/>;}
function EmptyTitle({className,...props}:React.ComponentProps<'h3'>){return <h3 data-slot="empty-title" className={cn('cn-empty-title',className)} {...props}/>;}
function EmptyDescription({className,...props}:React.ComponentProps<'p'>){return <p data-slot="empty-description" className={cn('cn-empty-description',className)} {...props}/>;}
function EmptyContent({className,...props}:React.ComponentProps<'div'>){return <div data-slot="empty-content" className={cn('cn-empty-content',className)} {...props}/>;}
export {Empty,EmptyHeader,EmptyMedia,EmptyTitle,EmptyDescription,EmptyContent};
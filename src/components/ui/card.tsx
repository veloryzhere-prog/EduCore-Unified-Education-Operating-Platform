import * as React from 'react';
import {Slot} from 'radix-ui';
import {cn} from '@/lib/utils';
type CardProps=React.ComponentProps<'div'>&{asChild?:boolean;size?:'default'|'sm'};
function Card({className,asChild=false,size='default',...props}:CardProps){const Comp=asChild?Slot.Root:'div';return <Comp data-slot="card" data-size={size} className={cn('cn-card',className)} {...props}/>;}
function CardHeader({className,...props}:React.ComponentProps<'div'>){return <div data-slot="card-header" className={cn('cn-card-header',className)} {...props}/>;}
function CardTitle({className,...props}:React.ComponentProps<'div'>){return <div data-slot="card-title" className={cn('cn-card-title',className)} {...props}/>;}
function CardDescription({className,...props}:React.ComponentProps<'p'>){return <p data-slot="card-description" className={cn('cn-card-description',className)} {...props}/>;}
function CardAction({className,...props}:React.ComponentProps<'div'>){return <div data-slot="card-action" className={cn('cn-card-action',className)} {...props}/>;}
function CardContent({className,...props}:React.ComponentProps<'div'>){return <div data-slot="card-content" className={cn('cn-card-content',className)} {...props}/>;}
function CardFooter({className,...props}:React.ComponentProps<'div'>){return <div data-slot="card-footer" className={cn('cn-card-footer',className)} {...props}/>;}
export {Card,CardHeader,CardTitle,CardDescription,CardAction,CardContent,CardFooter};
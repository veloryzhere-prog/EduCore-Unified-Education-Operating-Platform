import * as React from 'react';
import {Slot} from 'radix-ui';
import {ChevronRight,MoreHorizontal} from 'lucide-react';
import {cn} from '@/lib/utils';
function Breadcrumb({className,...props}:React.ComponentProps<'nav'>){return <nav aria-label="breadcrumb" data-slot="breadcrumb" className={cn('cn-breadcrumb',className)} {...props}/>;}
function BreadcrumbList({className,...props}:React.ComponentProps<'ol'>){return <ol data-slot="breadcrumb-list" className={cn('cn-breadcrumb-list',className)} {...props}/>;}
function BreadcrumbItem({className,...props}:React.ComponentProps<'li'>){return <li data-slot="breadcrumb-item" className={cn('cn-breadcrumb-item',className)} {...props}/>;}
function BreadcrumbLink({asChild=false,className,...props}:React.ComponentProps<'a'>&{asChild?:boolean}){const Comp=asChild?Slot.Root:'a';return <Comp data-slot="breadcrumb-link" className={cn('cn-breadcrumb-link',className)} {...props}/>;}
function BreadcrumbPage({className,...props}:React.ComponentProps<'span'>){return <span data-slot="breadcrumb-page" aria-current="page" className={cn('cn-breadcrumb-page',className)} {...props}/>;}
function BreadcrumbSeparator({children,className,...props}:React.ComponentProps<'li'>){return <li data-slot="breadcrumb-separator" aria-hidden="true" className={cn('cn-breadcrumb-separator',className)} {...props}>{children??<ChevronRight size={14}/>}</li>;}
function BreadcrumbEllipsis({className,...props}:React.ComponentProps<'span'>){return <span data-slot="breadcrumb-ellipsis" aria-hidden="true" className={cn('cn-breadcrumb-ellipsis',className)} {...props}><MoreHorizontal size={16}/><span className="sr-only">More</span></span>;}
export {Breadcrumb,BreadcrumbList,BreadcrumbItem,BreadcrumbLink,BreadcrumbPage,BreadcrumbSeparator,BreadcrumbEllipsis};
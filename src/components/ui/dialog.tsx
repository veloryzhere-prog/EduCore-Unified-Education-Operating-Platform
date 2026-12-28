'use client';
import * as React from 'react';
import {Dialog as Primitive} from 'radix-ui';
import {X} from 'lucide-react';
import {cn} from '@/lib/utils';
function Dialog(props:React.ComponentProps<typeof Primitive.Root>){return <Primitive.Root data-slot="dialog" {...props}/>;}
function DialogTrigger(props:React.ComponentProps<typeof Primitive.Trigger>){return <Primitive.Trigger data-slot="dialog-trigger" {...props}/>;}
function DialogPortal(props:React.ComponentProps<typeof Primitive.Portal>){return <Primitive.Portal data-slot="dialog-portal" {...props}/>;}
function DialogClose(props:React.ComponentProps<typeof Primitive.Close>){return <Primitive.Close data-slot="dialog-close" {...props}/>;}
function DialogOverlay({className,...props}:React.ComponentProps<typeof Primitive.Overlay>){return <Primitive.Overlay data-slot="dialog-overlay" className={cn('cn-dialog-overlay',className)} {...props}/>;}
function DialogContent({className,children,showCloseButton=true,...props}:React.ComponentProps<typeof Primitive.Content>&{showCloseButton?:boolean}){return <DialogPortal><DialogOverlay/><Primitive.Content data-slot="dialog-content" className={cn('cn-dialog-content',className)} {...props}>{children}{showCloseButton&&<Primitive.Close data-slot="dialog-close" className="cn-dialog-close" aria-label="Close"><X size={17}/></Primitive.Close>}</Primitive.Content></DialogPortal>;}
function DialogHeader({className,...props}:React.ComponentProps<'div'>){return <div data-slot="dialog-header" className={cn('cn-dialog-header',className)} {...props}/>;}
function DialogFooter({className,...props}:React.ComponentProps<'div'>){return <div data-slot="dialog-footer" className={cn('cn-dialog-footer',className)} {...props}/>;}
function DialogTitle({className,...props}:React.ComponentProps<typeof Primitive.Title>){return <Primitive.Title data-slot="dialog-title" className={cn('cn-dialog-title',className)} {...props}/>;}
function DialogDescription({className,...props}:React.ComponentProps<typeof Primitive.Description>){return <Primitive.Description data-slot="dialog-description" className={cn('cn-dialog-description',className)} {...props}/>;}
export {Dialog,DialogTrigger,DialogPortal,DialogClose,DialogOverlay,DialogContent,DialogHeader,DialogFooter,DialogTitle,DialogDescription};
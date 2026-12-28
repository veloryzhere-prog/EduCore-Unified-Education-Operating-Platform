'use client';
import * as React from 'react';
import {Accordion as Primitive} from 'radix-ui';
import {ChevronDown} from 'lucide-react';
import {cn} from '@/lib/utils';
function Accordion({className,...props}:React.ComponentProps<typeof Primitive.Root>){return <Primitive.Root data-slot="accordion" className={cn('cn-accordion',className)} {...props}/>;}
function AccordionItem({className,...props}:React.ComponentProps<typeof Primitive.Item>){return <Primitive.Item data-slot="accordion-item" className={cn('cn-accordion-item',className)} {...props}/>;}
function AccordionTrigger({className,children,...props}:React.ComponentProps<typeof Primitive.Trigger>){return <Primitive.Header className="cn-accordion-header"><Primitive.Trigger data-slot="accordion-trigger" className={cn('cn-accordion-trigger',className)} {...props}>{children}<ChevronDown className="cn-accordion-icon" size={16}/></Primitive.Trigger></Primitive.Header>;}
function AccordionContent({className,...props}:React.ComponentProps<typeof Primitive.Content>){return <Primitive.Content data-slot="accordion-content" className={cn('cn-accordion-content',className)} {...props}/>;}
export {Accordion,AccordionItem,AccordionTrigger,AccordionContent};
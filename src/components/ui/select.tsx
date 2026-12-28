'use client';
import * as React from 'react';
import {Select as Primitive} from 'radix-ui';
import {Check,ChevronDown,ChevronUp} from 'lucide-react';
import {cn} from '@/lib/utils';
function Select(props:React.ComponentProps<typeof Primitive.Root>){return <Primitive.Root data-slot="select" {...props}/>;}
function SelectGroup(props:React.ComponentProps<typeof Primitive.Group>){return <Primitive.Group data-slot="select-group" {...props}/>;}
function SelectValue(props:React.ComponentProps<typeof Primitive.Value>){return <Primitive.Value data-slot="select-value" {...props}/>;}
function SelectTrigger({className,children,...props}:React.ComponentProps<typeof Primitive.Trigger>){return <Primitive.Trigger data-slot="select-trigger" className={cn('cn-select-trigger',className)} {...props}>{children}<Primitive.Icon asChild><ChevronDown size={15}/></Primitive.Icon></Primitive.Trigger>;}
function SelectContent({className,children,position='popper',...props}:React.ComponentProps<typeof Primitive.Content>){return <Primitive.Portal><Primitive.Content data-slot="select-content" position={position} className={cn('cn-select-content',className)} {...props}><Primitive.ScrollUpButton className="cn-select-scroll"><ChevronUp size={14}/></Primitive.ScrollUpButton><Primitive.Viewport className="cn-select-viewport">{children}</Primitive.Viewport><Primitive.ScrollDownButton className="cn-select-scroll"><ChevronDown size={14}/></Primitive.ScrollDownButton></Primitive.Content></Primitive.Portal>;}
function SelectLabel({className,...props}:React.ComponentProps<typeof Primitive.Label>){return <Primitive.Label data-slot="select-label" className={cn('cn-select-label',className)} {...props}/>;}
function SelectItem({className,children,...props}:React.ComponentProps<typeof Primitive.Item>){return <Primitive.Item data-slot="select-item" className={cn('cn-select-item',className)} {...props}><Primitive.ItemText>{children}</Primitive.ItemText><Primitive.ItemIndicator className="cn-select-indicator"><Check size={14}/></Primitive.ItemIndicator></Primitive.Item>;}
function SelectSeparator({className,...props}:React.ComponentProps<typeof Primitive.Separator>){return <Primitive.Separator data-slot="select-separator" className={cn('cn-select-separator',className)} {...props}/>;}
export {Select,SelectGroup,SelectValue,SelectTrigger,SelectContent,SelectLabel,SelectItem,SelectSeparator};
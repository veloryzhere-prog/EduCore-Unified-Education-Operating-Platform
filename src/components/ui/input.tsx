import * as React from 'react';
import {cn} from '@/lib/utils';
function Input({className,type='text',...props}:React.ComponentProps<'input'>){return <input data-slot="input" type={type} className={cn('cn-input',className)} {...props}/>;}
function Textarea({className,...props}:React.ComponentProps<'textarea'>){return <textarea data-slot="textarea" className={cn('cn-textarea',className)} {...props}/>;}
export {Input,Textarea};
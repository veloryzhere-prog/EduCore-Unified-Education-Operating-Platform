import * as React from 'react';
import {cva,type VariantProps} from 'class-variance-authority';
import {cn} from '@/lib/utils';
const alertVariants=cva('cn-alert',{variants:{variant:{default:'cn-alert-default',info:'cn-alert-info',success:'cn-alert-success',warning:'cn-alert-warning',destructive:'cn-alert-destructive'}},defaultVariants:{variant:'default'}});
function Alert({className,variant='default',...props}:React.ComponentProps<'div'>&VariantProps<typeof alertVariants>){return <div role="status" data-slot="alert" data-variant={variant} className={cn(alertVariants({variant}),className)} {...props}/>;}
function AlertTitle({className,...props}:React.ComponentProps<'div'>){return <div data-slot="alert-title" className={cn('cn-alert-title',className)} {...props}/>;}
function AlertDescription({className,...props}:React.ComponentProps<'div'>){return <div data-slot="alert-description" className={cn('cn-alert-description',className)} {...props}/>;}
export {Alert,AlertTitle,AlertDescription,alertVariants};
import * as React from 'react';
import {cva,type VariantProps} from 'class-variance-authority';
import {Slot} from 'radix-ui';
import {cn} from '@/lib/utils';

export const buttonVariants=cva('cn-button inline-flex items-center justify-center gap-2 whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none',{
 variants:{
  variant:{
   default:'cn-button-variant-default',
   secondary:'cn-button-variant-secondary',
   outline:'cn-button-variant-outline',
   ghost:'cn-button-variant-ghost',
   destructive:'cn-button-variant-destructive',
   link:'cn-button-variant-link'
  },
  size:{
   xs:'cn-button-size-xs',
   sm:'cn-button-size-sm',
   default:'cn-button-size-default',
   lg:'cn-button-size-lg',
   icon:'cn-button-size-icon',
   'icon-sm':'cn-button-size-icon-sm',
   'icon-xs':'cn-button-size-icon-xs'
  }
 },
 defaultVariants:{variant:'default',size:'default'}
});

export type ButtonProps=Omit<React.ComponentProps<'button'>,'size'>&VariantProps<typeof buttonVariants>&{asChild?:boolean};

export function Button({className,variant,size,asChild=false,type='button',...props}:ButtonProps){
 const classes=cn(buttonVariants({variant,size}),className);
 if(asChild){
  return <Slot.Root data-slot="button" data-variant={variant||'default'} data-size={size||'default'} className={classes} {...props}/>;
 }
 return <button data-slot="button" data-variant={variant||'default'} data-size={size||'default'} type={type} className={classes} {...props}/>;
}

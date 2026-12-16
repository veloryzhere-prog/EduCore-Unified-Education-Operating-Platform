// Adapted from lets-learn-lms-main/frontend/components/ui/empty-state.tsx (MIT).
import type {LucideIcon} from 'lucide-react';
import type {ReactNode,ComponentProps} from 'react';
interface EmptyStateProps extends Omit<ComponentProps<'div'>,'title'>{icon?:LucideIcon;title:ReactNode;description?:ReactNode;action?:ReactNode;size?:'default'|'sm'}
export function EmptyState({icon:Icon,title,description,action,size='default',className,...props}:EmptyStateProps){return <div data-slot="empty-state" className={'ref-empty '+(size==='sm'?'compact ':'')+(className||'')} {...props}>{Icon?<span className="ref-empty-icon"><Icon aria-hidden="true" size={22}/></span>:null}<div><p className="ref-empty-title">{title}</p>{description?<p className="ref-empty-description">{description}</p>:null}</div>{action?<div className="ref-empty-actions">{action}</div>:null}</div>}

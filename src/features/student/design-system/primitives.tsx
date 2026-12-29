import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';

type Tone = 'surface' | 'lavender' | 'sunshine' | 'mint';

export function StudentButton({ children, variant='primary', pending=false, disabled, type='button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary'|'secondary'; pending?: boolean }) {
  return <button {...props} type={type} className="ec2-button" data-variant={variant} disabled={disabled||pending} aria-busy={pending||undefined}>{children}</button>;
}

export function StudentField({ id, label, hint, error, ...props }: InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; hint?: string; error?: string }) {
  const description=[props['aria-describedby'],hint&&id+'-hint',error&&id+'-error'].filter(Boolean).join(' ')||undefined;
  return <div className="ec2-field">
    <label className="ec2-label" htmlFor={id}>{label}</label>
    <input {...props} id={id} className="ec2-input" aria-invalid={error?true:props['aria-invalid']} aria-describedby={description}/>
    {hint&&<span className="ec2-help" id={id+'-hint'}>{hint}</span>}
    {error&&<span className="ec2-error" id={id+'-error'}>{error}</span>}
  </div>;
}

export function StudentCard({ children, tone='surface' }: { children: ReactNode; tone?: Tone }) {
  return <section className="ec2-card" data-tone={tone}>{children}</section>;
}

export function StudentNotice({ title, message, action }: { title:string; message:string; action?:ReactNode }) {
  return <aside className="ec2-notice" aria-label={title}><div className="ec2-notice-copy"><strong>{title}</strong><p>{message}</p></div>{action}</aside>;
}

/** The parent owns loading status/aria-busy. Never render fake navigation or fake data. */
export function StudentSkeleton({ width='100%', height=16 }: {width?:string|number;height?:number}) {
  return <span aria-hidden="true" className="ec2-skeleton" style={{width,height}}/>;
}

export function StudentResourceTile({ title, description, tone='lavender', artwork, action }: { title:string; description:string; tone?:Tone; artwork?:ReactNode; action:ReactNode }) {
  return <StudentCard tone={tone}><div className="ec2-resource">{artwork&&<div className="ec2-resource-art" aria-hidden="true">{artwork}</div>}<h2>{title}</h2><p>{description}</p>{action}</div></StudentCard>;
}

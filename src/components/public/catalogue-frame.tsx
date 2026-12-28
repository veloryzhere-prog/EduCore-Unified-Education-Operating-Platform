import Link from 'next/link';
import type {ReactNode} from 'react';
import {EduCoreLandingNav} from '@/components/public/landing-navigation';
import {LandingAuthGate} from '@/components/public/landing-auth-gate';
import {trustLinks} from '@/lib/trust-content';
export function PublicCatalogueFrame({children}:{children:ReactNode}){
 return <LandingAuthGate signedIn={false}><div className="ec-public-editorial ec-public-discovery"><EduCoreLandingNav/><main id="main" className="ec-public-catalogue-main">{children}</main><footer className="ec-public-footer"><div className="ec-public-discovery-footer"><Link href="/" className="ec-public-wordmark">EduCore<span>.</span></Link><Link href="/courses">Courses</Link><Link href="/batches">Batches</Link><Link href="/help">Help centre</Link></div><nav className="ec-public-policy" aria-label="Policies and support">{trustLinks.map(l=><Link href={l.href} key={l.href}>{l.title}</Link>)}<Link href="/sitemap">Sitemap</Link></nav></footer></div></LandingAuthGate>;
}

import type {MetadataRoute} from 'next';
import {crawlerDisallow} from '@/lib/route-policy.mjs';
export default function robots():MetadataRoute.Robots{const origin=process.env.APP_ORIGIN||'https://educore-unified-education-operating-platform.aryanrajsingh12on.workers.dev';return {rules:{userAgent:'*',allow:'/',disallow:[...crawlerDisallow]},sitemap:new URL('/sitemap.xml',origin).href}}


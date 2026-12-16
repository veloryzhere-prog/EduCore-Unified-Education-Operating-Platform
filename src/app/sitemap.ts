import type {MetadataRoute} from 'next';import {publicRoutes} from '@/lib/trust-content';
export default function sitemap():MetadataRoute.Sitemap{const origin=process.env.APP_ORIGIN||'https://educore-unified-education-operating-platform.aryanrajsingh12on.workers.dev';return publicRoutes.map(r=>({url:new URL(r.href,origin).href}))}

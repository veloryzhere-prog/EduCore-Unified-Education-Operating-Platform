import type {MetadataRoute} from 'next';
export default function robots():MetadataRoute.Robots{const origin=process.env.APP_ORIGIN||'https://educore-unified-education-operating-platform.aryanrajsingh12on.workers.dev';return {rules:{userAgent:'*',allow:'/',disallow:['/student','/admin','/teacher','/parent','/institution-workspaces','/workspaces','/account','/security','/auth','/api','/orders','/checkout','/cart','/profile','/learning','/assessments','/discussions','/classes','/calendar','/whiteboard','/commerce']},sitemap:new URL('/sitemap.xml',origin).href}}


import type {NextConfig} from 'next';
const protectedPaths=['home','study','my-batches','student','admin','teacher','parent','institution-workspaces','workspaces','account','security','auth','orders','checkout','cart','profile','learning','assessments','discussions','classes','calendar','whiteboard','commerce','notifications'];
const config:NextConfig={poweredByHeader:false,async headers(){return [{source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'X-Frame-Options',value:'DENY'},...(process.env.NODE_ENV==='production'?[{key:'Strict-Transport-Security',value:'max-age=31536000'}]:[])]},...protectedPaths.map(p=>({source:'/'+p+'/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'},{key:'Cache-Control',value:'private, no-store'}]}))]}};
export default config;


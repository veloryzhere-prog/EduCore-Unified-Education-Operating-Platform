// Explicitly acquire the reviewed library candidates in this repository, never use --force.
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const manifest=JSON.parse(readFileSync('package.json','utf8'));
if(manifest.name!=='educore')throw Error('Run this command from the EduCore repository root.');
const npm=process.platform==='win32'?'npm.cmd':'npm';
function run(args){const result=spawnSync(npm,args,{stdio:'inherit',shell:process.platform==='win32'});if(result.error||result.status!==0)throw Error('Stopped at npm '+args.join(' ')+'. Resolve the reported error before continuing; no peer dependency overrides.');}
run(['install']);
const groups=[
 ['UI foundation',['tailwindcss','@tailwindcss/postcss','postcss','radix-ui','class-variance-authority','clsx','tailwind-merge','tailwindcss-animate','@tanstack/react-table','@tanstack/react-query','react-hook-form','@hookform/resolvers','zod','motion']],
 ['Academic authoring',['@tiptap/core','@tiptap/react','@tiptap/pm','@tiptap/starter-kit','@tiptap/extension-mathematics','@excalidraw/excalidraw','katex','pdfjs-dist','tesseract.js','dompurify']],
 ['Classroom and analytics',['livekit-client','livekit-server-sdk','@livekit/components-react','@livekit/components-styles','hls.js','echarts','date-fns','web-push']],
 ['Commercial and AI',['razorpay','resend','@google/genai','groq-sdk','openai']],
];
for(const [name,packages] of groups){console.log('\nEduCore / '+name);run(['install','--save-exact',...packages]);}
run(['install','--save-dev','--save-exact','shadcn','@playwright/test','vitest','@axe-core/playwright','@types/katex','@types/web-push']);
run(['ls','--depth=0']);
run(['run','verify']);
run(['run','build']);
console.log('Dependency resolution and local Next.js build passed. Commit package.json and package-lock.json after review. Module integrations and Cloudflare preview still require testing.');

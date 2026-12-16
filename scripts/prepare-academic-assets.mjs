import {mkdir,copyFile,cp,access} from 'node:fs/promises';
import {resolve} from 'node:path';
const source=resolve('node_modules/pdfjs-dist'),destination=resolve('public/academic-assets/vendor');
await mkdir(destination,{recursive:true});
for(const f of ['pdf.mjs','pdf.worker.mjs'])await copyFile(resolve(source,'build',f),resolve(destination,f));
for(const name of ['cmaps','standard_fonts','wasm','iccs']){try{await access(resolve(source,name))}catch{continue}await cp(resolve(source,name),resolve(destination,name),{recursive:true});}
console.log('Prepared pinned PDF.js browser and worker assets');

await cp(resolve('node_modules/@excalidraw/excalidraw/dist/prod/fonts'),resolve(destination,'excalidraw-fonts'),{recursive:true});

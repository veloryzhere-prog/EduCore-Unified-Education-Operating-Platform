import * as pdfjs from './vendor/pdf.mjs';
pdfjs.GlobalWorkerOptions.workerSrc='/academic-assets/vendor/pdf.worker.mjs';
const p=new URLSearchParams(location.search),scope=new URLSearchParams(),uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const status=document.querySelector('#status'),canvas=document.querySelector('#canvas'),prev=document.querySelector('#prev'),next=document.querySelector('#next'),pageLabel=document.querySelector('#page'),download=document.querySelector('#download');
let doc=null,current=1,busy=false;
async function render(){
 if(!doc||busy)return;busy=true;prev.disabled=next.disabled=true;
 try{const page=await doc.getPage(current),viewport=page.getViewport({scale:Math.min(1.5,1800/Math.max(page.view[2]-page.view[0],page.view[3]-page.view[1]))});canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);await page.render({canvas,canvasContext:canvas.getContext('2d'),viewport}).promise;pageLabel.textContent=current+' / '+doc.numPages;status.textContent='';}catch{status.textContent='Page could not be rendered.'}finally{busy=false;prev.disabled=current<=1;next.disabled=current>=doc.numPages}
}
try{for(const k of ['org','batch','activity']){const v=p.get(k);if(!v||!uuid.test(v))throw Error('Invalid document');scope.set(k,v)}const back=new URLSearchParams({org:scope.get('org'),batch:scope.get('batch')});document.querySelector('#back').href='/learning?'+back;const url='/learning/material?'+scope;const response=await fetch(url,{credentials:'same-origin',cache:'no-store'});if(!response.ok)throw Error('Document unavailable');const bytes=new Uint8Array(await response.arrayBuffer());doc=await pdfjs.getDocument({data:bytes,isEvalSupported:false,cMapUrl:'/academic-assets/vendor/cmaps/',cMapPacked:true,standardFontDataUrl:'/academic-assets/vendor/standard_fonts/',wasmUrl:'/academic-assets/vendor/wasm/',enableXfa:false}).promise;download.href=url;download.hidden=false;await render();}catch{status.textContent='Unable to open this PDF. Verify your enrollment or sign in again.'}
prev.addEventListener('click',()=>{if(!busy&&current>1){current--;render()}});
next.addEventListener('click',()=>{if(doc&&!busy&&current<doc.numPages){current++;render()}});
window.addEventListener('pagehide',()=>{doc?.destroy();canvas.width=canvas.height=0});

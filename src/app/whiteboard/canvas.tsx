'use client';
import dynamic from 'next/dynamic';
import {useRef} from 'react';
import {boardAction} from './actions';
import {safeBoard} from '@/lib/academic/board.mjs';
import '@excalidraw/excalidraw/index.css';
const Drawing=dynamic(async()=>{(window as Window & {EXCALIDRAW_ASSET_PATH?:string}).EXCALIDRAW_ASSET_PATH='/academic-assets/vendor/excalidraw-fonts/';return (await import('@excalidraw/excalidraw')).Excalidraw},{ssr:false,loading:()=> <p>Loading drawing engine…</p>});
export function BoardCanvas({id,org,batch,revision,elements,editable}:{id:string;org:string;batch:string;revision:number;elements:unknown;editable:boolean}){
 const input=useRef<HTMLInputElement>(null);
 return <><div style={{height:'min(70vh,680px)',minHeight:340,border:'1px solid #cbd5d1',borderRadius:12,overflow:'hidden'}}><Drawing initialData={{elements:safeBoard(elements),scrollToContent:true}} viewModeEnabled={!editable} validateEmbeddable={false} handleKeyboardGlobally={false} onChange={els=>{if(input.current)input.current.value=JSON.stringify(safeBoard(els))}}/></div>{editable&&<form action={boardAction} className="fields"><input type="hidden" name="op" value="save"/><input type="hidden" name="org" value={org}/><input type="hidden" name="batch" value={batch}/><input type="hidden" name="id" value={id}/><input type="hidden" name="revision" value={revision}/><input ref={input} type="hidden" name="elements" defaultValue={JSON.stringify(safeBoard(elements))}/><button className="button">Save drawing snapshot</button><p className="small muted">Shapes, handwritten strokes and text are saved. Images, external links and embedded websites are excluded. Live collaboration is not enabled.</p></form>}</>
}
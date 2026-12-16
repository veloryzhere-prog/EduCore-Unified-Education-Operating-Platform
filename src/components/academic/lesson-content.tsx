import {Fragment,type ReactNode} from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
export function MathText({text}:{text:string}){
 return <>{text.split(/(\$\$[\s\S]{1,2000}?\$\$)/g).map((part,i)=>{
  if(part.startsWith('$$')&&part.endsWith('$$')&&part.length>4){
   try{return <span key={i} style={{display:'block',overflowX:'auto'}} dangerouslySetInnerHTML={{__html:katex.renderToString(part.slice(2,-2),{displayMode:true,trust:false,throwOnError:true,maxExpand:100,maxSize:10})}}/>}catch{return <code key={i}>{part}</code>}
  }
  return <Fragment key={i}>{part}</Fragment>
 })}</>
}
type DocNode={type?:unknown;text?:unknown;content?:unknown;marks?:unknown;attrs?:unknown};
export function LessonContent({document,text}:{document:unknown;text:string}){
 let count=0;
 function render(v:unknown,depth=0):ReactNode{
  if(depth>20||++count>5000||!v||typeof v!=='object')return null;
  const n=v as DocNode;
  const children=Array.isArray(n.content)?n.content.map((c,i)=><Fragment key={i}>{render(c,depth+1)}</Fragment>):null;
  if(n.type==='text'&&typeof n.text==='string'){
   let out:ReactNode=<MathText text={n.text}/>;
   if(Array.isArray(n.marks))for(const m of n.marks.slice(0,8)){if(m?.type==='bold')out=<strong>{out}</strong>;if(m?.type==='italic')out=<em>{out}</em>;if(m?.type==='strike')out=<s>{out}</s>;if(m?.type==='code')out=<code>{n.text}</code>;if(m?.type==='underline')out=<u>{out}</u>}
   return out;
  }
  switch(n.type){case 'doc':return <>{children}</>;case 'paragraph':return <p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{children}</p>;case 'heading':return <h3>{children}</h3>;case 'bulletList':return <ul>{children}</ul>;case 'orderedList':return <ol>{children}</ol>;case 'listItem':return <li>{children}</li>;case 'blockquote':return <blockquote>{children}</blockquote>;case 'codeBlock':return <pre style={{whiteSpace:'pre-wrap'}}>{children}</pre>;case 'horizontalRule':return <hr/>;case 'hardBreak':return <br/>;default:return <>{children}</>}
 }
 return <div>{document&&typeof document==='object'&&(document as DocNode).type==='doc'?render(document):<p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}><MathText text={text}/></p>}</div>
}

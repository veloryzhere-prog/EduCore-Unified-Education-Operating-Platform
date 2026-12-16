'use client';
import {useState} from 'react';
import Link from 'next/link';
import {CreditCard,Smartphone,CheckCircle2,LockKeyhole,ArrowRight} from 'lucide-react';
export function DemoCheckout({slug,title,amount}:{slug:string;title:string;amount:string}){
 const [method,setMethod]=useState('UPI'),[done,setDone]=useState(false);
 function finish(){try{const key='educore-demo-batches';const list=JSON.parse(localStorage.getItem(key)||'[]');localStorage.setItem(key,JSON.stringify(Array.from(new Set([...(Array.isArray(list)?list:[]),slug]))))}catch{}setDone(true)}
 return <div className="ec-checkout"><div className="ec-preview-tag">DEMO CHECKOUT</div>{done?<div role="status" className="ec-checkout-success"><CheckCircle2 size={44}/><h2>Demo enrollment complete</h2><p>No payment was collected. This is a preview of the purchase experience.</p><Link className="ec-action" href="/study">Go to Study <ArrowRight size={16}/></Link></div>:<><h2>Order summary</h2><div className="ec-checkout-total"><span>{title}</span><strong>{amount}</strong></div><h3>Choose payment method</h3>{['UPI','Card','Net banking'].map(m=><button key={m} type="button" onClick={()=>setMethod(m)} aria-pressed={method===m} className={'ec-payment-option '+(method===m?'selected':'')}>{m==='UPI'?<Smartphone size={20}/>:<CreditCard size={20}/>}<span>{m}</span><span className="ec-radio"/></button>)}<p className="ec-demo-notice"><LockKeyhole size={15}/> Simulation only. No payment details required.</p><button className="ec-action" onClick={finish}>Complete demo purchase <ArrowRight size={16}/></button></>}</div>
}
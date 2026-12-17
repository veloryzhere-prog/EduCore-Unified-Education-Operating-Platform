'use client';
import {useState} from 'react';
import Script from 'next/script';
type Options={key:string;amount:number;currency:string;order_id:string;name:string;handler:()=>void;modal:{ondismiss:()=>void}};
export function CheckoutButton({providerKey,order,amount}:{providerKey:string;order:string;amount:number}){
 const [loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[failed,setFailed]=useState(false);
 return <><Script src="https://checkout.razorpay.com/v1/checkout.js" onReady={()=>setLoaded(true)} onError={()=>setFailed(true)}/>
 <button className="button" disabled={!loaded||busy} onClick={()=>{const Razorpay=(window as unknown as {Razorpay?:new(o:Options)=>{open:()=>void}}).Razorpay;if(!Razorpay)return;setBusy(true);try{new Razorpay({key:providerKey,amount,currency:'INR',order_id:order,name:'EduCore sandbox',handler:()=>location.reload(),modal:{ondismiss:()=>setBusy(false)}}).open()}catch{setBusy(false);setFailed(true)}}}>Open sandbox checkout</button>
 {failed&&<p role="alert">Payment window unavailable. Please retry later.</p>}</>;
}

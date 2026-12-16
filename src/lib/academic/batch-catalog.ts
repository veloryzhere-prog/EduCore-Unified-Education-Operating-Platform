export const categories=[{id:'jee',label:'JEE'},{id:'neet',label:'NEET'},{id:'class-11',label:'Class 11'},{id:'class-12',label:'Class 12'}] as const;
export const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const price=(p:number)=>p===0?'Free':new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(p/100);
export type BatchListing={id:string;batch_id:string;org_id:string;slug:string;title:string;category:string;description:string;price_paise:number;starts_on:string;valid_until:string;syllabus:string;published:boolean};

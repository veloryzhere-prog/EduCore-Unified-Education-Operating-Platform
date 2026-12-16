import {demoBatches} from './ui-demo';
export const categories=[{id:'modules',name:'Printed modules',description:'Structured chapter practice'},{id:'books',name:'Academic books',description:'Concepts and revision'},{id:'tests',name:'Test packages',description:'Exam-style preparation'},{id:'batches',name:'Learning batches',description:'Complete study programmes'},{id:'plans',name:'Memberships',description:'Explore learning plans'}] as const;
export type Category=typeof categories[number]['id'];
export type Product={id:string;title:string;category:Category;subject:string;description:string;price:number;physical:boolean;theme:string;href?:string;batchSlug?:string};
export const products:Product[]=[
{id:'physics-module',title:'Mechanics Practice Module',category:'modules',subject:'Physics',description:'A sample printed module covering motion, forces and energy with progressive exercises.',price:49900,physical:true,theme:'navy'},
{id:'chemistry-module',title:'Atomic Structure Workbook',category:'modules',subject:'Chemistry',description:'A sample workbook featuring concept checks and chapter exercises.',price:39900,physical:true,theme:'teal'},
{id:'math-module',title:'Algebra Practice Module',category:'modules',subject:'Mathematics',description:'Sample algebra problems, worked examples and revision exercises.',price:44900,physical:true,theme:'plum'},
{id:'biology-book',title:'Biology Concept Companion',category:'books',subject:'Biology',description:'Sample printed reference book for foundational biology concepts.',price:59900,physical:true,theme:'green'},
{id:'physics-book',title:'Physics Revision Companion',category:'books',subject:'Physics',description:'Sample printed chapter summaries and formula revision.',price:54900,physical:true,theme:'navy'},
{id:'digital-revision',title:'Digital Revision Notes',category:'books',subject:'Multi-subject',description:'Explore the existing sample chapter notes in your learning library.',price:19900,physical:false,theme:'teal',href:'/notes'},
{id:'jee-tests',title:'JEE Practice Test Pack',category:'tests',subject:'JEE',description:'Explore sample timed assessments and performance review.',price:79900,physical:false,theme:'plum',href:'/tests'},
{id:'neet-tests',title:'NEET Practice Test Pack',category:'tests',subject:'NEET',description:'Explore sample subject tests and question practice.',price:89900,physical:false,theme:'green',href:'/tests'},
{id:'test-pass',title:'Academic Test Pass',category:'tests',subject:'Multi-subject',description:'Try the sample assessment catalogue and practice workflows.',price:29900,physical:false,theme:'navy',href:'/tests'},
{id:'study-plus',title:'Study Plus · 30-day sample',category:'plans',subject:'Study membership',description:'Preview a learning membership with notes, practice and student support. No recurring billing.',price:49900,physical:false,theme:'teal',href:'/study'},
{id:'study-pro',title:'Study Pro · 90-day sample',category:'plans',subject:'Study membership',description:'Preview an extended learning membership and performance tools. No recurring billing.',price:119900,physical:false,theme:'plum',href:'/performance'},
...demoBatches.map((b):Product=>({id:b.slug,title:b.title,category:'batches',subject:b.subjects.join(' · '),description:b.description||b.subtitle,price:b.price_paise??0,physical:false,theme:'navy',href:'/my-batches',batchSlug:b.slug}))
];
export const productById=(id:string)=>products.find(p=>p.id===id);
export const rupees=(paise:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2,minimumFractionDigits:0}).format(paise/100);

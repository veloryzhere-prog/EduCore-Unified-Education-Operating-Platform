'use client';
import {useEffect,useRef,useState} from 'react';
import * as echarts from 'echarts';
type Grade={label:string;score:number;max:number};
export function GradeChart({grades}:{grades:Grade[]}){
 const el=useRef<HTMLDivElement>(null),[failed,setFailed]=useState(false);
 useEffect(()=>{if(!el.current||!grades.length)return;let chart:ReturnType<typeof echarts.init>|undefined;let observer:ResizeObserver|undefined;
 try{chart=echarts.init(el.current,undefined,{renderer:'svg'});chart.setOption({aria:{enabled:true},animation:false,grid:{left:50,right:20,bottom:50,top:15},xAxis:{type:'category',data:grades.map(g=>g.label),axisLabel:{overflow:'truncate',width:100}},yAxis:{type:'value',min:0,max:100,name:'%'},tooltip:{trigger:'axis'},series:[{type:'bar',data:grades.map(g=>Math.round(100*g.score/g.max)),itemStyle:{color:'#246451'}}]});observer=new ResizeObserver(()=>chart?.resize());observer.observe(el.current)}catch{setFailed(true)}
 return()=>{observer?.disconnect();chart?.dispose()};},[grades]);
 if(!grades.length)return null;
 return <section className="panel"><h2>My graded performance</h2>{failed?<p>Chart unavailable; results are listed below.</p>:<div ref={el} role="img" aria-label="Percentage scores from submitted exams and graded assignments" style={{height:260,width:'100%'}}/>}<div className="course-list">{grades.map((g,i)=><div key={i}><span>{g.label}</span><strong>{g.score} / {g.max}</strong></div>)}</div></section>
}

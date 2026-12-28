'use client';
import {useEffect,useMemo,useState} from 'react';
import {Award,BookOpen,BookmarkCheck,ClipboardCheck,Lightbulb,Medal,Sparkles,Target} from 'lucide-react';
import {history,practiceHistory,readIds,savedQuestions} from '@/lib/academic-local';
import {Badge} from '@/components/ui/badge';
import {Card} from '@/components/ui/card';
import {Empty,EmptyDescription,EmptyHeader,EmptyMedia,EmptyTitle} from '@/components/ui/empty';
import {Progress} from '@/components/ui/progress';
import {Tabs,TabsList,TabsTrigger} from '@/components/ui/tabs';
type Activity={tests:number;chapters:number;questions:number;saved:number};
type Filter='All badges'|'Earned'|'In progress';
const definitions=[
 {id:'first-test',title:'First assessment',description:'Complete your first sample assessment.',group:'Assessments',target:1,key:'tests' as const,icon:ClipboardCheck,colour:'honey'},
 {id:'chapter-explorer',title:'Chapter explorer',description:'Read three different study chapters.',group:'Learning',target:3,key:'chapters' as const,icon:BookOpen,colour:'sage'},
 {id:'practice-starter',title:'Practice starter',description:'Try five distinct practice questions.',group:'Practice',target:5,key:'questions' as const,icon:Lightbulb,colour:'peach'},
 {id:'revision-shelf',title:'Revision shelf',description:'Save three questions for later review.',group:'Revision',target:3,key:'saved' as const,icon:BookmarkCheck,colour:'lavender'}
] as const;
export function StudentBadges(){
 const [activity,setActivity]=useState<Activity|null>(null);
 const [filter,setFilter]=useState<Filter>('All badges');
 useEffect(()=>{setActivity({tests:history().length,chapters:new Set(readIds()).size,questions:new Set(practiceHistory().map(item=>item.id)).size,saved:savedQuestions().length})},[]);
 const badges=useMemo(()=>definitions.map(item=>({...item,value:activity?.[item.key]||0,earned:(activity?.[item.key]||0)>=item.target})),[activity]);
 const earned=badges.filter(item=>item.earned).length;
 const visible=badges.filter(item=>filter==='All badges'||(filter==='Earned'?item.earned:!item.earned));
 return <div className="ec-campusly-page ec-student-badges">
  <header className="ph"><div><div className="crumb">MY LEARNING <span aria-hidden="true">/</span> MILESTONES</div><h1>Explore badges</h1><p>Small signs of progress from the work you have already done.</p></div><Badge variant="secondary" className="ec-badge-total"><Award size={18}/>{activity?earned:'—'} of {definitions.length} earned</Badge></header>
  <Card asChild className="ec-badge-overview card"><section><div className="ec-badge-overview-icon"><Medal size={28}/></div><div className="ec-badge-overview-copy"><span className="ec-planner-section-kicker">YOUR LEARNING MILESTONES</span><h2>Progress worth noticing.</h2><p>Badges are based on your practice and reading activity recorded in this browser. They are personal milestones, not official certificates or academic results.</p></div><div className="ec-badge-overview-progress"><strong>{activity?Math.round(earned/definitions.length*100):0}%</strong><span>milestones earned</span><div><i style={{width:(activity?earned/definitions.length*100:0)+'%'}}/></div></div></section></Card>
  <div className="ec-badge-toolbar"><div><h2>Your badge collection</h2><p>Keep learning at your own pace. Each badge shows the activity needed to earn it.</p></div><Tabs value={filter} onValueChange={value=>setFilter(value as Filter)} className="ec-badge-filters">
    <TabsList aria-label="Filter badges">
     {(['All badges','Earned','In progress'] as const).map(item=><TabsTrigger key={item} value={item}>{item}</TabsTrigger>)}
    </TabsList>
   </Tabs></div>
  {activity===null?<Empty className="ec-cp-empty" role="status"><EmptyMedia variant="icon"><Award size={24}/></EmptyMedia><EmptyHeader><EmptyTitle>Checking your learning milestones…</EmptyTitle><EmptyDescription>Your activity is being collected from this device.</EmptyDescription></EmptyHeader></Empty>:visible.length?<div className="ec-badge-grid">{visible.map(item=>{const Icon=item.icon;const progress=Math.min(item.value,item.target);return <Card asChild className={'card ec-badge-card '+(item.earned?'earned':'')} key={item.id}><article><header><span className={'ec-badge-icon '+item.colour}><Icon size={25}/></span><Badge variant={item.earned?'success':'secondary'} className="pill">{item.earned?'Earned':'In progress'}</Badge></header><div><span className="ec-badge-group">{item.group}</span><h3>{item.title}</h3><p>{item.description}</p></div><div className="ec-badge-progress"><div><span>Progress</span><strong>{progress} / {item.target}</strong></div><Progress value={progress/item.target*100} className="bar"/></div><footer>{item.earned?<span><Sparkles size={15}/> Milestone reached</span>:<span><Target size={15}/> {item.target-progress} more to go</span>}</footer></article></Card>})}</div>:<Empty className="ec-cp-empty"><EmptyMedia variant="icon"><Award size={24}/></EmptyMedia><EmptyHeader><EmptyTitle>No badges in this view.</EmptyTitle><EmptyDescription>Try another filter to see your milestones.</EmptyDescription></EmptyHeader><button className="btn" type="button" onClick={()=>setFilter('All badges')}>View all badges</button></Empty>}
  <section className="ec-badge-note"><BookOpen size={18}/><p>Activity is stored locally on this device for this preview. These badges do not yet sync across devices or represent institution-issued achievements.</p></section>
 </div>;
}

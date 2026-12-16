'use client';
import {useState} from 'react';
import {motion,MotionConfig} from 'motion/react';
import Link from 'next/link';
import {Search,ArrowUpRight} from 'lucide-react';
import {goals} from '@/lib/consumer/goals';
// Layout references: supplied Unacademy goal search and PW exam-category cards.
const tags:Record<string,string[]>={jee:['Class 11','Class 12','Entrance preparation'],neet:['Class 11','Class 12','Entrance preparation'],school:['School','Board exams'],foundation:['Fundamentals','Concept practice'],other:['All subjects']};
export function GoalExplorer(){const [query,setQuery]=useState('');const visible=goals.filter(g=>(g.name+' '+g.detail+' '+tags[g.id].join(' ')).toLowerCase().includes(query.trim().toLowerCase()));return <section className="ref-goal-section" id="goals"><h2>Select your goal / exam</h2><p>Find a learning path for your preparation</p><label className="ref-search"><Search size={21} aria-hidden="true"/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Type the goal / exam you’re preparing for" aria-label="Search your goal"/></label><h3>{query?'Matching goals':'Popular goals'}</h3>{visible.length?<MotionConfig reducedMotion="user"><motion.div layout className="ref-goal-grid">{visible.map(g=><motion.div layout key={g.id} transition={{duration:0.2}}><Link className="ref-goal-card" href={'/courses?goal='+g.id}><span className={'ref-goal-icon ref-icon-'+g.id}>{g.icon}</span><h4>{g.name}</h4><div className="ref-tags">{tags[g.id].map(t=><span key={t}>{t}</span>)}</div><span className="ref-explore">Explore category <ArrowUpRight size={16}/></span></Link></motion.div>)}</motion.div></MotionConfig>:<p role="status">No matching goals. Try searching for school, JEE or NEET.</p>}</section>}

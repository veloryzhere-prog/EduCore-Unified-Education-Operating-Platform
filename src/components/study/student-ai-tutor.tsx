'use client';
import {FormEvent,useState} from 'react';
import {ArrowUp,BookOpen,LoaderCircle,MessageCircle,Plus,Sparkles} from 'lucide-react';
import {askStudyAssistant} from '@/app/ai/actions';
type Turn={id:string;role:'user'|'assistant';content:string};
export function StudentAiTutor(){
 const [messages,setMessages]=useState<Turn[]>([]);
 const [draft,setDraft]=useState('');
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState('');
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const question=draft.trim();
  if(!question||busy||question.length>2000)return;
  const turn:Turn={id:crypto.randomUUID(),role:'user',content:question};
  const next=[...messages,turn].slice(-10);
  setMessages(next);setDraft('');setNotice('');setBusy(true);
  try{
   const result=await askStudyAssistant(next.map(({role,content})=>({role,content:content.slice(0,2000)})));
   if(result.ok&&result.answer){
    const reply:Turn={id:crypto.randomUUID(),role:'assistant',content:result.answer};
    setMessages(current=>[...current,reply].slice(-10));
   }else setNotice(result.message||'The Study Assistant could not complete that request.');
  }catch{
   setNotice('The Study Assistant could not be reached. Your lesson library is still available.');
  }finally{setBusy(false)}
 }
 return <section className="ec-ai-tutor card" data-ai-tutor="true">
  <header className="ec-ai-tutor-heading">
   <span className="ec-ai-tutor-mark"><Sparkles size={19}/></span>
   <div><span className="ec-planner-section-kicker">OPTIONAL AI TUTOR</span><h2>Work through a question.</h2><p>Ask for an explanation, example or step-by-step solution.</p></div>
   <button type="button" className="ec-ai-tutor-clear" onClick={()=>{setMessages([]);setNotice('')}} disabled={busy} aria-label="Clear conversation"><Plus size={16}/> New chat</button>
  </header>
  <div className="ec-ai-tutor-thread" aria-live="polite" aria-relevant="additions text">
   {!messages.length&&<div className="ec-ai-tutor-empty"><BookOpen size={23}/><strong>What would you like to understand?</strong><p>Try “Why does acceleration change when force increases?”</p></div>}
   {messages.map(message=><article className={'ec-ai-tutor-message '+message.role} key={message.id}><span>{message.role==='user'?'You':'EduCore tutor'}</span><p>{message.content}</p></article>)}
   {busy&&<div className="ec-ai-tutor-thinking" role="status"><LoaderCircle size={16}/> Preparing an explanation…</div>}
  </div>
  {notice&&<p className="ec-ai-tutor-notice" role="alert">{notice}</p>}
  <form className="ec-ai-tutor-compose" onSubmit={submit}>
   <label className="sr-only" htmlFor="ec-ai-tutor-input">Your study question</label>
   <textarea id="ec-ai-tutor-input" value={draft} onChange={event=>setDraft(event.target.value.slice(0,2000))} placeholder="Ask a question about a topic…" rows={2} maxLength={2000} disabled={busy}/>
   <button type="submit" aria-label="Send study question" disabled={busy||!draft.trim()}><ArrowUp size={18}/></button>
   <small>{draft.length.toLocaleString('en-IN')} / 2,000</small>
  </form>
  <p className="ec-ai-tutor-privacy"><MessageCircle size={14}/> Prompts are sent to Google Gemini when you submit a question. EduCore requests non-stored interactions and does not save this chat history; the provider’s data handling terms still apply. Do not include names, contact details, passwords or private student records; AI explanations can be mistaken; check important answers against your class material.</p>
 </section>;
}


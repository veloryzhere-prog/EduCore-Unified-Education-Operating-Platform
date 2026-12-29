'use client';
import {useEffect,useState} from 'react';
import {getSupport,savePreferences} from '@/lib/student-support';
export function StudentDisplayPreferences(){
 const [value,setValue]=useState<boolean|null>(null),[saved,setSaved]=useState<boolean|null>(null),[notice,setNotice]=useState('');
 useEffect(()=>{const sync=()=>{const next=getSupport().preferences.reducedMotion;setValue(next);setSaved(next)};sync();window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync)},[]);
 function save(){
  if(value===null)return;
  const ok=savePreferences({...getSupport().preferences,reducedMotion:value});
  if(ok)setSaved(value);
  setNotice(ok?'Display preference saved on this device.':'Could not save the display preference. Browser storage may be unavailable.');
 }
 return <form onSubmit={event=>{event.preventDefault();save()}} className="ec-p5-motion-form"><label className="ec-filko-setting-toggle"><span><strong>Reduce animations</strong><small>Reduce non-essential motion on this browser. System reduced-motion settings are also respected.</small></span><input type="checkbox" checked={value===true} disabled={value===null} onChange={event=>{setValue(event.target.checked);setNotice('')}}/></label><button type="submit" className="btn pri" disabled={value===null||value===saved}>Save display preference</button>{notice&&<p role="status">{notice}</p>}</form>;
}

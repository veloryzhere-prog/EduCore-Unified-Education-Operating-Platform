'use client';
import {useEffect,useState,useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {Heart} from 'lucide-react';
import {setFavorite} from './actions';
import type {FavoriteKind} from './data';
export function FavoriteButton({kind,id,saved,disabled=false,label='item',refresh=true,onSaved}:{kind:FavoriteKind;id:string;saved:boolean;disabled?:boolean;label?:string;refresh?:boolean;onSaved?:(value:boolean)=>void}){
 const [value,setValue]=useState(saved),[error,setError]=useState(false),[pending,start]=useTransition(),router=useRouter();
 useEffect(()=>{setValue(saved);setError(false)},[id,saved]);
 return <span className="ec-favorite-control"><button type="button" className="ec-favorite-button" data-saved={value} aria-pressed={value} aria-label={(value?'Remove from favorites: ':'Add to favorites: ')+label} disabled={disabled||pending} onClick={()=>{setError(false);start(async()=>{try{const r=await setFavorite(kind,id,!value);if(!r.ok){setError(true);return}setValue(!value);onSaved?.(!value);if(refresh)router.refresh()}catch{setError(true)}})}}><Heart aria-hidden="true" size={18} fill={value?'currentColor':'none'}/><span>{pending?'Saving…':value?'Favorited':'Favorite'}</span></button>{error&&<small role="alert">Could not save. Try again.</small>}</span>
}

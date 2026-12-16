import {NextRequest,NextResponse} from 'next/server';
import {serverClient} from '@/lib/supabase/server';
export const dynamic='force-dynamic';
const bucket='educore-learning-files';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function path(org:string,batch:string,activity:string){return [org,batch,activity].every(v=>uuid.test(v))?[org,batch,activity,'material.pdf'].join('/'):null}
const response=(status:number)=>new NextResponse(null,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(req:NextRequest){
 const p=req.nextUrl.searchParams,k=path(p.get('org')||'',p.get('batch')||'',p.get('activity')||'');
 if(!k)return response(400);
 const supabase=await serverClient(),{data:{user}}=await supabase.auth.getUser();
 if(!user)return response(401);
 const {data,error}=await supabase.storage.from(bucket).download(k);
 if(error||!data)return response(404);
 return new NextResponse(data,{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="material.pdf"','X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'}});
}
export async function POST(req:NextRequest){
 if(req.headers.get('origin')!==req.nextUrl.origin)return response(403);
 const size=Number(req.headers.get('content-length')||0);
 if(size>6*1024*1024)return response(413);
 const supabase=await serverClient(),{data:{user}}=await supabase.auth.getUser();
 if(!user)return response(401);
 const assurance=await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
 if(assurance.error||assurance.data?.currentLevel!=='aal2')return response(403);
 let f:FormData;try{f=await req.formData()}catch{return response(400)}
 const org=String(f.get('org')||''),batch=String(f.get('batch')||''),activity=String(f.get('activity')||''),k=path(org,batch,activity),file=f.get('file');
 if(!k||!(file instanceof File)||file.size<5||file.size>5*1024*1024||file.type!=='application/pdf'||await file.slice(0,5).text()!=='%PDF-')return response(400);
 const {error}=await supabase.storage.from(bucket).upload(k,file,{contentType:'application/pdf',upsert:false});
 return new NextResponse(null,{status:303,headers:{Location:'/learning?org='+org+'&batch='+batch+'&notice='+(error?'failed':'saved'),'Cache-Control':'private, no-store'}});
}

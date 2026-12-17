export const dynamic='force-dynamic';
export function GET(){return Response.json({status:'ok',service:'educore',scope:'application-liveness'},{headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}})}

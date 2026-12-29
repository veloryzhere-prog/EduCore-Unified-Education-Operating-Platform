import {redirect} from 'next/navigation';
// Preserve existing bookmarks and links; editing now stays on the profile page.
export default async function EditProfile({searchParams}:{searchParams:Promise<{notice?:string}>}){
 const {notice}=await searchParams;
 redirect('/profile?edit=1'+(notice?'&notice='+encodeURIComponent(notice):''));
}

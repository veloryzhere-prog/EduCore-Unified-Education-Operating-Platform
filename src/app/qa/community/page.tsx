import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {StudentCommunityHub} from '@/components/study/student-community-hub';
import type {StudentData} from '@/lib/student-home-data';
export const dynamic='force-dynamic';
const preview:StudentData={
 displayName:'Student preview',
 batches:[{id:'00000000-0000-4000-8000-000000000101',org_id:'00000000-0000-4000-8000-000000000001',title:'JEE Target 2027'},{id:'00000000-0000-4000-8000-000000000102',org_id:'00000000-0000-4000-8000-000000000001',title:'Foundation Mathematics'}],
 classes:[],tasks:[],completed:[],completedActivity:[],goal:'jee',announcements:[],announcementsUnavailable:false,roleLinks:[],unavailable:false
};
export default function CommunityPreview(){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 return <StudyFrame preview active="community"><StudentCommunityHub data={preview}/></StudyFrame>;
}

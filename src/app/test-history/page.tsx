import {access} from '@/lib/access';
import {StudentTestHistoryView,type AttemptRow,type ExamRow} from '@/components/study/student-test-history';
export const dynamic='force-dynamic';
export default async function TestHistory({searchParams}:{searchParams:Promise<{status?:string;q?:string}>}){
 const params=await searchParams;
 const {supabase,user}=await access();
 const attemptsResult=await supabase.from('ec_exam_attempts')
  .select('id,exam_id,started_at,submitted_at,deadline,score,max_score')
  .eq('user_id',user.id)
  .order('started_at',{ascending:false})
  .limit(200);
 const attempts=(attemptsResult.data||[]) as AttemptRow[];
 const examIds=[...new Set(attempts.map(item=>item.exam_id))];
 const examsResult=examIds.length?await supabase.from('ec_exams')
  .select('id,title,duration_minutes,opens_at,closes_at')
  .in('id',examIds):{data:[],error:null};
 const exams=(examsResult.data||[]) as ExamRow[];
 return <StudentTestHistoryView
  email={user.email||undefined}
  attempts={attempts}
  exams={exams}
  pageError={!!(attemptsResult.error||examsResult.error)}
  searchParams={params}
 />;
}

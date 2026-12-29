import {access} from '@/lib/access';
import {StudyFrame} from '@/components/study/studio';
import {learnerAccount,learnerReports} from './data';
import {AccountProgress,AchievementsView,CertificatesView,StudentMoreHub} from './views';
export async function AccountPage({mode}:{mode:string}){const w=await access();if(mode==='certificates')return <StudyFrame email={w.user.email||w.user.phone} active="certificates"><CertificatesView/></StudyFrame>;const account=await learnerAccount(w);const report=mode==='reports'?await learnerReports(w):{rows:[],error:false};return <StudyFrame email={w.user.email||w.user.phone} active={mode}>{mode==='more'?<StudentMoreHub data={account.home} stats={account.stats}/>:mode==='achievements'?<AchievementsView stats={account.stats}/>:<AccountProgress account={account} mode={mode} reports={report.rows} reportsError={report.error}/>}</StudyFrame>}

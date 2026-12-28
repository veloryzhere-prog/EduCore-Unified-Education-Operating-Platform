import '@fontsource-variable/inter';
import {Suspense} from 'react';
import {RouteFeedback} from '@/components/study/route-feedback';
import type {Metadata} from 'next';
import './globals.css';
import './recreation.css';
import './bolt.css';
import './cbt.css';
import './pw-reference.css';
import './student-design.css';
import './institution.css';
import './academic.css';
import './academic-learning.css';
import './student-support.css';
import './student-store.css';
import './institute-operations.css';
import './trust-quality.css';
import './design-refresh.css';
import './landing-page.css';
import './student-os.css';
import './student-dashboard.css';
import './reference-recreation.css';
import './loading.css';
import './platform-design-system.css';
import {MotionPreference} from '@/components/study/motion-preference';

export const metadata:Metadata={
  title:{default:'EduCore — Learn with direction',template:'%s | EduCore'},
  description:'A connected learning space for classes, practice and study resources.'
};

export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en"><body>
    <a className="skip" href="#main">Skip to content</a>
    <MotionPreference/>
    <Suspense fallback={null}><RouteFeedback/></Suspense>
    {children}
  </body></html>;
}

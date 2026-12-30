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
import '@/components/auth/google-identity.css';
import './student-os.css';
import './student-dashboard.css';
import './reference-recreation.css';
import './loading.css';
import './educore-v2.css';
import './campusly-student.css';
import '@/features/student/favorites/styles.css';
import './student-reference.css';
import './student-page-refinements.css';
import './student-practice.css';
import './ui-kit.css';
import './public-editorial.css';
import './student-learning-editorial.css';
import './student-assessment-editorial.css';
import './student-account-editorial.css';
import '@/features/student/design-system/tokens.css';
import '@/features/student/shell/shell.css';
import '@/features/student/free-resources/styles.css';
import '@/features/student/practice/styles.css';
import '@/features/student/connect/styles.css';
import '@/features/student/account/styles.css';
import '@/features/student/release/styles.css';
import '@/features/student/study-desk/styles.css';
import '@/features/student/release/home-compact.css';
import {MotionPreference} from '@/components/study/motion-preference';
import {ClientPreview} from '@/components/public/client-preview';
export const metadata:Metadata={title:{default:'EduCore — Learn with direction',template:'%s | EduCore'},description:'A connected learning space for classes, practice and study resources.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body className="ec-ui-kit"><a className="skip" href="#main">Skip to content</a><MotionPreference/><Suspense fallback={null}><RouteFeedback/></Suspense>{children}<ClientPreview/></body></html>}






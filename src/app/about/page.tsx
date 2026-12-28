import type {Metadata} from 'next';
import {AboutExperience} from '@/components/public/about-experience';

export const metadata:Metadata={
  title:'About EduCore',
  description:'The story and learning philosophy behind EduCore — a connected space for classes, practice, study resources and support.'
};

export default function AboutPage(){
  return <AboutExperience/>;
}

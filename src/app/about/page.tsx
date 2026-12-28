import type {Metadata} from 'next';
import {AboutExperience} from '@/components/public/about-experience';

export const metadata:Metadata={
  title:'About EduCore',
  description:'Discover how EduCore brings classes, practice, study resources and doubt support into one connected learning experience.'
};

export default function AboutPage(){
  return <AboutExperience/>;
}
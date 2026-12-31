import prasanna from '../assets/team/prasanna.webp';
import sairama from '../assets/team/sairama.webp';
import prasanth from '../assets/team/prasanth.webp';

// To use real photos: put the image in src/assets/team/ (jpg/png/webp),
// then change the import above to that file. Portrait (4:5) photos look best.
export interface TeamMember {
  name: string;
  role: string;
  qualification: string;
  experience: string;
  years: string;
  focus: string;
  image: string;
  /** Zoom the photo in (1 = none). Origin is near the face. */
  zoom?: number;
  origin?: string;
  /** CSS object-position for the photo (default: top centre). */
  position?: string;
  /** CSS filter to brighten a dull photo. */
  filter?: string;
}

export const TEAM: TeamMember[] = [
  { name: 'Prasanna Kumar Panda', role: 'Managing Director', qualification: 'MCA', experience: '5+ yrs · Full-Stack & App Developer', years: '5+ yrs', focus: 'Full-Stack & App Developer', image: prasanna },
  { name: 'Sai Rama Doddi', role: 'Founder', qualification: 'MSc (Computer Science)', experience: '5+ yrs · Full-Stack & App Developer', years: '5+ yrs', focus: 'Full-Stack & App Developer', image: sairama, position: '50% 30%', filter: 'brightness(1.16) contrast(1.05) saturate(1.08)' },
  { name: 'Prasanth Patro', role: 'Head of Growth & Digital Marketing', qualification: 'MBA', experience: '8+ yrs experience in Digital Marketing', years: '8+ yrs', focus: 'Digital Marketing', image: prasanth, position: '50% 44%' },
];

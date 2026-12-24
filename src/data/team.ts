import prasanna from '../assets/team/prasanna.jpg';
import sairama from '../assets/team/sairama.jpg';
import prasanth from '../assets/team/prasanth.png';

// To use real photos: put the image in src/assets/team/ (jpg/png/webp),
// then change the import above to that file. Portrait (4:5) photos look best.
export interface TeamMember {
  name: string;
  role: string;
  qualification: string;
  experience: string;
  image: string;
  /** Zoom the photo in (1 = none). Origin is near the face. */
  zoom?: number;
  origin?: string;
  /** CSS object-position for the photo (default: top centre). */
  position?: string;
}

export const TEAM: TeamMember[] = [
  { name: 'Prasanna Kumar Panda', role: 'Managing Director', qualification: 'MCA', experience: '5+ yrs · Full-Stack & App Developer', image: prasanna, position: '0% 0%' },
  { name: 'Sai Rama Doddi', role: 'Founder', qualification: 'MSc (Computer Science)', experience: '5+ yrs · Full-Stack Developer', image: sairama, zoom: 1.45, origin: '50% 52%' },
  { name: 'Prasanth Patro', role: 'Head of Growth & Digital Marketing', qualification: 'MBA', experience: '8 yrs of experience', image: prasanth, zoom: 1.4, origin: '50% 40%' },
];

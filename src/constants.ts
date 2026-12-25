export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  features?: string[];
}

export interface Project {
  id: string;
  title: string;
  category: string;
  image: string;
  url: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  content: string;
  rating: number;
  photo: string;
}

import logoMain from './assets/images/logo-main.webp';
import about1 from './assets/images/about1.webp';
import webImage from './assets/images/web.webp';
import seoImage from './assets/images/seo.webp';
import brandingImage from './assets/images/branding.webp';

export const LOGO = logoMain;
export const ABOUT_IMAGE = about1;
export const WEB_IMAGE = webImage;
export const SEO_IMAGE = seoImage;
export const BRANDING_IMAGE = brandingImage;

export const EDUTECH_URL = 'https://edutech.ascendmedialabs.com/';
export const MAIN_URL = 'https://www.ascendmedialabs.com';
// True when the app is served from the edutech.* subdomain (it opens on the Edutech page).
export const IS_EDUTECH_HOST = typeof window !== 'undefined' && window.location.hostname.startsWith('edutech.');

export const SERVICES: Service[] = [
  {
    id: 'web-dev',
    title: 'Web Development Agency',
    description: 'Custom website development, high-speed website development, and mobile-responsive web design engineered for maximum performance and speed.',
    icon: 'Code2',
    features: ['High-speed website development', 'Mobile-responsive web design', 'React & Next.js Ecosystems', 'Quick Commerce & E-commerce']
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing Services',
    description: 'Comprehensive digital marketing services driving targeted lead generation and maximizing advertising ROI across Meta Ads, Google Ads, and social channels.',
    icon: 'Megaphone',
    features: ['Targeted lead generation', 'Maximize advertising ROI', 'Meta Ads & Google Ads', 'Linkedin Marketing', 'Content Marketing']
  },
  {
    id: 'seo',
    title: 'SEO Marketing',
    description: 'Data-driven SEO marketing designed to drive organic traffic, increase Google rankings, and place your business at the top of search results.',
    icon: 'Search',
    features: ['Increase Google rankings', 'Drive organic traffic', 'Technical Site Audits', 'Keyword Intelligence']
  },
  {
    id: 'branding',
    title: 'UI/UX Branding & Design',
    description: 'Strategic UI/UX branding, iconic logos, and cohesive design systems crafted to elevate customer loyalty and brand authority.',
    icon: 'Palette',
    features: ['UI/UX branding', 'Visual Identity Design', 'Typography Systems', 'UI/UX Interface Design']
  },
  {
    id: 'mobile-app',
    title: 'Android & iOS Applications',
    description: 'Fast, polished mobile applications for Android and iOS, from product idea and UI design to development, launch and support.',
    icon: 'Smartphone',
    features: ['Android App Development', 'iOS App Development', 'Cross-platform Apps', 'App UI/UX Design']
  },
  {
    id: 'creative-design',
    title: 'Image Editing & Video Editing',
    description: 'High-end Image Editing and Video Editing services paired with bespoke poster and advertising creatives for high-conversion campaigns.',
    icon: 'Image',
    features: ['Image Editing', 'Video Editing', 'Poster Design', 'Packaging & Pouch Design']
  },
  {
    id: 'education-career',
    title: 'Education / Career Services',
    description: 'Structured career programs, internships, and technical training solutions for ambitious students and professionals.',
    icon: 'BookOpen',
    features: ['Career & Learning Programs', 'Internship Programs', 'Career Guidance Workshops', 'Training Programs']
  }
];

import inizioImage from './assets/inizio.webp';
import desiImage from './assets/desi.webp';
import gomunchzImage from './assets/gomunchz.webp';
import khushiImage from './assets/khushi.webp';
import royalStandardImage from './assets/images/royal-standard-pub.webp';

export const PROJECTS: Project[] = [
  {
    id: 'royal-standard-pub',
    title: 'The Royal Standard Pub',
    category: 'QR Scanner & Website',
    image: royalStandardImage,
    url: 'https://www.royalstandardpub.co.uk/'
  },
  {
    id: 'inizio',
    title: 'Inizio Interiors',
    category: 'Luxury Interior Design',
    image: inizioImage,
    url: 'https://www.iniziointeriors.com/'
  },
  {
    id: 'desi-originals',
    title: 'Desi Originals',
    category: 'Farm Fresh Food',
    image: desiImage,
    url: 'https://www.desioriginals.in/'
  },
  {
    id: 'go-munchz',
    title: 'Go Munchz',
    category: 'Healthy Snacking',
    image: gomunchzImage,
    url: 'https://www.gomunchz.com/'
  },
  {
    id: 'khushi-box',
    title: 'Khushi Box',
    category: 'Bespoke Gifting',
    image: khushiImage,
    url: 'https://www.khushibox.in/'
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: '1',
    name: 'Hem Kumar',
    role: 'CEO',
    company: 'Inizio Interiors',
    content: 'Ascend transformed our outdated website into a powerhouse. The design is stunning and the growth was immediate.',
    rating: 5,
    photo: 'https://randomuser.me/api/portraits/men/32.jpg'
  },
  {
    id: '2',
    name: 'Tharun',
    role: 'Founder',
    company: 'Desi Originals',
    content: 'Their eye for branding is unmatched. They understood our vision and translated it into a visual identity that feels world-class.',
    rating: 5,
    photo: 'https://randomuser.me/api/portraits/men/44.jpg'
  },
  {
    id: '3',
    name: 'Hem Kumar',
    role: 'Director',
    company: 'Go Munchz',
    content: 'Efficiency and quality. Ascend delivered our app ahead of schedule without cutting any corners on design or performance.',
    rating: 5,
    photo: 'https://randomuser.me/api/portraits/men/32.jpg'
  },
  {
    id: '4',
    name: 'Kavya',
    role: 'Founder',
    company: 'Khushi Box',
    content: 'The attention to detail in their UI/UX work is incredible. Our conversion rates have doubled since the redesign.',
    rating: 5,
    photo: 'https://randomuser.me/api/portraits/women/25.jpg'
  },
  {
    id: '5',
    name: 'Ananya R.',
    role: 'Marketing Head',
    company: 'Eco Eats',
    content: 'Professional, creative, and highly responsive. They captured our brand essence perfectly in the new digital identity.',
    rating: 5,
    photo: 'https://randomuser.me/api/portraits/women/85.jpg'
  },
  {
    id: '6',
    name: 'Vikram S.',
    role: 'CEO',
    company: 'Tech Pulse',
    content: 'A truly world-class digital agency. Their technical expertise combined with their design sense is a rare find.',
    rating: 5,
    photo: 'https://randomuser.me/api/portraits/men/76.jpg'
  }
];

import littleLogo from './assets/brands/little.webp';
import scynexLogo from './assets/brands/scynex_.webp';

export interface Brand {
  id: string;
  name: string;
  logo: string;
}

export const TRUSTED_BRANDS: Brand[] = [
  { id: 'brand-gomunchz', name: 'goMunchz', logo: 'https://res.cloudinary.com/dd4oiwnep/image/upload/v1774178657/gomunchz_logo_transparent_r8r0a8.png' },
  { id: 'brand-royal-standard', name: 'Royal Standard Pub', logo: 'https://www.royalstandardpub.co.uk/images/logo.jpeg' },
  { id: 'brand-khushibox', name: 'Khushibox', logo: 'https://res.cloudinary.com/dq7hun84m/image/upload/v1773765618/logo-main_jwi3jb.png' },
  { id: 'brand-inizio', name: 'Inizio Interiors', logo: 'https://res.cloudinary.com/dvruokwau/image/upload/v1774709258/inizio_nkncbg.png' },
  { id: 'brand-desioriginals', name: 'Desioriginals', logo: 'https://res.cloudinary.com/dvruokwau/image/upload/v1774709247/desioriginals_be8vb1.png' },
  { id: 'brand-little', name: 'Little Scholars International Preschool', logo: littleLogo },
  { id: 'brand-scynex', name: 'Scynex Conferences', logo: scynexLogo }
];

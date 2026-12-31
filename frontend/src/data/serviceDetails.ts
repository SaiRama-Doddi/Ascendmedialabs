export interface ServiceDetail {
  id: string; // matches SERVICES[].id
  slug: string;
  navLabel: string;
  navHint: string;
  tagline: string;
  overview: string;
  stats: { value: string; label: string }[];
  highlights: { title: string; desc: string }[];
  deliverables: string[];
  tools: string[];
  steps: { title: string; desc: string }[];
  faqs: { q: string; a: string }[];
}

const steps = (a: string, b: string, c: string, d: string) => [
  { title: 'Discover', desc: a },
  { title: 'Plan & Design', desc: b },
  { title: 'Build & Execute', desc: c },
  { title: 'Launch & Improve', desc: d },
];

export const SERVICE_DETAILS: ServiceDetail[] = [
  {
    id: 'web-dev',
    slug: 'web-development',
    navLabel: 'Web Development',
    navHint: 'Fast, custom websites',
    tagline: 'Websites that load fast, look premium and turn visitors into customers.',
    overview:
      'We design and build custom, high-speed websites for businesses of every size: company sites, landing pages, e-commerce stores and web apps. Every project is mobile-first, SEO-ready and built to scale as your brand grows.',
    stats: [
      { value: '80+', label: 'Projects delivered' },
      { value: '<2s', label: 'Typical load time' },
      { value: '100%', label: 'Mobile responsive' },
    ],
    highlights: [
      { title: 'Custom design', desc: 'Unique layouts built around your brand, never a recycled template.' },
      { title: 'Lightning performance', desc: 'Optimised code, images and hosting for top Core Web Vitals scores.' },
      { title: 'SEO-ready build', desc: 'Clean structure, meta tags and schema so Google can rank you from day one.' },
      { title: 'E-commerce & quick commerce', desc: 'Product catalogues, secure checkout and payment gateway integration.' },
      { title: 'Admin panels', desc: 'Easy dashboards so you can update content without touching code.' },
      { title: 'Ongoing support', desc: 'Maintenance, updates and quick fixes after launch.' },
    ],
    deliverables: ['Business & corporate websites', 'Landing pages', 'E-commerce stores', 'Web applications & portals', 'CMS & admin dashboards', 'Website redesign & speed optimisation'],
    tools: ['React', 'Next.js', 'Tailwind CSS', 'Node.js', 'Firebase', 'WordPress', 'Shopify'],
    steps: steps('We understand your business, audience and competitors.', 'Sitemap, wireframes and UI design for your approval.', 'Responsive, SEO-ready development with regular previews.', 'Go live, track performance and keep improving.'),
    faqs: [
      { q: 'How long does a website take?', a: 'Business websites usually go live in 1–3 weeks. Larger custom projects take 4–8 weeks.' },
      { q: 'Will my site work on mobile?', a: 'Yes. Every website is fully responsive and tested on phones, tablets and desktops.' },
      { q: 'Can I update the content myself?', a: 'Yes. We can add a simple admin panel or CMS so you can edit content easily.' },
    ],
  },
  {
    id: 'digital-marketing',
    slug: 'digital-marketing',
    navLabel: 'Digital Marketing',
    navHint: 'Ads, leads & social growth',
    tagline: 'Performance campaigns that bring you real leads, not just clicks.',
    overview:
      'From Meta and Google Ads to LinkedIn and content marketing, we plan, run and optimise campaigns focused on one thing: measurable return on your ad spend.',
    stats: [
      { value: '3x', label: 'Average lead growth' },
      { value: '24/7', label: 'Campaign monitoring' },
      { value: '100%', label: 'Transparent reporting' },
    ],
    highlights: [
      { title: 'Meta Ads', desc: 'Facebook and Instagram campaigns with creatives that stop the scroll.' },
      { title: 'Google Ads', desc: 'Search and display campaigns that capture people ready to buy.' },
      { title: 'Lead generation', desc: 'Landing pages, forms and funnels designed to convert.' },
      { title: 'Social media management', desc: 'Consistent, on-brand content across your channels.' },
      { title: 'LinkedIn marketing', desc: 'B2B outreach and thought-leadership that builds authority.' },
      { title: 'Analytics & reporting', desc: 'Clear monthly reports showing spend, leads and ROI.' },
    ],
    deliverables: ['Ad strategy & setup', 'Creative design for ads', 'Landing page optimisation', 'Retargeting campaigns', 'Content calendar & posting', 'Monthly performance reports'],
    tools: ['Meta Ads Manager', 'Google Ads', 'GA4', 'LinkedIn Ads', 'Canva', 'Looker Studio'],
    steps: steps('Goals, audience, budget and competitor research.', 'Campaign structure, creatives and tracking setup.', 'Launch, A/B test and optimise daily.', 'Scale what works and report clearly every month.'),
    faqs: [
      { q: 'What ad budget do I need?', a: 'We can start with small budgets and scale as results come in. We recommend a budget based on your goals.' },
      { q: 'When will I see results?', a: 'Most campaigns generate first leads within the first 1–2 weeks, with steady optimisation after that.' },
      { q: 'Do you create the ad creatives?', a: 'Yes. Our design and video team prepares all ad creatives for you.' },
    ],
  },
  {
    id: 'seo',
    slug: 'seo-marketing',
    navLabel: 'SEO Marketing',
    navHint: 'Rank higher on Google',
    tagline: 'Get found on Google by customers who are already searching for you.',
    overview:
      'Our data-driven SEO combines technical fixes, keyword strategy and quality content to grow your organic traffic and rankings steadily and sustainably.',
    stats: [
      { value: 'Top 10', label: 'Ranking focus' },
      { value: '2–3x', label: 'Organic traffic growth' },
      { value: '0', label: 'Black-hat tricks' },
    ],
    highlights: [
      { title: 'Technical SEO audit', desc: 'Find and fix speed, crawl and indexing issues holding you back.' },
      { title: 'Keyword intelligence', desc: 'Target the search terms your customers actually use.' },
      { title: 'On-page optimisation', desc: 'Titles, headings, content and schema tuned for ranking.' },
      { title: 'Content strategy', desc: 'Blogs and pages that earn traffic and trust.' },
      { title: 'Local SEO', desc: 'Google Business Profile and local rankings for nearby customers.' },
      { title: 'Link building', desc: 'Ethical backlinks that build real domain authority.' },
    ],
    deliverables: ['Full SEO audit', 'Keyword research report', 'On-page optimisation', 'Content & blog plan', 'Google Business Profile setup', 'Monthly ranking reports'],
    tools: ['Google Search Console', 'GA4', 'Ahrefs', 'SEMrush', 'Screaming Frog', 'PageSpeed Insights'],
    steps: steps('Audit your site, competitors and keyword gaps.', 'Build a prioritised SEO roadmap.', 'Fix technical issues, optimise pages and publish content.', 'Track rankings and keep growing month over month.'),
    faqs: [
      { q: 'How long does SEO take?', a: 'SEO is a long-term channel. Most sites see clear movement in 2–3 months and strong growth by 6 months.' },
      { q: 'Can you guarantee rank #1?', a: 'No honest agency can. We guarantee a proven process, transparent reporting and steady growth.' },
      { q: 'Do I need new content?', a: 'Usually yes. Fresh, useful content is a major ranking factor, and we can create it for you.' },
    ],
  },
  {
    id: 'branding',
    slug: 'ui-ux-branding',
    navLabel: 'UI/UX Branding',
    navHint: 'Logos, identity & interfaces',
    tagline: 'A brand identity and interface people remember and trust.',
    overview:
      'We craft logos, visual identities and user-friendly interfaces that make your business look professional everywhere, from your website to your packaging.',
    stats: [
      { value: '100%', label: 'Custom, original work' },
      { value: '3', label: 'Concepts per logo' },
      { value: '∞', label: 'Brand consistency' },
    ],
    highlights: [
      { title: 'Logo design', desc: 'Memorable marks with multiple concepts and refinements.' },
      { title: 'Visual identity', desc: 'Colours, typography and style guides for consistent branding.' },
      { title: 'UI/UX design', desc: 'Clean, intuitive interfaces for websites and apps.' },
      { title: 'Design systems', desc: 'Reusable components so your product stays consistent as it grows.' },
      { title: 'Social media kits', desc: 'Templates and profile assets matching your brand.' },
      { title: 'Prototypes', desc: 'Clickable Figma prototypes before development begins.' },
    ],
    deliverables: ['Logo & brand marks', 'Brand style guide', 'Website & app UI design', 'Figma prototypes', 'Social media templates', 'Business stationery'],
    tools: ['Figma', 'Adobe Illustrator', 'Photoshop', 'Framer', 'Canva'],
    steps: steps('Brand workshop to capture your story and audience.', 'Moodboards, concepts and wireframes.', 'Refine the chosen direction into a full identity or UI.', 'Hand over complete files and guidelines.'),
    faqs: [
      { q: 'Do I get the source files?', a: 'Yes. You receive all final files including editable source files.' },
      { q: 'How many revisions are included?', a: 'We include multiple revision rounds so the final result matches your vision.' },
      { q: 'Can you redesign an existing brand?', a: 'Yes. We can refresh or fully rebuild an existing identity.' },
    ],
  },
  {
    id: 'mobile-app',
    slug: 'mobile-apps',
    navLabel: 'Android & iOS Apps',
    navHint: 'Native & cross-platform apps',
    tagline: 'Polished mobile apps for Android and iOS, from idea to App Store.',
    overview:
      'We turn your idea into a fast, reliable mobile app, handling product planning, UI design, development, testing and store launch.',
    stats: [
      { value: '2', label: 'Platforms, one team' },
      { value: '60fps', label: 'Smooth experience' },
      { value: 'A–Z', label: 'Idea to store launch' },
    ],
    highlights: [
      { title: 'Android apps', desc: 'Reliable apps built for the Google Play ecosystem.' },
      { title: 'iOS apps', desc: 'Premium iPhone and iPad experiences for the App Store.' },
      { title: 'Cross-platform', desc: 'One codebase for both platforms to save time and cost.' },
      { title: 'App UI/UX', desc: 'Interfaces designed for thumbs, speed and delight.' },
      { title: 'Backend & APIs', desc: 'Secure servers, authentication and real-time data.' },
      { title: 'Store publishing', desc: 'We handle listings, screenshots and approvals.' },
    ],
    deliverables: ['Android app', 'iOS app', 'Admin dashboard', 'Push notifications', 'Payment integration', 'Store submission & support'],
    tools: ['React Native', 'Flutter', 'Kotlin', 'Swift', 'Firebase', 'Node.js'],
    steps: steps('Define features, users and roadmap.', 'Design screens and a clickable prototype.', 'Develop, test on real devices and iterate.', 'Publish on the stores and support updates.'),
    faqs: [
      { q: 'Should I build native or cross-platform?', a: 'Cross-platform is faster and cheaper for most businesses. We advise the best fit for your goals.' },
      { q: 'How long does an app take?', a: 'A typical app takes 6–12 weeks, depending on features.' },
      { q: 'Do you publish it on the stores?', a: 'Yes. We handle the Play Store and App Store submission process.' },
    ],
  },
  {
    id: 'creative-design',
    slug: 'image-video-editing',
    navLabel: 'Image & Video Editing',
    navHint: 'Reels, ads & creatives',
    tagline: 'Scroll-stopping images and videos that make your brand stand out.',
    overview:
      'Professional image retouching, video editing, posters and packaging design for ads, social media and product launches.',
    stats: [
      { value: '48h', label: 'Quick turnaround' },
      { value: '4K', label: 'High-quality output' },
      { value: '∞', label: 'Formats & sizes' },
    ],
    highlights: [
      { title: 'Video editing', desc: 'Reels, shorts, promos and ads with sharp cuts, music and motion.' },
      { title: 'Image editing', desc: 'Retouching, background removal and colour correction.' },
      { title: 'Poster design', desc: 'Eye-catching posters for events, offers and campaigns.' },
      { title: 'Packaging & pouch design', desc: 'Retail-ready packaging that sells on the shelf.' },
      { title: 'Social media creatives', desc: 'Post, story and ad designs sized for every platform.' },
      { title: 'Motion graphics', desc: 'Animated intros, text and explainer elements.' },
    ],
    deliverables: ['Reels & short videos', 'Promo & ad videos', 'Product photo retouching', 'Posters & banners', 'Packaging design', 'Social media creatives'],
    tools: ['Premiere Pro', 'After Effects', 'Photoshop', 'Illustrator', 'DaVinci Resolve', 'Canva'],
    steps: steps('Share your brief, references and raw files.', 'We prepare a storyboard or draft design.', 'Edit, refine and polish with your feedback.', 'Deliver final files in every format you need.'),
    faqs: [
      { q: 'What is the turnaround time?', a: 'Most edits are delivered within 24–48 hours, depending on length and complexity.' },
      { q: 'Do you provide the music and assets?', a: 'We use licensed assets and can follow your brand guidelines.' },
      { q: 'Can I request changes?', a: 'Yes. Revisions are included until you are happy.' },
    ],
  },
  {
    id: 'education-career',
    slug: 'education-career',
    navLabel: 'Edutech & Careers',
    navHint: 'Training & internships',
    tagline: 'Industry-focused programs that turn learners into job-ready professionals.',
    overview:
      'Structured career programs, internships, workshops and training solutions for students, professionals and institutions, built around real projects.',
    stats: [
      { value: 'Live', label: 'Project-based learning' },
      { value: '1:1', label: 'Mentor guidance' },
      { value: 'Job', label: 'Ready skills' },
    ],
    highlights: [
      { title: 'Career programs', desc: 'Step-by-step learning paths in software, design and marketing.' },
      { title: 'Internships', desc: 'Real work experience on live client projects.' },
      { title: 'Career workshops', desc: 'Resume, interview and portfolio guidance from practitioners.' },
      { title: 'Corporate training', desc: 'Custom upskilling programs for teams and colleges.' },
      { title: 'Mentorship', desc: 'Regular feedback from experienced professionals.' },
      { title: 'Certification', desc: 'Certificates that showcase your skills to employers.' },
    ],
    deliverables: ['Career learning programs', 'Internship programs', 'Guidance workshops', 'Training for colleges', 'Project-based assignments', 'Completion certificates'],
    tools: ['Web Development', 'UI/UX', 'Digital Marketing', 'Python', 'Data Skills'],
    steps: steps('Understand your goals and current skill level.', 'Match you with the right program and mentor.', 'Learn by building real projects.', 'Certification and career support.'),
    faqs: [
      { q: 'Who can join the programs?', a: 'Students, fresh graduates and working professionals are all welcome.' },
      { q: 'Are the internships paid or unpaid?', a: 'It depends on the program. Contact us for current openings and details.' },
      { q: 'Do you offer online classes?', a: 'Yes. We provide online and hybrid learning options.' },
    ],
  },
];

export const getServiceBySlug = (slug?: string) => SERVICE_DETAILS.find((s) => s.slug === slug);
export const getServicePath = (id: string) => {
  const d = SERVICE_DETAILS.find((s) => s.id === id);
  return d ? `/services/${d.slug}` : '/services';
};

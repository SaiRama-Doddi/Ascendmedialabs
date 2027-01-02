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
  /** Short line shown on the "Other services" cards. */
  crossHint?: string;
  // The fields below are optional extras for a service page; a page without them keeps the standard layout.
  seoTitle?: string;
  seoDescription?: string;
  h1?: string;
  eyebrow?: string;
  highlightsSubtitle?: string;
  processSubtitle?: string;
  ctaText?: string;
  /** A plan without a price is quoted on request. */
  packages?: { title: string; intro: string; note: string; plans: { name: string; price?: number; onwards?: boolean; popular?: boolean; features: string[] }[] };
  featured?: { title: string; subtitle: string; name: string; kind: string; text: string };
  serviceArea?: { eyebrow: string; title?: string; text: string; cities?: { state: string; city: string; text: string }[] };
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
    crossHint: 'Custom website development, high-speed sites & e-commerce',
    slug: 'web-development',
    navLabel: 'Web Development',
    navHint: 'Fast, custom websites',
    tagline: 'Websites that load fast, look premium and turn visitors into customers.',
    overview:
      'Ascend Media Labs is a web development agency building high-speed websites that look premium and turn visitors into customers. As a website design company and web development company, we deliver mobile-responsive web design, landing pages and ecommerce website development tailored to grow your brand.',
    seoTitle: 'Web Development Agency | Custom Website Design & Ecommerce',
    seoDescription:
      'Partner with a top web development agency for high-speed website development, custom UI/UX branding, ecommerce, and mobile-responsive web design in AP & TS.',
    h1: 'Web Development Agency',
    highlightsSubtitle: 'End-to-end custom website development, web design services and ongoing support handled by one experienced team.',
    stats: [
      { value: '80+', label: 'Projects delivered' },
      { value: '<2s', label: 'Typical load time' },
      { value: '100%', label: 'Mobile responsive' },
    ],
    highlights: [
      { title: 'Custom design & UI/UX branding', desc: 'Unique layouts built around your brand, never a reused template. Every custom website build combines clean UI/UX branding with conversion flows for targeted lead generation.' },
      { title: 'Lightning performance', desc: 'High-speed website development using optimised code, images and hosting, built for strong Core Web Vitals and typical load times under 2 seconds.' },
      { title: 'SEO-ready build', desc: 'Clean structure, meta tags and schema markup, so Google and AI search engines can read your site easily and help you grow organic traffic.' },
      { title: 'E-commerce & quick commerce', desc: 'Full ecommerce website development and quick commerce storefronts with product catalogues, checkout, inventory tools and payment gateway integration.' },
      { title: 'Admin panels & CMS', desc: 'Easy dashboards built by experienced developers, so you can update content, products and pages anytime without touching code.' },
      { title: 'Ongoing support & hosting', desc: 'Reliable web hosting, maintenance, security updates and technical support after launch to keep your site running smoothly.' },
    ],
    deliverables: ['Business & corporate websites', 'Ecommerce website development & quick commerce stores', 'CMS & admin dashboards', 'High-converting landing pages', 'Web applications & portals', 'Mobile-responsive web design & speed optimisation'],
    tools: ['React', 'Next.js', 'Tailwind CSS', 'Node.js', 'Webflow', 'WordPress', 'Shopify'],
    packages: {
      title: 'Website Development Packages',
      note: 'Need a custom web app or quick commerce build?',
      intro: 'Clear starting plans for startups, growing businesses and online stores. Every package includes 1 year of free domain and web hosting.',
      plans: [
        { name: 'Basic Package', price: 4995, features: ['Up to 5 pages', 'Mobile-responsive web design', 'Basic SEO setup', 'Contact form integration'] },
        { name: 'Popular Package', price: 14994, popular: true, features: ['Up to 10 pages', 'Modern custom website development', 'Full SEO optimisation', 'Direct WhatsApp integration'] },
        { name: 'E-Commerce Package', price: 19998, features: ['Complete ecommerce website development', 'Product management', 'Payment gateway integration', 'Advanced SEO'] },
      ],
    },
    processSubtitle: 'Clear steps from discovery to launch, with no surprises.',
    steps: steps(
      'We understand your business, audience and lead generation goals.',
      'Sitemap, wireframes and UI/UX prototypes for mobile-responsive design, sent for your approval.',
      'Fast, clean custom development with SEO-ready architecture, hosting setup and regular progress updates.',
      'Go live, track speed and search performance, and refine over time.'),
    featured: {
      title: 'Websites built for real business results',
      subtitle: 'A quick look at how we turn ideas into websites that bring enquiries.',
      name: 'McCoy Global Consultancy',
      kind: 'Overseas Education Consultancy',
      text: 'A custom-coded interactive website with clickable country eligibility guides, swipeable course flyers and a simple free-consultation lead funnel, built with no boring templates.',
    },
    serviceArea: {
      eyebrow: 'Serving AP & Telangana',
      text: 'We work with startups and growing brands looking for a website development company in Hyderabad, a web development company in Vizag (Visakhapatnam) or a website design company in Vijayawada. Our online-first team delivers web design, custom website development and local SEO services across Andhra Pradesh and Telangana.',
    },
    faqs: [
      { q: 'How long does a website take to build?', a: 'Standard business websites typically go live in 2–3 weeks. Larger custom builds, web apps and full ecommerce or quick commerce stores generally take 4–6 weeks, depending on pages and features.' },
      { q: 'Will my site work on mobile?', a: 'Yes. Every website follows mobile-responsive web design and is tested on phones, tablets and desktops, so it stays fast and easy to use on every screen.' },
      { q: 'Can I update the content myself?', a: 'Yes. We include easy-to-use CMS and admin dashboards, so you can edit text, images and products anytime without touching code, with hosting and support when you need it.' },
      { q: 'How much does website development cost in Hyderabad, Vizag and Vijayawada?', a: 'Our website packages start at ₹4,995 for a basic site of up to 5 pages, ₹14,994 for a business website of up to 10 pages and ₹19,998 for a full ecommerce website. Every package includes 1 year of free domain and web hosting.' },
      { q: 'Do you offer local SEO and digital marketing after launching my website?', a: 'Yes. We are also a digital marketing and performance marketing agency, offering SEO and local SEO, Google Ads, Meta Ads, social media marketing, content marketing, video editing and photo editing under one roof.' },
      { q: 'Which cities do you serve?', a: 'We are headquartered in Visakhapatnam and work online with businesses across Andhra Pradesh and Telangana, including Hyderabad, Visakhapatnam (Vizag) and Vijayawada.' },
    ],
    ctaText: 'Tell us about your project and get a clear plan, timeline and quote, or call / WhatsApp +91 76758 52618.',
  },
  {
    id: 'digital-marketing',
    crossHint: 'Performance marketing, Google Ads, Meta Ads & social media marketing',
    slug: 'digital-marketing',
    navLabel: 'Digital Marketing',
    navHint: 'Ads, leads & social growth',
    tagline: 'Performance campaigns that bring you real leads, not just clicks.',
    overview:
      'Ascend Media Labs is a results-driven digital marketing agency and performance marketing agency built to bring you real leads, not just clicks. From Meta Ads and Google Ads to LinkedIn, social media and content marketing, we plan, run and optimise campaigns to get the most from your ad spend, with starter plans from ₹3,500.',
    seoTitle: 'Digital Marketing Services | Performance Marketing Agency',
    seoDescription:
      'Scale with a top digital marketing agency & performance marketing agency. Meta Ads, Google Ads, SEO & targeted lead generation from ₹3,500/- in AP & Telangana.',
    h1: 'Digital Marketing Services',
    highlightsSubtitle: 'Full-funnel digital marketing, lead generation and paid campaigns managed by one experienced team.',
    stats: [
      { value: '3x', label: 'Average lead growth' },
      { value: '24/7', label: 'Campaign monitoring' },
      { value: '100%', label: 'Transparent reporting' },
    ],
    highlights: [
      { title: 'Meta Ads (Facebook & Instagram)', desc: 'As a Meta Ads and Facebook Ads agency, we run targeted Facebook and Instagram campaigns with creatives designed to lower acquisition cost and improve your return.' },
      { title: 'Google Ads', desc: 'Google Ads agency management across Search, Display and YouTube, built to reach buyers who are actively searching for your services.' },
      { title: 'Targeted lead generation', desc: 'Landing pages, instant forms and WhatsApp lead funnels built for targeted lead generation and better lead quality.' },
      { title: 'Social media management', desc: 'Content calendars, reels, photo editing and video editing that keep your brand consistent and build trust.' },
      { title: 'LinkedIn marketing & content', desc: 'LinkedIn and content marketing for B2B outreach, founder positioning and long-term audience growth.' },
      { title: 'Analytics & reporting', desc: 'Clear monthly reports on ad spend, cost per lead and real enquiries, coordinated with our SEO services to grow organic traffic too.' },
    ],
    deliverables: ['Ad strategy, audience research & campaign setup', 'Lead generation funnels & WhatsApp integration', 'Ad creatives with photo & video editing', 'Landing page optimisation', 'Retargeting campaigns', 'Content calendar & social media posting', 'Monthly reports on leads, spend & ROAS'],
    tools: ['Meta Ads Manager', 'Google Ads', 'GA4', 'LinkedIn Ads', 'Canva', 'Looker Studio'],
    packages: {
      title: 'Digital Marketing Packages',
      intro: 'Flexible monthly plans for startups, local businesses and growing brands across Andhra Pradesh and Telangana, starting at ₹3,500.',
      note: 'Want a custom plan tailored to your ad budget?',
      plans: [
        { name: 'Starter Plan', price: 3500, onwards: true, features: ['For local businesses getting started', 'Targeted lead generation', 'Social media marketing', 'Foundational Meta Ads management'] },
        { name: 'Growth Plan', features: ['For brands scaling lead generation', 'Meta Ads and Google Ads', 'Content marketing', 'Landing page optimisation'] },
        { name: 'Full-Funnel Performance', features: ['Complete performance marketing', 'SEO services', 'Video and photo editing', 'Monthly ROI reporting'] },
      ],
    },
    processSubtitle: 'Clear steps, regular updates and no guesswork.',
    steps: steps(
      'We study your business, audience, ad accounts and competitors to find lead generation opportunities.',
      'Campaign structure, channel mix, ad creatives and landing pages, prepared for your approval.',
      'Launch campaigns, set up conversion tracking with GA4 and WhatsApp, and keep optimising bids and creatives.',
      'Trim wasted ad spend, scale the audiences that work and share clear monthly growth reports.'),
    serviceArea: {
      eyebrow: 'Serving AP & Telangana',
      text: 'We partner with startups, clinics and local brands looking for a digital marketing agency or performance marketing agency in Hyderabad, a digital marketing agency in Vizag (Visakhapatnam) or a digital marketing agency in Vijayawada. Our online-first team handles digital marketing, Google Ads management and local SEO across Telangana and Andhra Pradesh.',
    },
    faqs: [
      { q: 'How much do digital marketing services cost, and does the Starter Plan include lead generation?', a: 'Our digital marketing services start from ₹3,500. Yes, the Starter Plan includes targeted lead generation along with social media marketing and foundational Meta Ads management. Plans scale across Meta Ads and Google Ads based on your goals.' },
      { q: 'When will I start seeing results?', a: 'Paid campaigns on Google Ads and Meta Ads typically bring initial leads within 1–2 weeks, with better returns as we optimise over 30–60 days. SEO and content marketing generally build over 3–6 months.' },
      { q: 'Do you create the ad creatives, images and videos?', a: 'Yes. Our in-house team handles ad copy, banners, photo editing and video editing, so your social media and paid campaigns launch with strong visuals under one roof.' },
      { q: 'Do you manage both SEO and paid ads together?', a: 'Yes. Alongside paid media we offer SEO, local SEO and custom website development, so you get paid leads right away while building organic traffic and Google rankings.' },
      { q: 'Which locations do you serve?', a: 'We are headquartered in Visakhapatnam and work online with businesses across Andhra Pradesh and Telangana, including Hyderabad, Visakhapatnam (Vizag) and Vijayawada.' },
      { q: 'How do you track and report campaign performance?', a: 'Every client gets a monthly report built with GA4 and Looker Studio, covering ad spend, clicks, cost per lead, WhatsApp and form enquiries and overall campaign ROI.' },
    ],
    ctaText: 'Tell us about your project and get a clear plan, timeline and quote, or call / WhatsApp +91 76758 52618.',
  },
  {
    id: 'seo',
    crossHint: 'Local SEO services to drive organic traffic & improve Google rankings',
    slug: 'seo-marketing',
    navLabel: 'SEO Marketing',
    navHint: 'Rank higher on Google',
    tagline: 'Get found on Google by customers who are already searching for you.',
    overview:
      'Ascend Media Labs is a results-driven SEO agency serving businesses across Andhra Pradesh and Telangana. Our SEO services combine technical fixes, keyword strategy, content marketing and local SEO services in Hyderabad, Visakhapatnam (Vizag) and Vijayawada to drive organic traffic and improve your Google rankings.',
    seoTitle: 'SEO Services in Andhra Pradesh & Telangana | Local SEO Agency',
    seoDescription:
      'Top SEO agency & SEO company in Andhra Pradesh & Telangana. Local SEO services in Hyderabad, Visakhapatnam (Vizag) & Vijayawada to drive organic traffic.',
    eyebrow: 'SEO Marketing • Andhra Pradesh & Telangana',
    highlightsSubtitle: 'A complete SEO plan for businesses in Andhra Pradesh & Telangana, delivered by one experienced team.',
    stats: [
      { value: 'Top 10', label: 'Ranking focus' },
      { value: '2–3x', label: 'Organic traffic growth' },
      { value: '0', label: 'Black-hat tricks' },
    ],
    highlights: [
      { title: 'Technical SEO audits', desc: 'Find and fix the speed, crawl, mobile and indexing issues holding your site back, including Core Web Vitals.' },
      { title: 'Keyword & search intent', desc: 'Target the commercial and local terms customers across Andhra Pradesh and Telangana search on Google and AI search platforms.' },
      { title: 'On-page & schema optimisation', desc: 'Meta titles, headings, internal links and structured data tuned to improve rankings and visibility in AI Overviews.' },
      { title: 'Content strategy', desc: 'Content marketing, service pages and blog posts that answer buyer questions and attract people ready to enquire.' },
      { title: 'Local SEO services', desc: 'Google Business Profile optimisation, local citations and review strategies to help you rank in Hyderabad, Vizag and Vijayawada map results.' },
      { title: 'Authority & link building', desc: 'Safe, white-hat mentions and backlinks from relevant sources that build domain trust and support steady growth.' },
    ],
    deliverables: ['Full technical SEO audit & fix roadmap', 'On-page, schema & ranking optimisation', 'Google Business Profile setup & local SEO for AP & Telangana', 'Keyword research & competitor gap report', 'Content marketing & SEO blog plan', 'Monthly ranking, traffic & lead reports'],
    tools: ['Google Search Console', 'GA4', 'Ahrefs', 'SEMrush', 'Screaming Frog', 'PageSpeed Insights'],
    processSubtitle: 'Clear steps, regular updates and no guesswork.',
    steps: steps(
      'Audit your website, Google Business Profile, competitors and current rankings to spot quick wins and technical gaps.',
      'Build your SEO roadmap: target keywords, local SEO, page structure and content priorities.',
      'Technical fixes, on-page optimisation, schema markup, profile updates and useful content that drives organic traffic.',
      'Track rankings, clicks and enquiries every month in GA4 and Search Console, and keep refining your pages.'),
    serviceArea: {
      eyebrow: 'Locations we serve',
      title: 'Local SEO Services Across Andhra Pradesh & Telangana',
      text: 'Our online-first SEO agency helps local businesses, startups and clinics across Andhra Pradesh and Telangana rank higher on Google Search and Google Maps.',
      cities: [
        { state: 'Telangana', city: 'Hyderabad', text: 'SEO company in Hyderabad: technical SEO, local map rankings and content marketing.' },
        { state: 'Andhra Pradesh', city: 'Visakhapatnam (Vizag)', text: 'SEO services in Vizag, our headquarters: local SEO and Google Business Profile optimisation.' },
        { state: 'Andhra Pradesh', city: 'Vijayawada', text: 'Local SEO services in Vijayawada: on-page optimisation and organic lead growth.' },
      ],
    },
    faqs: [
      { q: 'How long does SEO take to show results?', a: 'SEO is a long-term channel that builds over time. Most businesses start seeing noticeable movement in 2–3 months and stronger organic traffic growth over 6 months, depending on competition and website health.' },
      { q: 'Can you guarantee rank #1 on Google?', a: 'No ethical SEO company can promise a #1 spot, because Google controls its algorithm. We commit to transparent, white-hat SEO, clean technical work and measurable progress in rankings and qualified leads.' },
      { q: 'Do I need new content for SEO to work?', a: 'In most cases, yes. Fresh content such as optimised service pages, location pages, FAQs and helpful blogs gives Google and AI search engines clear answers to rank and cite your business.' },
      { q: 'Do you offer local SEO and Google Business Profile optimisation?', a: 'Yes. Our local SEO services cover Google Business Profile setup, category and service menu optimisation, local citations and review response guidance across Hyderabad, Visakhapatnam (Vizag) and Vijayawada.' },
      { q: 'Can SEO work alongside Google Ads and Meta Ads?', a: 'Yes. Combining SEO with our Google Ads and Meta Ads work brings you paid leads right away while building long-term organic traffic.' },
      { q: 'Which cities and states do you serve for SEO?', a: 'We are headquartered in Visakhapatnam and work online with businesses across Andhra Pradesh and Telangana, including Hyderabad, Visakhapatnam (Vizag), Vijayawada and surrounding towns.' },
    ],
    ctaText: 'Tell us about your project and get a clear plan, timeline and quote, or call / WhatsApp +91 76758 52618.',
  },
  {
    id: 'branding',
    crossHint: 'Logos, identity & mobile-first interfaces',
    slug: 'ui-ux-branding',
    navLabel: 'UI/UX Branding',
    navHint: 'Logos, identity & interfaces',
    tagline: 'A brand identity and interface people remember and trust.',
    overview:
      'Ascend Media Labs delivers custom UI/UX branding and mobile-responsive web design for businesses across Andhra Pradesh and Telangana. From memorable logos and visual identities to conversion-focused interfaces for Hyderabad, Visakhapatnam (Vizag) and Vijayawada brands, we make your business look professional everywhere, from your website to your packaging.',
    seoTitle: 'UI/UX Branding & Design in Andhra Pradesh & Telangana',
    seoDescription:
      'Elevate your brand with custom UI/UX branding, logos, and mobile-responsive web design in Andhra Pradesh & Telangana (Hyderabad, Vizag & Vijayawada).',
    eyebrow: 'UI/UX Branding • Andhra Pradesh & Telangana',
    h1: 'UI/UX Branding & Design',
    highlightsSubtitle: 'A complete UI/UX branding and visual identity service handled by one experienced team.',
    stats: [
      { value: '100%', label: 'Custom, original work' },
      { value: '3', label: 'Concepts per project' },
      { value: '∞', label: 'Brand consistency' },
    ],
    highlights: [
      { title: 'Logo design', desc: 'Memorable marks with multiple initial concepts and refinements, tailored to your audience and industry.' },
      { title: 'Visual identity', desc: 'Cohesive colours, typography and brand style guides for consistent branding across websites, print and social channels.' },
      { title: 'UI/UX design', desc: 'Clean, intuitive interfaces built for mobile-responsive web design, custom website development and mobile apps.' },
      { title: 'Design systems', desc: 'Reusable UI components and layout rules, so your product stays consistent as your business grows.' },
      { title: 'Social media kits', desc: 'Templates, profile assets and ad-ready layouts for social media marketing, photo editing and video editing.' },
      { title: 'Prototypes', desc: 'Interactive Figma prototypes, so you can click through user flows and approve every screen before development starts.' },
    ],
    deliverables: ['Logo & brand marks', 'Brand style guide', 'Website & app UI/UX design', 'Figma prototypes ready for development', 'Social media marketing templates', 'Business stationery & packaging'],
    tools: ['Figma', 'Adobe Illustrator', 'Photoshop', 'Framer', 'Canva'],
    processSubtitle: 'Clear steps, regular updates and no guesswork.',
    steps: steps(
      'Brand workshop to capture your story, target audience and goals.',
      'Moodboards, logo concepts and mobile-responsive wireframes, sent for your review.',
      'Refine the chosen direction into a complete identity, design system and interactive Figma prototype.',
      'Hand over editable source files, brand guidelines and dev-ready assets for your website, app or ads.'),
    serviceArea: {
      eyebrow: 'Locations we serve',
      title: 'UI/UX Branding & Web Design Across Andhra Pradesh & Telangana',
      text: 'We partner with startups, local brands and growing businesses across Andhra Pradesh and Telangana. Our online-first team pairs UI/UX branding with high-speed website development, so your new identity works for you from day one.',
      cities: [
        { state: 'Telangana', city: 'Hyderabad', text: 'Web design company in Hyderabad: UI/UX branding, product interfaces and Figma prototypes.' },
        { state: 'Andhra Pradesh', city: 'Visakhapatnam (Vizag)', text: 'Website design company in Vizag, our headquarters: logo design, brand kits and web UI.' },
        { state: 'Andhra Pradesh', city: 'Vijayawada', text: 'Website design company in Vijayawada: brand identity, stationery and mobile-responsive web design.' },
      ],
    },
    faqs: [
      { q: 'Do I get the source files?', a: 'Yes. You receive all final approved files, including editable source files (Figma, AI, SVG, PNG and PDF) along with your brand style guide.' },
      { q: 'How many revisions are included?', a: 'Every branding project starts with 3 distinct concepts and includes structured revision rounds, so we can refine colours, typography and layouts until the final direction matches your brand.' },
      { q: 'Can you redesign an existing brand?', a: 'Yes. We modernise outdated logos, refresh visual identities and upgrade existing websites with mobile-responsive design and cleaner user flows, without losing the recognition your customers already have.' },
      { q: 'Can you build the website or app after designing the UI/UX?', a: 'Yes. Our in-house team handles custom, high-speed and ecommerce website development as well as Android and iOS apps, turning your approved Figma prototype into a live, fast product.' },
      { q: 'Do you also create social media templates and ad creatives with my new brand?', a: 'Yes. We also offer digital marketing, social media marketing, photo editing and video editing, so your new identity stays consistent across Instagram, Meta Ads and Google Ads.' },
      { q: 'Which cities and states do you serve?', a: 'We are headquartered in Visakhapatnam and work online with businesses across Andhra Pradesh and Telangana, including Hyderabad, Visakhapatnam (Vizag) and Vijayawada.' },
    ],
    ctaText: 'Tell us about your project and get a clear plan, timeline and quote, or call / WhatsApp +91 76758 52618.',
  },
  {
    id: 'mobile-app',
    crossHint: 'Native & cross-platform mobile apps',
    slug: 'mobile-apps',
    navLabel: 'Android & iOS Apps',
    navHint: 'Native & cross-platform apps',
    tagline: 'Polished mobile apps for Android and iOS, from idea to App Store.',
    overview:
      'Ascend Media Labs builds polished Android and iOS apps for businesses across Andhra Pradesh and Telangana, from idea to App Store and Google Play launch. For startups and growing brands in Hyderabad, Visakhapatnam (Vizag) and Vijayawada, we handle product planning, UI/UX design, development, testing and store launch.',
    seoTitle: 'Android & iOS App Development in Andhra Pradesh & Telangana',
    seoDescription:
      'Build fast Android & iOS apps in Andhra Pradesh & Telangana (Hyderabad, Vizag & Vijayawada). Custom UI/UX branding, backends & store publishing by one team.',
    eyebrow: 'Android & iOS Apps • Andhra Pradesh & Telangana',
    h1: 'Android & iOS Applications',
    highlightsSubtitle: 'A complete mobile app development service handled by one experienced team.',
    stats: [
      { value: '2', label: 'Platforms, one team' },
      { value: '60fps', label: 'Smooth performance' },
      { value: 'A–Z', label: 'Idea to store launch' },
    ],
    highlights: [
      { title: 'Android apps', desc: 'Reliable native and cross-platform Android apps for the Google Play ecosystem, with smooth performance and a clean experience.' },
      { title: 'iOS apps', desc: 'Polished iPhone and iPad experiences, designed and optimised for the Apple App Store.' },
      { title: 'Cross-platform', desc: 'One shared codebase for both platforms using React Native or Flutter, to save development time and cost.' },
      { title: 'App UI/UX branding', desc: 'Thumb-friendly, fast interfaces that match your brand and website, so both feel like one product.' },
      { title: 'Backend & APIs', desc: 'Secure servers, sign-in, real-time data and admin panels connected to your website or quick commerce store.' },
      { title: 'Store publishing', desc: 'We handle store listings, screenshots, compliance checks and App Store and Google Play submissions.' },
    ],
    deliverables: ['Android app (Google Play ready)', 'iOS app (App Store ready)', 'Admin dashboard & CMS', 'Push notifications & user engagement', 'Payment gateway integration', 'Store submission & post-launch support'],
    tools: ['React Native', 'Flutter', 'Kotlin', 'Swift', 'Firebase', 'Node.js'],
    processSubtitle: 'Clear steps, regular updates and no guesswork.',
    steps: steps(
      'Define app features, user flows, platform choices and business goals.',
      'Design the screens and flows as a clickable Figma prototype for your approval.',
      'Build the app, backend APIs and admin panel, and test on real Android and iOS devices with regular updates.',
      'Publish on Google Play and the Apple App Store, watch performance and support updates after launch.'),
    serviceArea: {
      eyebrow: 'Locations we serve',
      title: 'Android & iOS App Development Across Andhra Pradesh & Telangana',
      text: 'We work with startups, local brands and e-commerce businesses across Andhra Pradesh and Telangana. Our online-first team connects your mobile app directly to your e-commerce website, quick commerce platform and digital marketing.',
      cities: [
        { state: 'Telangana', city: 'Hyderabad', text: 'Web development company in Hyderabad: cross-platform mobile apps, backends and APIs.' },
        { state: 'Andhra Pradesh', city: 'Visakhapatnam (Vizag)', text: 'Web development company in Vizag, our headquarters: Android, iOS and admin dashboard builds.' },
        { state: 'Andhra Pradesh', city: 'Vijayawada', text: 'Web developers in Vijayawada: business apps, payment integration and store publishing.' },
      ],
    },
    faqs: [
      { q: 'Should I build native or cross-platform?', a: 'Cross-platform (React Native or Flutter) is generally faster and more cost-effective for most businesses, because one codebase runs on both Android and iOS. We look at your features and goals before recommending the best fit.' },
      { q: 'How long does an app take to build?', a: 'Most standard business apps take 6–10 weeks from discovery to a store-ready build. E-commerce, quick commerce or multi-role apps may take longer, depending on features and backend complexity.' },
      { q: 'Do you publish the app on the Google Play Store and Apple App Store?', a: 'Yes. We handle the publishing process for both stores, including listings, screenshots, build submissions and review follow-ups.' },
      { q: 'Can you build my website, admin panel and mobile app together?', a: 'Yes. We build your website, admin dashboard, backend APIs and Android and iOS apps under one roof, so everything shares the same data and brand design.' },
      { q: 'Can you help market my app after launch?', a: 'Yes. Our digital marketing team runs Google Ads, Meta Ads, social media marketing, video editing and SEO to help drive installs and leads.' },
      { q: 'Which cities and states do you serve?', a: 'We are headquartered in Visakhapatnam and work online with businesses across Andhra Pradesh and Telangana, including Hyderabad, Visakhapatnam (Vizag) and Vijayawada.' },
    ],
    ctaText: 'Tell us about your project and get a clear plan, timeline and quote, or call / WhatsApp +91 76758 52618.',
  },
  {
    id: 'creative-design',
    crossHint: 'Photo editing, video editing & ad creatives',
    slug: 'image-video-editing',
    navLabel: 'Image & Video Editing',
    navHint: 'Reels, ads & creatives',
    tagline: 'Scroll-stopping images and videos that make your brand stand out.',
    overview:
      'Ascend Media Labs provides professional photo editing and video editing services for brands across Andhra Pradesh and Telangana. For businesses in Hyderabad, Visakhapatnam (Vizag) and Vijayawada, we create scroll-stopping image retouching, video edits, posters and packaging design for ads, social media and e-commerce stores.',
    seoTitle: 'Image & Video Editing Services in Andhra Pradesh & Telangana',
    seoDescription:
      'Get scroll-stopping photo editing services & video editing services in Andhra Pradesh & Telangana (Hyderabad, Vizag & Vijayawada) for ads, reels & ecommerce.',
    eyebrow: 'Image & Video Editing • Andhra Pradesh & Telangana',
    h1: 'Image Editing & Video Editing',
    highlightsSubtitle: 'Photo editing and video editing handled end to end by one team that focuses on performance.',
    stats: [
      { value: '48h', label: 'Quick turnaround' },
      { value: '4K', label: 'High-quality output' },
      { value: '∞', label: 'Formats & sizes' },
    ],
    highlights: [
      { title: 'Video editing services', desc: 'Reels, Shorts, promos and ad edits with sharp cuts, captions and pacing that help you get more from your ad spend.' },
      { title: 'Photo editing services', desc: 'Retouching, background removal and colour correction for product catalogues, e-commerce stores and brand shoots.' },
      { title: 'Poster design', desc: 'Eye-catching banners and posters for events, offers and social media campaigns.' },
      { title: 'Packaging & pouch design', desc: 'Shelf-ready packaging and label designs that match your brand and sell online and in stores.' },
      { title: 'Social media creatives', desc: 'Post, story and ad designs sized for Instagram, Facebook, YouTube and LinkedIn.' },
      { title: 'Motion graphics', desc: 'Animated titles, logos and explainer elements that hold attention and keep viewers watching your ads.' },
    ],
    deliverables: ['Reels, YouTube Shorts & promo videos', 'Product photo editing & retouching', 'Ad creatives for Meta Ads & Google Ads', 'Posters, banners & event creatives', 'Packaging & pouch design', 'Social media creative kits'],
    tools: ['Premiere Pro', 'After Effects', 'Photoshop', 'Illustrator', 'DaVinci Resolve', 'Canva'],
    processSubtitle: 'Clear steps, regular updates and no guesswork.',
    steps: steps(
      'Share your raw footage, photos, references and campaign goals.',
      'We prepare a storyboard, editing direction or first design layout for your audience.',
      'Cut, retouch, colour grade and polish every asset, with structured feedback rounds.',
      'Get final files, up to 4K, in the formats and aspect ratios you need for web, ads and social.'),
    serviceArea: {
      eyebrow: 'Locations we serve',
      title: 'Photo & Video Editing Services Across Andhra Pradesh & Telangana',
      text: 'We work with startups, D2C brands, clinics and local businesses across Andhra Pradesh and Telangana. Our online-first team connects photo and video editing directly with your e-commerce website and ad campaigns.',
      cities: [
        { state: 'Telangana', city: 'Hyderabad', text: 'Digital marketing agency in Hyderabad: reels, ad creatives and product retouching.' },
        { state: 'Andhra Pradesh', city: 'Visakhapatnam (Vizag)', text: 'Digital marketing agency in Vizag, our headquarters: video editing and packaging design.' },
        { state: 'Andhra Pradesh', city: 'Vijayawada', text: 'Digital marketing agency in Vijayawada: photo editing, posters and social media kits.' },
      ],
    },
    faqs: [
      { q: 'What is the turnaround time?', a: 'Most standard edits are delivered within 24–48 hours, depending on video length, footage volume and creative complexity.' },
      { q: 'Do you provide the music and stock assets?', a: 'Yes. We source suitable background music, sound effects and licensed visuals, so your reels and ad videos are ready to publish.' },
      { q: 'Can I request changes?', a: 'Yes. Every project includes structured revision rounds, so we can fine-tune pacing, captions, colours or layouts until your creative is ready to launch.' },
      { q: 'Do you edit creatives specifically for Meta Ads, Google Ads and e-commerce?', a: 'Yes. We also run Meta Ads and Google Ads and build e-commerce websites, so every asset is made for clicks and conversions.' },
      { q: 'Can I combine editing with monthly social media management?', a: 'Yes. Many clients pair ongoing editing with our digital marketing, social media marketing, content marketing and lead generation plans under one roof.' },
      { q: 'Which cities and states do you serve?', a: 'We are headquartered in Visakhapatnam and work online with businesses across Andhra Pradesh and Telangana, including Hyderabad, Visakhapatnam (Vizag) and Vijayawada.' },
    ],
    ctaText: 'Tell us about your project and get a clear plan, timeline and quote, or call / WhatsApp +91 76758 52618.',
  },
  {
    id: 'education-career',
    crossHint: 'Training, workshops & internships',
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

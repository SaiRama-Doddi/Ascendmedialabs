import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SERVICE_DETAILS } from '../data/serviceDetails';
import { COURSES } from '../data/courses';
import { COURSE_DETAILS } from '../data/courseDetails';
import { EDUTECH_URL, MAIN_URL, IS_EDUTECH_HOST } from '../constants';

interface Meta {
  title: string;
  description: string;
  noindex?: boolean;
}

const BRAND = 'Ascend Media Labs';

/** Keep descriptions inside Google's ~160 character window. */
const clip = (text: string, max = 158) => {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), 100)).replace(/[,;:.\-\s]+$/, '') + '…';
};

const STATIC: Record<string, Meta> = {
  '/about': {
    title: `About Us | ${BRAND}`,
    description:
      'Meet the team behind Ascend Media Labs: full-stack developers and digital marketers building fast websites, apps and growth campaigns for modern brands.',
  },
  '/services': {
    title: `Our Services: Web, SEO, Ads & Branding | ${BRAND}`,
    description:
      'Web development, SEO, Meta & Google Ads, UI/UX and branding, mobile apps, and image & video editing. Everything your brand needs to grow online.',
  },
  '/portfolio': {
    title: `Portfolio: Websites & Campaigns We Built | ${BRAND}`,
    description:
      'Explore live websites, branding and digital marketing projects delivered by Ascend Media Labs for restaurants, retail, interiors and growing businesses.',
  },
  '/contact': {
    title: `Contact Us: Start Your Project | ${BRAND}`,
    description:
      'Tell us about your project. Call, email or WhatsApp Ascend Media Labs, or book a free consultation for web development and digital marketing.',
  },
  '/edutech': {
    title: 'Ascend Edutech: Computer Science Courses, Internships & Placement Support',
    description:
      'Learn full-stack web, Python & AI, cloud & DevOps, cyber security and DSA with live training, projects, internships and certification at Ascend Edutech.',
  },
};

const EDUTECH_HOME: Meta = STATIC['/edutech'];

const resolve = (pathname: string): Meta | null => {
  const path = pathname.replace(/\/+$/, '') || '/';

  if (path.startsWith('/admin')) {
    return { title: `Admin | ${BRAND}`, description: 'Private admin area.', noindex: true };
  }

  if (path === '/') return IS_EDUTECH_HOST ? EDUTECH_HOME : null; // null = keep index.html defaults

  if (STATIC[path]) return STATIC[path];

  const svc = path.match(/^\/services\/([^/]+)$/);
  if (svc) {
    const s = SERVICE_DETAILS.find((x) => x.slug === svc[1]);
    if (s) {
      return {
        title: `${s.navLabel} Services | ${BRAND}`,
        description: clip(`${s.tagline} ${s.overview}`),
      };
    }
  }

  const course = path.match(/^\/edutech\/([^/]+)$/);
  if (course) {
    const c = COURSES.find((x) => x.id === course[1]);
    const d = COURSE_DETAILS[course[1]];
    if (c) {
      return {
        title: `${c.title} Course | Ascend Edutech`,
        description: clip(d ? `${d.tagline} ${d.overview}` : c.description),
      };
    }
  }

  return null;
};

const setMeta = (selector: string, attr: 'name' | 'property', key: string, value: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
};

const setCanonical = (href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
};

/** Trail of [name, path] pairs for BreadcrumbList structured data. */
const crumbs = (pathname: string): [string, string][] => {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/' || path.startsWith('/admin')) return [];
  const trail: [string, string][] = [];

  const svc = path.match(/^\/services\/([^/]+)$/);
  if (svc) {
    const s = SERVICE_DETAILS.find((x) => x.slug === svc[1]);
    if (s) return [['Services', '/services'], [s.navLabel, path]];
  }
  const course = path.match(/^\/edutech\/([^/]+)$/);
  if (course) {
    const c = COURSES.find((x) => x.id === course[1]);
    if (c) return [['Edutech', '/edutech'], [c.title, path]];
  }
  const names: Record<string, string> = {
    '/about': 'About',
    '/services': 'Services',
    '/portfolio': 'Portfolio',
    '/contact': 'Contact',
    '/edutech': 'Edutech',
  };
  if (names[path]) trail.push([names[path], path]);
  return trail;
};

const setBreadcrumbLd = (base: string, trail: [string, string][]) => {
  const ID = 'route-breadcrumb-ld';
  document.getElementById(ID)?.remove();
  if (trail.length === 0) return;
  const items: [string, string][] = [['Home', '/'], ...trail];
  const el = document.createElement('script');
  el.type = 'application/ld+json';
  el.id = ID;
  el.text = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, p], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: base + p,
    })),
  });
  document.head.appendChild(el);
};

/**
 * Updates <title>, description, canonical, Open Graph and Twitter tags on every route change.
 * The homepage keeps whatever index.html ships with, so it is never altered.
 */
export default function RouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const head = document.head;
    // Remember the index.html defaults the first time we run.
    const w = window as unknown as { __seoDefaults?: Record<string, string> };
    if (!w.__seoDefaults) {
      w.__seoDefaults = {
        title: document.title,
        description: head.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ?? '',
        robots: head.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content ?? '',
      };
    }
    const def = w.__seoDefaults;

    const meta = resolve(pathname);
    const title = meta?.title ?? def.title;
    const description = meta?.description ?? def.description;

    const base = (IS_EDUTECH_HOST ? EDUTECH_URL : MAIN_URL).replace(/\/+$/, '');
    const cleanPath = pathname.replace(/\/+$/, '');
    const url = `${base}${cleanPath || '/'}`;

    document.title = title;
    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', url);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMeta('meta[name="twitter:url"]', 'name', 'twitter:url', url);
    setCanonical(url);
    setBreadcrumbLd(base, crumbs(pathname));
    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      meta?.noindex ? 'noindex, nofollow' : def.robots || 'index, follow',
    );
  }, [pathname]);

  return null;
}

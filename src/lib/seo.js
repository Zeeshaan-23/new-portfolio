export const SITE_URL = 'https://zeeshaan.vercel.app';
export const SITE_NAME = 'Shaik Zeeshaan Suhail';
export const OG_IMAGE = `${SITE_URL}/og-image.png`;

const OG_IMAGE_ALT = 'Terminal-style title card for Shaik Zeeshaan Suhail, Full-Stack Developer';

export const ROUTE_META = {
  home: {
    path: '/',
    title: 'Shaik Zeeshaan Suhail / Full-Stack Developer',
    description:
      'Portfolio of Shaik Zeeshaan Suhail — Full-Stack Developer and Computer Science Student at SRM University AP.'
  },
  about: {
    path: '/about',
    title: 'About / Shaik Zeeshaan Suhail',
    description:
      'Education, internships, skills, certifications, and timeline of Shaik Zeeshaan Suhail, Full-Stack Developer.'
  },
  work: {
    path: '/work',
    title: 'Work / Shaik Zeeshaan Suhail',
    description:
      'Projects by Shaik Zeeshaan Suhail: CrawlSync, eSign Platform, UniMeet, and the Hospital Management System.'
  },
  gallery: {
    path: '/gallery',
    title: 'Off-screen / Shaik Zeeshaan Suhail',
    description: 'Art and photo edits by Shaik Zeeshaan Suhail.'
  },
  contact: {
    path: '/contact',
    title: 'Contact / Shaik Zeeshaan Suhail',
    description: 'Contact Shaik Zeeshaan Suhail by email, LinkedIn, or the contact form.'
  }
};

const PERSON_JSON_LD = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  jobTitle: 'Full-Stack Developer',
  email: 'mailto:zeeshaansuhail23@gmail.com',
  alumniOf: 'SRM University AP',
  sameAs: [
    'https://github.com/Zeeshaan-23',
    'https://linkedin.com/in/zeeshaan-suhail',
    'https://leetcode.com/u/Zeeshaan__Codes/'
  ]
});

export function metaFor(route) {
  return ROUTE_META[route] || ROUTE_META.home;
}

/**
 * All head tags for one route. The build writes one HTML file per route with
 * this block inside it, so crawlers see the right title and description
 * without running JavaScript.
 */
export function seoHead(route) {
  const meta = metaFor(route);
  const url = `${SITE_URL}${meta.path}`;

  const tags = [
    `<title>${meta.title}</title>`,
    `<meta name="description" content="${meta.description}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${meta.title}" />`,
    `<meta property="og:description" content="${meta.description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${OG_IMAGE_ALT}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${meta.title}" />`,
    `<meta name="twitter:description" content="${meta.description}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<meta name="twitter:image:alt" content="${OG_IMAGE_ALT}" />`
  ];

  if (route === 'home') {
    tags.push(`<script type="application/ld+json">${PERSON_JSON_LD}</script>`);
  }

  return tags.join('\n    ');
}

/** Keep the head in sync when the visitor moves between pages. */
export function applySeo(route) {
  if (typeof document === 'undefined') return;

  const meta = metaFor(route);
  const url = `${SITE_URL}${meta.path}`;
  document.title = meta.title;

  const setContent = (selector, value) => {
    const element = document.querySelector(selector);
    if (element) element.setAttribute('content', value);
  };

  setContent('meta[name="description"]', meta.description);
  setContent('meta[property="og:title"]', meta.title);
  setContent('meta[property="og:description"]', meta.description);
  setContent('meta[property="og:url"]', url);
  setContent('meta[name="twitter:title"]', meta.title);
  setContent('meta[name="twitter:description"]', meta.description);

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.setAttribute('href', url);
}

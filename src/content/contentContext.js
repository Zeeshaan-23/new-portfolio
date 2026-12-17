import { createContext, useContext } from 'react';

export const ContentContext = createContext(null);

const NOW_TAIL = 'and sharpening Go and system design. Weekly LeetCode contests.';

/** Top-level content fields that are safe to save to the siteContent table. */
export const CONTENT_KEYS = [
  'personal',
  'education',
  'experience',
  'projects',
  'audit',
  'technicalSkills',
  'certifications',
  'achievements',
  'timeline',
  'fieldsOfStudy'
];

/**
 * The "now" line follows the newest project (the first item in the project
 * list). Add a project at the top of the list and this line updates by itself.
 */
export function buildNowLine(content) {
  const latest = Array.isArray(content.projects) ? content.projects[0] : null;
  const title = typeof latest?.title === 'string' ? latest.title.trim() : '';

  if (title) return `Building ${title} ${NOW_TAIL}`;
  return content.personal?.now ?? '';
}

function mergeContent(base, live) {
  if (!live || typeof live !== 'object') return base;

  const basePersonal = base.personal;
  const livePersonal = live.personal && typeof live.personal === 'object' ? live.personal : {};

  const pickArray = (key) => (Array.isArray(live[key]) ? live[key] : base[key]);
  const pickObject = (key) => (live[key] && typeof live[key] === 'object' ? live[key] : base[key]);

  const technicalSkills = pickObject('technicalSkills');
  const achievements = pickObject('achievements');

  return {
    ...base,
    ...live,
    personal: {
      ...basePersonal,
      ...livePersonal,
      linkedin: { ...basePersonal.linkedin, ...(livePersonal.linkedin ?? {}) },
      github: { ...basePersonal.github, ...(livePersonal.github ?? {}) },
      leetcode: { ...basePersonal.leetcode, ...(livePersonal.leetcode ?? {}) }
    },
    education: {
      ...base.education,
      ...(live.education && typeof live.education === 'object' ? live.education : {})
    },
    technicalSkills: {
      ...base.technicalSkills,
      ...technicalSkills,
      categories: Array.isArray(technicalSkills.categories)
        ? technicalSkills.categories
        : base.technicalSkills.categories
    },
    achievements: {
      ...base.achievements,
      ...achievements
    },
    experience: pickArray('experience'),
    projects: pickArray('projects'),
    fieldsOfStudy: pickArray('fieldsOfStudy'),
    certifications: pickArray('certifications'),
    audit: pickArray('audit'),
    timeline: pickArray('timeline')
  };
}

function mapGallery(photos) {
  return photos
    .filter((photo) => typeof photo.url === 'string' && photo.url !== '')
    .map((photo) => ({
      id: photo.id,
      src: photo.url,
      label: photo.name,
      alt: photo.alt || photo.description || photo.name,
      description: photo.description ?? '',
      fileName: photo.fileName ?? '',
      size: photo.size ?? null,
      timestamp: photo.timestamp ?? null
    }));
}

/** Build the content the site renders: live Convex data over static defaults. */
export function buildContent(base, live, liveGallery, meta = {}) {
  const source = mergeContent(base, live);
  const gallery =
    Array.isArray(liveGallery) && liveGallery.length > 0 ? mapGallery(liveGallery) : base.gallery;

  return {
    ...source,
    gallery,
    personal: { ...source.personal, now: buildNowLine(source) },
    isLive: Boolean(live),
    loading: Boolean(meta.loading),
    updatedAt: meta.updatedAt ?? null
  };
}

/** Copy only the editable content fields (drops the derived meta fields). */
export function pickContent(source) {
  const out = {};
  for (const key of CONTENT_KEYS) {
    if (source[key] !== undefined) out[key] = structuredClone(source[key]);
  }
  return out;
}

/** Content for all public pages and components. */
export function useContent() {
  const value = useContext(ContentContext);
  if (value === null) {
    throw new Error('useContent must be used inside <ContentProvider>.');
  }
  return value;
}

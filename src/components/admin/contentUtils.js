const cleanText = (value) => (typeof value === 'string' ? value.trim() : '');

const cleanLines = (value) =>
  (Array.isArray(value) ? value : []).map((item) => cleanText(item)).filter(Boolean);

/** A link must be a full https URL to be saved or shown. */
export function isHttpsUrl(value) {
  return /^https:\/\/\S+$/i.test(cleanText(value));
}

/** Return a list of link problems for the admin form. */
export function validateLinks(content) {
  const problems = [];

  (content.projects ?? []).forEach((project, index) => {
    const name = project.title || `Project ${index + 1}`;
    for (const key of ['live', 'repo']) {
      const value = cleanText(project[key]);
      if (value && !isHttpsUrl(value)) {
        problems.push(`${name}: ${key} must be a full https:// URL.`);
      }
    }
  });

  return problems;
}

/** Trim and tidy the content before it is saved. */
export function cleanContent(input) {
  const data = structuredClone(input);
  const personal = data.personal ?? {};

  data.personal = {
    ...personal,
    name: cleanText(personal.name),
    shortName: cleanText(personal.shortName),
    brandName: cleanText(personal.brandName),
    headline: cleanText(personal.headline),
    tagline: cleanText(personal.tagline),
    location: cleanText(personal.location),
    email: cleanText(personal.email),
    phone: cleanText(personal.phone),
    linkedin: {
      label: cleanText(personal.linkedin?.label),
      url: cleanText(personal.linkedin?.url)
    },
    github: {
      username: cleanText(personal.github?.username),
      label: cleanText(personal.github?.label),
      url: cleanText(personal.github?.url)
    },
    leetcode: {
      username: cleanText(personal.leetcode?.username),
      url: cleanText(personal.leetcode?.url)
    }
  };

  const education = data.education ?? {};
  data.education = {
    ...education,
    institution: cleanText(education.institution),
    location: cleanText(education.location),
    degree: cleanText(education.degree),
    period: cleanText(education.period),
    cgpa: cleanText(education.cgpa),
    coursework: cleanLines(education.coursework)
  };

  data.experience = (data.experience ?? []).map((job, index) => ({
    ...job,
    id: cleanText(job.id) || `job-${Date.now()}-${index}`,
    company: cleanText(job.company),
    role: cleanText(job.role),
    period: cleanText(job.period),
    location: cleanText(job.location),
    description: cleanText(job.description),
    bullets: cleanLines(job.bullets),
    stack: cleanLines(job.stack),
    notes: (job.notes ?? [])
      .map((note) => ({ label: cleanText(note.label), text: cleanText(note.text) }))
      .filter((note) => note.label || note.text)
  }));

  data.projects = (data.projects ?? []).map((project, index) => {
    const cleaned = {
      ...project,
      id: cleanText(project.id) || `project-${Date.now()}-${index}`,
      title: cleanText(project.title) || 'Untitled project',
      role: cleanText(project.role),
      timeline: cleanText(project.timeline),
      stack: cleanLines(project.stack),
      repo: cleanText(project.repo),
      live: cleanText(project.live),
      description: cleanText(project.description),
      bullets: cleanLines(project.bullets),
      details: cleanLines(project.details)
    };

    const caseStudy = {
      problem: cleanText(project.caseStudy?.problem),
      built: cleanText(project.caseStudy?.built),
      result: cleanText(project.caseStudy?.result)
    };

    if (caseStudy.problem || caseStudy.built || caseStudy.result) {
      cleaned.caseStudy = caseStudy;
    } else {
      delete cleaned.caseStudy;
    }

    if (!cleaned.live) delete cleaned.live;
    if (!cleaned.repo) delete cleaned.repo;

    return cleaned;
  });

  data.audit = (data.audit ?? [])
    .map((row, index) => ({
      id: cleanText(row.id) || `audit-${index}`,
      issue: cleanText(row.issue),
      fix: cleanText(row.fix)
    }))
    .filter((row) => row.issue || row.fix);

  data.fieldsOfStudy = (data.fieldsOfStudy ?? [])
    .map((field, index) => ({
      id: cleanText(field.id) || `field-${Date.now()}-${index}`,
      title: cleanText(field.title),
      tag: cleanText(field.tag),
      description: cleanText(field.description),
      skills: cleanLines(field.skills)
    }))
    .filter((field) => field.title || field.description);

  data.technicalSkills = {
    categories: (data.technicalSkills?.categories ?? [])
      .map((category) => ({
        name: cleanText(category.name),
        skills: cleanLines(category.skills)
      }))
      .filter((category) => category.name || category.skills.length > 0)
  };

  data.certifications = (data.certifications ?? [])
    .map((item) => ({ name: cleanText(item.name), issuer: cleanText(item.issuer) }))
    .filter((item) => item.name || item.issuer);

  const achievements = data.achievements ?? {};
  data.achievements = {
    competitiveProgramming: {
      title: cleanText(achievements.competitiveProgramming?.title),
      description: cleanText(achievements.competitiveProgramming?.description)
    },
    cybersecurity: {
      title: cleanText(achievements.cybersecurity?.title),
      description: cleanText(achievements.cybersecurity?.description),
      topics: cleanLines(achievements.cybersecurity?.topics)
    }
  };

  return data;
}

let seq = 0;
const nextId = (prefix) => {
  seq += 1;
  return `${prefix}-${Date.now()}-${seq}`;
};

export const newExperience = () => ({
  id: nextId('job'),
  company: '',
  role: '',
  period: '',
  location: '',
  description: '',
  bullets: [],
  stack: [],
  notes: []
});

export const newNote = () => ({ label: '', text: '' });

export const newProject = () => ({
  id: nextId('project'),
  title: '',
  role: '',
  timeline: '',
  stack: [],
  repo: '',
  live: '',
  description: '',
  bullets: [],
  details: []
});

export const newAuditRow = () => ({ id: nextId('audit'), issue: '', fix: '' });

export const newField = () => ({
  id: nextId('field'),
  title: '',
  tag: '',
  description: '',
  skills: []
});

export const newCategory = () => ({ name: '', skills: [] });

export const newCertification = () => ({ name: '', issuer: '' });

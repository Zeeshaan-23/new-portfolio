import { useState } from 'react';
import { BulletList, Stack } from './EntryBits';

function CaseStudy({ project }) {
  const { caseStudy } = project;
  if (!caseStudy) return null;

  return (
    <div className="case-study" role="region" aria-label={`${project.title} case study`}>
      <p className="case-study-line">
        <span className="case-study-key">problem</span>
        <span>{caseStudy.problem}</span>
      </p>
      <p className="case-study-line">
        <span className="case-study-key">built</span>
        <span>{caseStudy.built}</span>
      </p>
      <p className="case-study-line case-study-result">
        <span className="case-study-key">result</span>
        <span>{caseStudy.result}</span>
      </p>
    </div>
  );
}

function ProjectCard({ project, index, small }) {
  const [caseOpen, setCaseOpen] = useState(false);
  const hasCase = Boolean(project.caseStudy);

  return (
    <article className={`project-card${small ? ' is-small' : ''}`}>
      <div className="project-card-head">
        <span className="project-card-index" aria-hidden="true">
          [{String(index + 1).padStart(2, '0')}]
        </span>
        <div className="project-topline">
          <span>{project.timeline}</span>
          <span>{project.role}</span>
        </div>
      </div>

      <h4 className="project-card-title">{project.title}</h4>
      <p className="project-card-desc">{project.description}</p>
      <Stack items={project.stack} />
      <BulletList items={project.bullets} more={project.details} />

      <div className="project-card-actions">
        {hasCase ? (
          <button
            type="button"
            className="case-toggle"
            aria-expanded={caseOpen}
            onClick={() => setCaseOpen((open) => !open)}
          >
            {caseOpen ? '[ - close case study ]' : '[ + case study ]'}
          </button>
        ) : null}

        {project.live ? (
          <a href={project.live} target="_blank" rel="noreferrer" className="project-card-link">
            visit project <span aria-hidden="true">↗</span>
          </a>
        ) : null}

        {project.repo ? (
          <a href={project.repo} target="_blank" rel="noreferrer" className="project-card-link">
            repository <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <span className="project-card-link is-muted">private</span>
        )}
      </div>

      {hasCase && caseOpen ? <CaseStudy project={project} /> : null}
    </article>
  );
}

/**
 * Full project list: every project is visible at once as a card.
 * Smaller items (like Hospital Management System) get a quieter card.
 */
export default function ProjectList({ projects }) {
  return (
    <div className="project-list">
      {projects.map((project, index) => (
        <ProjectCard
          key={project.id}
          project={project}
          index={index}
          small={project.id === 'hospital-mgmt'}
        />
      ))}
    </div>
  );
}

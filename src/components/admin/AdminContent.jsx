import { useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { buildNowLine, pickContent, useContent } from '../../content/contentContext';
import {
  cleanContent,
  validateLinks,
  newExperience,
  newNote,
  newProject,
  newAuditRow,
  newField,
  newCategory,
  newCertification
} from './contentUtils';

function Field({ label, value, onChange, placeholder, span }) {
  return (
    <label className={`admin-field${span ? ' is-span' : ''}`}>
      <span className="admin-label">{label}</span>
      <input
        className="admin-input"
        type="text"
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function TextArea({ label, value, onChange, rows = 3, placeholder, span = true }) {
  return (
    <label className={`admin-field${span ? ' is-span' : ''}`}>
      <span className="admin-label">{label}</span>
      <textarea
        className="admin-textarea"
        rows={rows}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function LinesField({ label, value, onChange, rows = 3, placeholder, hint }) {
  const lines = Array.isArray(value) ? value : [];

  return (
    <label className="admin-field is-span">
      <span className="admin-label">
        {label}
        {hint ? ` — ${hint}` : ''}
      </span>
      <textarea
        className="admin-textarea"
        rows={rows}
        value={lines.join('\n')}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value.split('\n'))}
      />
    </label>
  );
}

function CommaField({ label, value, onChange, placeholder, span }) {
  const items = Array.isArray(value) ? value : [];

  return (
    <label className={`admin-field${span ? ' is-span' : ''}`}>
      <span className="admin-label">{label} — separate with commas</span>
      <input
        className="admin-input"
        type="text"
        value={items.join(', ')}
        placeholder={placeholder}
        onChange={(event) =>
          onChange(event.target.value.split(',').map((part) => part.trim()))
        }
      />
    </label>
  );
}

function moveItem(list, index, direction) {
  const target = index + direction;
  if (!Array.isArray(list) || target < 0 || target >= list.length) return list;

  const next = list.slice();
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function ContentForm({ initial, isLive }) {
  const saveContent = useMutation(api.content.save);
  const [data, setData] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  const patch = (mutator) => {
    setData((previous) => {
      const next = structuredClone(previous);
      mutator(next);
      return next;
    });
    setDirty(true);
    setStatus(null);
  };

  const handleSave = async () => {
    setStatus(null);
    const cleaned = cleanContent(data);
    const problems = validateLinks(cleaned);

    if (problems.length > 0) {
      setStatus({ error: problems.join(' ') });
      return;
    }

    setSaving(true);
    try {
      await saveContent({ data: cleaned });
      setData(cleaned);
      setDirty(false);
      setStatus({ ok: 'Saved. The public pages use this content now.' });
    } catch (error) {
      const message =
        typeof error?.data === 'string'
          ? error.data
          : 'Could not save. Check the Convex connection and try again.';
      setStatus({ error: message });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setData(initial);
    setDirty(false);
    setStatus(null);
  };

  const experience = data.experience ?? [];
  const projects = data.projects ?? [];
  const audit = data.audit ?? [];
  const fieldsOfStudy = data.fieldsOfStudy ?? [];
  const categories = data.technicalSkills?.categories ?? [];
  const certifications = data.certifications ?? [];
  const achievements = data.achievements ?? {};

  return (
    <div className="admin-stack">
      <div className="admin-savebar">
        <div className="admin-item-actions">
          <button
            type="button"
            className="admin-btn is-primary"
            disabled={saving || !dirty}
            onClick={() => void handleSave()}
          >
            {saving ? 'saving...' : 'save changes'}
          </button>
          <button
            type="button"
            className="admin-btn"
            disabled={saving || !dirty}
            onClick={handleReset}
          >
            discard
          </button>
          {status?.ok ? (
            <span className="admin-status" role="status">
              {status.ok}
            </span>
          ) : null}
          {status?.error ? (
            <span className="admin-error" role="alert">
              {status.error}
            </span>
          ) : null}
        </div>
        <span className="admin-hint">
          {isLive
            ? 'Editing live content. Save to publish.'
            : 'Showing the built-in content. Save to start live editing.'}
        </span>
      </div>

      {/* Personal */}
      <section className="admin-card admin-stack">
        <h2 className="admin-card-title">Personal</h2>
        <div className="admin-fields">
          <Field
            label="name"
            value={data.personal.name}
            onChange={(value) => patch((d) => { d.personal.name = value; })}
          />
          <Field
            label="brand name"
            value={data.personal.brandName}
            onChange={(value) => patch((d) => { d.personal.brandName = value; })}
          />
          <Field
            label="headline"
            value={data.personal.headline}
            onChange={(value) => patch((d) => { d.personal.headline = value; })}
          />
          <Field
            label="location"
            value={data.personal.location}
            onChange={(value) => patch((d) => { d.personal.location = value; })}
          />
          <Field
            label="email"
            value={data.personal.email}
            onChange={(value) => patch((d) => { d.personal.email = value; })}
          />
          <Field
            label="phone"
            value={data.personal.phone}
            onChange={(value) => patch((d) => { d.personal.phone = value; })}
          />
          <Field
            label="tagline"
            span
            value={data.personal.tagline}
            onChange={(value) => patch((d) => { d.personal.tagline = value; })}
          />
          <Field
            label="linkedin label"
            value={data.personal.linkedin?.label}
            onChange={(value) => patch((d) => { d.personal.linkedin.label = value; })}
          />
          <Field
            label="linkedin url"
            value={data.personal.linkedin?.url}
            onChange={(value) => patch((d) => { d.personal.linkedin.url = value; })}
          />
          <Field
            label="github username"
            value={data.personal.github?.username}
            onChange={(value) => patch((d) => { d.personal.github.username = value; })}
          />
          <Field
            label="github label"
            value={data.personal.github?.label}
            onChange={(value) => patch((d) => { d.personal.github.label = value; })}
          />
          <Field
            label="github url"
            value={data.personal.github?.url}
            onChange={(value) => patch((d) => { d.personal.github.url = value; })}
          />
          <Field
            label="leetcode username"
            value={data.personal.leetcode?.username}
            onChange={(value) => patch((d) => { d.personal.leetcode.username = value; })}
          />
          <Field
            label="leetcode url"
            value={data.personal.leetcode?.url}
            onChange={(value) => patch((d) => { d.personal.leetcode.url = value; })}
          />
        </div>
      </section>

      {/* Education */}
      <section className="admin-card admin-stack">
        <h2 className="admin-card-title">Education (about record)</h2>
        <div className="admin-fields">
          <Field
            label="institution"
            value={data.education.institution}
            onChange={(value) => patch((d) => { d.education.institution = value; })}
          />
          <Field
            label="location"
            value={data.education.location}
            onChange={(value) => patch((d) => { d.education.location = value; })}
          />
          <Field
            label="degree"
            span
            value={data.education.degree}
            onChange={(value) => patch((d) => { d.education.degree = value; })}
          />
          <Field
            label="period"
            value={data.education.period}
            onChange={(value) => patch((d) => { d.education.period = value; })}
          />
          <Field
            label="cgpa"
            value={data.education.cgpa}
            onChange={(value) => patch((d) => { d.education.cgpa = value; })}
          />
          <LinesField
            label="coursework"
            hint="one item per line"
            rows={4}
            value={data.education.coursework}
            onChange={(value) => patch((d) => { d.education.coursework = value; })}
          />
        </div>
      </section>

      {/* Experience / work timeline */}
      <section className="admin-card admin-stack">
        <div className="admin-section-head">
          <h2 className="admin-card-title" style={{ marginBottom: 0 }}>
            Work timeline (internships)
          </h2>
          <button
            type="button"
            className="admin-btn"
            onClick={() =>
              patch((d) => {
                d.experience = [newExperience(), ...(d.experience ?? [])];
              })
            }
          >
            + add internship
          </button>
        </div>
        <p className="admin-hint">
          The first entry is the newest. Each entry&apos;s &quot;more+&quot; notes open in the
          floating card on the timeline. Add a new entry at the top to show it as most recent.
        </p>

        {experience.length === 0 ? (
          <p className="admin-muted">No internships yet.</p>
        ) : null}

        {experience.map((job, index) => (
          <article className="admin-item" key={job.id ?? index}>
            <div className="admin-item-head">
              <div>
                <p className="admin-item-title">
                  {String(index + 1).padStart(2, '0')} · {job.company || 'New internship'}
                </p>
                <p className="admin-item-sub">{job.period || 'period'}</p>
              </div>
              <div className="admin-item-actions">
                <button
                  type="button"
                  className="admin-btn"
                  disabled={index === 0}
                  onClick={() =>
                    patch((d) => {
                      d.experience = moveItem(d.experience, index, -1);
                    })
                  }
                >
                  ↑ up
                </button>
                <button
                  type="button"
                  className="admin-btn"
                  disabled={index === experience.length - 1}
                  onClick={() =>
                    patch((d) => {
                      d.experience = moveItem(d.experience, index, 1);
                    })
                  }
                >
                  ↓ down
                </button>
                <button
                  type="button"
                  className="admin-btn is-danger"
                  onClick={() => {
                    if (!window.confirm(`Remove "${job.company || 'this internship'}"?`)) return;
                    patch((d) => {
                      d.experience = d.experience.filter((_, i) => i !== index);
                    });
                  }}
                >
                  remove
                </button>
              </div>
            </div>

            <div className="admin-fields">
              <Field
                label="company"
                value={job.company}
                onChange={(value) => patch((d) => { d.experience[index].company = value; })}
              />
              <Field
                label="role"
                value={job.role}
                onChange={(value) => patch((d) => { d.experience[index].role = value; })}
              />
              <Field
                label="period"
                value={job.period}
                onChange={(value) => patch((d) => { d.experience[index].period = value; })}
              />
              <Field
                label="location"
                value={job.location}
                onChange={(value) => patch((d) => { d.experience[index].location = value; })}
              />
              <TextArea
                label="description"
                rows={3}
                value={job.description}
                onChange={(value) => patch((d) => { d.experience[index].description = value; })}
              />
              <LinesField
                label="bullets"
                hint="one per line"
                rows={4}
                value={job.bullets}
                onChange={(value) => patch((d) => { d.experience[index].bullets = value; })}
              />
              <CommaField
                label="stack"
                value={job.stack}
                onChange={(value) => patch((d) => { d.experience[index].stack = value; })}
              />
            </div>

            <div className="admin-stack">
              <div className="admin-section-head">
                <span className="admin-label">more+ notes</span>
                <button
                  type="button"
                  className="admin-btn"
                  onClick={() =>
                    patch((d) => {
                      const notes = d.experience[index].notes ?? [];
                      d.experience[index].notes = [...notes, newNote()];
                    })
                  }
                >
                  + add note
                </button>
              </div>

              {(job.notes ?? []).length === 0 ? (
                <p className="admin-muted">No notes yet.</p>
              ) : null}

              {(job.notes ?? []).map((note, noteIndex) => (
                <div className="admin-note-item" key={noteIndex}>
                  <div className="admin-fields">
                    <Field
                      label="note label"
                      value={note.label}
                      onChange={(value) =>
                        patch((d) => { d.experience[index].notes[noteIndex].label = value; })
                      }
                    />
                    <Field
                      label="note text"
                      span
                      value={note.text}
                      onChange={(value) =>
                        patch((d) => { d.experience[index].notes[noteIndex].text = value; })
                      }
                    />
                  </div>
                  <div className="admin-item-actions">
                    <button
                      type="button"
                      className="admin-btn is-danger"
                      onClick={() =>
                        patch((d) => {
                          d.experience[index].notes = d.experience[index].notes.filter(
                            (_, i) => i !== noteIndex
                          );
                        })
                      }
                    >
                      remove note
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>

      {/* Security audit */}
      <section className="admin-card admin-stack">
        <div className="admin-section-head">
          <h2 className="admin-card-title" style={{ marginBottom: 0 }}>
            Security audit (Open Idea notes)
          </h2>
          <button
            type="button"
            className="admin-btn"
            onClick={() =>
              patch((d) => {
                d.audit = [...(d.audit ?? []), newAuditRow()];
              })
            }
          >
            + add finding
          </button>
        </div>

        {audit.length === 0 ? <p className="admin-muted">No findings yet.</p> : null}

        {audit.map((row, index) => (
          <div className="admin-item" key={row.id ?? index}>
            <div className="admin-fields">
              <Field
                label="before (issue)"
                value={row.issue}
                onChange={(value) => patch((d) => { d.audit[index].issue = value; })}
              />
              <Field
                label="after (fix)"
                value={row.fix}
                onChange={(value) => patch((d) => { d.audit[index].fix = value; })}
              />
            </div>
            <div className="admin-item-actions">
              <button
                type="button"
                className="admin-btn is-danger"
                onClick={() =>
                  patch((d) => {
                    d.audit = d.audit.filter((_, i) => i !== index);
                  })
                }
              >
                remove finding
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* Projects */}
      <section className="admin-card admin-stack">
        <div className="admin-section-head">
          <h2 className="admin-card-title" style={{ marginBottom: 0 }}>
            Projects
          </h2>
          <button
            type="button"
            className="admin-btn is-primary"
            onClick={() =>
              patch((d) => {
                d.projects = [newProject(), ...(d.projects ?? [])];
              })
            }
          >
            + add project
          </button>
        </div>

        <p className="admin-now-preview">
          The first project is the newest. Home &quot;now&quot; line:{' '}
          <strong>{buildNowLine(data)}</strong>
        </p>
        <p className="admin-hint">
          New projects go to the top of the list. &quot;more+&quot; details are the extra notes
          on the card. A live link shows only when it is a full https:// URL.
        </p>

        {projects.length === 0 ? <p className="admin-muted">No projects yet.</p> : null}

        {projects.map((project, index) => (
          <article className="admin-item" key={project.id ?? index}>
            <div className="admin-item-head">
              <div>
                <p className="admin-item-title">
                  {String(index + 1).padStart(2, '0')} · {project.title || 'New project'}
                </p>
                <p className="admin-item-sub">
                  {index === 0 ? 'newest project' : project.timeline || 'project'}
                </p>
              </div>
              <div className="admin-item-actions">
                <button
                  type="button"
                  className="admin-btn"
                  disabled={index === 0}
                  onClick={() =>
                    patch((d) => {
                      d.projects = moveItem(d.projects, index, -1);
                    })
                  }
                >
                  ↑ up
                </button>
                <button
                  type="button"
                  className="admin-btn"
                  disabled={index === projects.length - 1}
                  onClick={() =>
                    patch((d) => {
                      d.projects = moveItem(d.projects, index, 1);
                    })
                  }
                >
                  ↓ down
                </button>
                <button
                  type="button"
                  className="admin-btn is-danger"
                  onClick={() => {
                    if (!window.confirm(`Remove "${project.title || 'this project'}"?`)) return;
                    patch((d) => {
                      d.projects = d.projects.filter((_, i) => i !== index);
                    });
                  }}
                >
                  remove
                </button>
              </div>
            </div>

            <div className="admin-fields">
              <Field
                label="title"
                value={project.title}
                onChange={(value) => patch((d) => { d.projects[index].title = value; })}
              />
              <Field
                label="role"
                value={project.role}
                onChange={(value) => patch((d) => { d.projects[index].role = value; })}
              />
              <Field
                label="timeline"
                value={project.timeline}
                onChange={(value) => patch((d) => { d.projects[index].timeline = value; })}
              />
              <Field
                label="live url (https)"
                value={project.live}
                placeholder="https://example.com"
                onChange={(value) => patch((d) => { d.projects[index].live = value; })}
              />
              <Field
                label="repo url (https)"
                value={project.repo}
                placeholder="https://github.com/..."
                onChange={(value) => patch((d) => { d.projects[index].repo = value; })}
              />
              <CommaField
                label="stack"
                value={project.stack}
                onChange={(value) => patch((d) => { d.projects[index].stack = value; })}
              />
              <TextArea
                label="description"
                rows={3}
                value={project.description}
                onChange={(value) => patch((d) => { d.projects[index].description = value; })}
              />
              <LinesField
                label="bullets"
                hint="one per line"
                rows={4}
                value={project.bullets}
                onChange={(value) => patch((d) => { d.projects[index].bullets = value; })}
              />
              <LinesField
                label="more+ details"
                hint="one per line"
                rows={4}
                value={project.details}
                onChange={(value) => patch((d) => { d.projects[index].details = value; })}
              />
              <Field
                label="case study — problem"
                span
                value={project.caseStudy?.problem}
                onChange={(value) =>
                  patch((d) => {
                    const project = d.projects[index];
                    const base = { problem: '', built: '', result: '', ...(project.caseStudy ?? {}) };
                    project.caseStudy = { ...base, problem: value };
                  })
                }
              />
              <Field
                label="case study — built"
                span
                value={project.caseStudy?.built}
                onChange={(value) =>
                  patch((d) => {
                    const project = d.projects[index];
                    const base = { problem: '', built: '', result: '', ...(project.caseStudy ?? {}) };
                    project.caseStudy = { ...base, built: value };
                  })
                }
              />
              <Field
                label="case study — result"
                span
                value={project.caseStudy?.result}
                onChange={(value) =>
                  patch((d) => {
                    const project = d.projects[index];
                    const base = { problem: '', built: '', result: '', ...(project.caseStudy ?? {}) };
                    project.caseStudy = { ...base, result: value };
                  })
                }
              />
            </div>
          </article>
        ))}
      </section>

      {/* Fields of study */}
      <section className="admin-card admin-stack">
        <div className="admin-section-head">
          <h2 className="admin-card-title" style={{ marginBottom: 0 }}>
            About page — fields of study
          </h2>
          <button
            type="button"
            className="admin-btn"
            onClick={() =>
              patch((d) => {
                d.fieldsOfStudy = [...(d.fieldsOfStudy ?? []), newField()];
              })
            }
          >
            + add field
          </button>
        </div>

        {fieldsOfStudy.length === 0 ? <p className="admin-muted">No fields yet.</p> : null}

        {fieldsOfStudy.map((field, index) => (
          <article className="admin-item" key={field.id ?? index}>
            <div className="admin-item-head">
              <div>
                <p className="admin-item-title">
                  {String(index + 1).padStart(2, '0')} · {field.title || 'New field'}
                </p>
                <p className="admin-item-sub">{field.tag || 'tag'}</p>
              </div>
              <button
                type="button"
                className="admin-btn is-danger"
                onClick={() =>
                  patch((d) => {
                    d.fieldsOfStudy = d.fieldsOfStudy.filter((_, i) => i !== index);
                  })
                }
              >
                remove field
              </button>
            </div>
            <div className="admin-fields">
              <Field
                label="title"
                value={field.title}
                onChange={(value) => patch((d) => { d.fieldsOfStudy[index].title = value; })}
              />
              <Field
                label="tag"
                value={field.tag}
                onChange={(value) => patch((d) => { d.fieldsOfStudy[index].tag = value; })}
              />
              <TextArea
                label="description"
                rows={3}
                value={field.description}
                onChange={(value) => patch((d) => { d.fieldsOfStudy[index].description = value; })}
              />
              <LinesField
                label="skills"
                hint="one per line"
                rows={4}
                value={field.skills}
                onChange={(value) => patch((d) => { d.fieldsOfStudy[index].skills = value; })}
              />
            </div>
          </article>
        ))}
      </section>

      {/* Skills */}
      <section className="admin-card admin-stack">
        <div className="admin-section-head">
          <h2 className="admin-card-title" style={{ marginBottom: 0 }}>
            About page — skills
          </h2>
          <button
            type="button"
            className="admin-btn"
            onClick={() =>
              patch((d) => {
                d.technicalSkills = {
                  categories: [...(d.technicalSkills?.categories ?? []), newCategory()]
                };
              })
            }
          >
            + add category
          </button>
        </div>

        {categories.length === 0 ? <p className="admin-muted">No categories yet.</p> : null}

        {categories.map((category, index) => (
          <div className="admin-item" key={index}>
            <div className="admin-fields">
              <Field
                label="category name"
                value={category.name}
                onChange={(value) =>
                  patch((d) => { d.technicalSkills.categories[index].name = value; })
                }
              />
              <CommaField
                label="skills"
                span
                value={category.skills}
                onChange={(value) =>
                  patch((d) => { d.technicalSkills.categories[index].skills = value; })
                }
              />
            </div>
            <div className="admin-item-actions">
              <button
                type="button"
                className="admin-btn is-danger"
                onClick={() =>
                  patch((d) => {
                    d.technicalSkills.categories = d.technicalSkills.categories.filter(
                      (_, i) => i !== index
                    );
                  })
                }
              >
                remove category
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* Certifications */}
      <section className="admin-card admin-stack">
        <div className="admin-section-head">
          <h2 className="admin-card-title" style={{ marginBottom: 0 }}>
            About page — certifications
          </h2>
          <button
            type="button"
            className="admin-btn"
            onClick={() =>
              patch((d) => {
                d.certifications = [...(d.certifications ?? []), newCertification()];
              })
            }
          >
            + add certification
          </button>
        </div>

        {certifications.length === 0 ? <p className="admin-muted">No certifications yet.</p> : null}

        {certifications.map((item, index) => (
          <div className="admin-item" key={index}>
            <div className="admin-fields">
              <Field
                label="name"
                value={item.name}
                onChange={(value) => patch((d) => { d.certifications[index].name = value; })}
              />
              <Field
                label="issuer"
                value={item.issuer}
                onChange={(value) => patch((d) => { d.certifications[index].issuer = value; })}
              />
            </div>
            <div className="admin-item-actions">
              <button
                type="button"
                className="admin-btn is-danger"
                onClick={() =>
                  patch((d) => {
                    d.certifications = d.certifications.filter((_, i) => i !== index);
                  })
                }
              >
                remove certification
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* Achievement notes */}
      <section className="admin-card admin-stack">
        <h2 className="admin-card-title">About page — achievement notes</h2>
        <div className="admin-fields">
          <Field
            label="competitive programming title"
            value={achievements.competitiveProgramming?.title}
            onChange={(value) =>
              patch((d) => { d.achievements.competitiveProgramming.title = value; })
            }
          />
          <Field
            label="cybersecurity title"
            value={achievements.cybersecurity?.title}
            onChange={(value) => patch((d) => { d.achievements.cybersecurity.title = value; })}
          />
          <TextArea
            label="competitive programming description"
            rows={3}
            value={achievements.competitiveProgramming?.description}
            onChange={(value) =>
              patch((d) => { d.achievements.competitiveProgramming.description = value; })
            }
          />
          <TextArea
            label="cybersecurity description"
            rows={3}
            value={achievements.cybersecurity?.description}
            onChange={(value) =>
              patch((d) => { d.achievements.cybersecurity.description = value; })
            }
          />
        </div>
      </section>
    </div>
  );
}

export default function AdminContent() {
  const live = useQuery(api.content.get);
  const content = useContent();

  if (live === undefined) {
    return <p className="admin-muted">Loading content...</p>;
  }

  if (live !== null && content.updatedAt !== live.updatedAt) {
    return <p className="admin-muted">Loading content...</p>;
  }

  // useContent() already merges the live Convex content over the built-in defaults.
  return <ContentForm initial={pickContent(content)} isLive={Boolean(live)} />;
}

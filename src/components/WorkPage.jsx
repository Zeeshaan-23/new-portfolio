import { useMemo } from 'react';
import { useContent } from '../content/contentContext';
import Section from './Section';
import JourneyTimeline from './JourneyTimeline';
import ProjectList from './ProjectList';
import ProjectShowcase from './ProjectShowcase';

export default function WorkPage() {
  const { education, experience, projects, audit } = useContent();

  const journey = useMemo(() => {
    const eduDate = education.period
      ? education.period.split('–')[0].trim()
      : 'Aug 2024';

    const educationItem = {
      id: 'btech',
      date: eduDate,
      tag: 'education',
      title: education.institution,
      subtitle: education.degree,
      location: education.location,
      description: [
        education.period,
        education.cgpa ? `CGPA ${education.cgpa}` : ''
      ]
        .filter(Boolean)
        .join(' · ')
    };

    const jobs = (experience ?? [])
      .slice()
      .reverse()
      .map((job, index) => ({
        id: job.id ?? `job-${index}`,
        date: job.period,
        tag: 'internship',
        title: job.company,
        subtitle: job.role,
        location: job.location,
        description: job.description,
        stack: job.stack,
        bullets: job.bullets,
        notes: job.notes,
        audit: job.id === 'open-idea' ? audit : undefined
      }));

    return [educationItem, ...jobs];
  }, [education, experience, audit]);

  return (
    <Section id="work" index="02" title="work" path="~/work">
      <div className="page-blocks">
        <section className="page-block" aria-labelledby="work-timeline">
          <h3 className="block-head" id="work-timeline">
            timeline
          </h3>
          <JourneyTimeline items={journey} />
        </section>

        <section className="page-block" aria-labelledby="work-projects">
          <h3 className="block-head" id="work-projects">
            projects
          </h3>
          <ProjectList projects={projects ?? []} />

          <details className="project-carousel-extra">
            <summary>carousel view</summary>
            <ProjectShowcase projects={projects ?? []} />
          </details>
        </section>
      </div>
    </Section>
  );
}

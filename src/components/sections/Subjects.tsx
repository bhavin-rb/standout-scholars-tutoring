import { Atom, Sigma } from 'lucide-react';

import { subjectDetails } from '../../data/subjects';
import { Container } from '../layout/Container';
import { Section, SectionHeading } from '../layout/Section';

export function Subjects() {
  return (
    <Section id="subjects">
      <Container>
        <SectionHeading
          eyebrow="What we teach"
          title={
            <>
              Two subjects, taught <span className="text-blue">all the way through</span>
            </>
          }
          lead="Specialising in Mathematics and Physics means I already know your syllabus, your exam board and the exact question style you are facing — so we can skip straight to what is blocking you."
        />

        <div className="mt-14 grid gap-7 md:grid-cols-2">
          {subjectDetails.map((subject) => {
            const Icon = subject.icon === 'sigma' ? Sigma : Atom;
            return (
              <article
                key={subject.name}
                className="group rounded-card border-ink/10 shadow-soft hover:border-blue/30 hover:shadow-lift relative overflow-hidden border bg-white p-8 transition-all duration-300 hover:-translate-y-1 sm:p-10"
              >
                <div
                  aria-hidden="true"
                  className="bg-surface-muted/50 absolute -top-16 -right-16 h-44 w-44 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-100 sm:-top-10 sm:-right-10"
                />
                <div className="relative">
                  <span className="bg-brand-deep text-teal inline-flex h-14 w-14 items-center justify-center rounded-2xl">
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </span>

                  <h3 className="mt-6 text-2xl">{subject.name}</h3>
                  <p className="text-ink-soft mt-3 text-[0.9375rem] leading-relaxed">
                    {subject.blurb}
                  </p>

                  <ul className="mt-7 flex flex-wrap gap-2.5">
                    {subject.topics.map((topic) => (
                      <li
                        key={topic}
                        className="border-ink/12 bg-surface text-ink-soft rounded-full border px-3.5 py-1.5 text-sm font-medium"
                      >
                        {topic}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}

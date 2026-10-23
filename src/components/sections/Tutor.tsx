import { Check, Mail, MessageCircle } from 'lucide-react';

import { mailtoLink, site, tutor, whatsappLink } from '../../data/site';
import { Container } from '../layout/Container';
import { Section, SectionHeading } from '../layout/Section';

export function Tutor() {
  return (
    <Section id="tutor" muted>
      <Container>
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <div className="bg-brand-deep relative mx-auto flex aspect-square w-full max-w-sm items-center justify-center overflow-hidden rounded-3xl shadow-lift">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-70"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 30% 20%, rgba(120,213,215,0.45), transparent 55%), radial-gradient(circle at 78% 82%, rgba(32,129,195,0.45), transparent 58%)',
                }}
              />
              {tutor.photo ? (
                <img
                  src={tutor.photo}
                  alt={`${tutor.name}, ${tutor.role}`}
                  className="relative h-full w-full object-cover"
                />
              ) : (
                <img
                  src="/brand/crest-white.png"
                  alt=""
                  width={448}
                  height={573}
                  loading="lazy"
                  decoding="async"
                  className="relative h-[58%] w-auto object-contain"
                />
              )}
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={whatsappLink(
                  `Hi ${site.tutorName}, I would like to ask you about a Mathematics or Physics lesson.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="font-display text-blue hover:bg-blue/10 inline-flex items-center gap-2 rounded-full border-2 border-blue px-5 py-2.5 text-[0.9375rem] font-semibold transition-colors"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp {site.whatsappDisplay}
              </a>
              <a
                href={mailtoLink('Lesson enquiry', 'Hi Bhavin, I would like to book a lesson.')}
                className="text-ink-soft hover:bg-ink/5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[0.9375rem] font-semibold transition-colors"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                {site.email}
              </a>
            </div>
          </div>

          <div>
            <SectionHeading
              align="left"
              eyebrow="Your tutor"
              title={
                <>
                  Meet <span className="text-blue">{tutor.name}</span>
                </>
              }
            />

            <div className="text-ink-soft mt-6 space-y-4 text-[0.9375rem] leading-relaxed sm:text-base">
              {tutor.bio.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>

            <ul className="mt-8 space-y-3.5">
              {tutor.points.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="bg-brand-deep text-teal mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-ink text-[0.9375rem] font-medium sm:text-base">{point}</span>
                </li>
              ))}
            </ul>

            <figure className="border-ink/10 bg-white mt-10 rounded-card border p-6 shadow-soft">
              <blockquote className="text-ink text-[0.9375rem] leading-relaxed sm:text-base">
                &ldquo;You do not need more notes. You need the three steps you keep missing, shown
                clearly, until they feel obvious.&rdquo;
              </blockquote>
              <figcaption className="text-ink-soft mt-3 text-sm">
                {tutor.name} — {tutor.role}
              </figcaption>
            </figure>
          </div>
        </div>
      </Container>
    </Section>
  );
}

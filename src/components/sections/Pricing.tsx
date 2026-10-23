import { Check, Sparkles } from 'lucide-react';

import { site } from '../../data/site';
import { Container } from '../layout/Container';
import { Section, SectionHeading } from '../layout/Section';
import { LinkButton } from '../ui/Button';

const regularIncludes = [
  '60 minutes, one-to-one, live on Google Meet',
  'Shared Excalidraw whiteboard for every step',
  'Any topic, any level — bring your own questions',
  'Written recap and practice list after the lesson',
];

const freeIncludes = [
  'A full 60-minute lesson, exactly the same format',
  'No charge and no card details required',
  'A written summary of your weak points afterwards',
  'No obligation — decide afterwards if you want to continue',
];

export function Pricing() {
  return (
    <Section id="pricing" muted>
      <Container>
        <SectionHeading
          eyebrow="Pricing"
          title={
            <>
              One honest rate, <span className="text-blue">and a free first lesson</span>
            </>
          }
          lead="You are paying for a tutor's full attention for an hour. There are no subscriptions, no bundles to buy, and nothing is charged from this site."
        />

        <div className="mt-14 grid items-stretch gap-7 lg:grid-cols-2">
          <article className="rounded-card border-blue shadow-lift relative flex flex-col border-2 bg-white p-8 sm:p-10">
            <span className="bg-blue font-display absolute -top-3.5 left-8 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Start here
            </span>
            <h3 className="text-2xl">Free test class</h3>
            <p className="text-ink-soft mt-2 text-[0.9375rem]">
              Meet, check the fit, then decide. No charge.
            </p>
            <p className="font-display text-ink mt-7 text-4xl font-semibold">Free</p>
            <p className="text-ink-soft/80 text-sm">one hour, no card needed</p>
            <ul className="mt-7 flex-1 space-y-3.5">
              {freeIncludes.map((item) => (
                <li key={item} className="text-ink-soft flex gap-3 text-[0.9375rem]">
                  <Check className="text-blue mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <LinkButton to="/book" className="mt-8 w-full" size="lg">
              Book a free test class
            </LinkButton>
          </article>

          <article className="rounded-card border-ink/10 shadow-soft flex flex-col border bg-white p-8 sm:p-10">
            <h3 className="text-2xl">Regular lesson</h3>
            <p className="text-ink-soft mt-2 text-[0.9375rem]">
              Continue with the topics you want to master.
            </p>
            <p className="font-display text-ink mt-7 text-4xl font-semibold">{site.priceLabel}</p>
            <p className="text-ink-soft/80 text-sm">per hour, one-to-one</p>
            <ul className="mt-7 flex-1 space-y-3.5">
              {regularIncludes.map((item) => (
                <li key={item} className="text-ink-soft flex gap-3 text-[0.9375rem]">
                  <Check className="text-ink-muted mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <LinkButton to="/book" variant="secondary" size="lg" className="mt-8 w-full">
              Request a regular lesson
            </LinkButton>
            <p className="text-ink-soft/70 mt-4 text-center text-sm">
              Payment is arranged directly — nothing is charged online.
            </p>
          </article>
        </div>
      </Container>
    </Section>
  );
}

import { CalendarDays, ClipboardList, MessageCircle, Send, Video } from 'lucide-react';

import { Container } from '../layout/Container';
import { Section, SectionHeading } from '../layout/Section';

const steps = [
  {
    icon: Send,
    title: 'Send your request',
    body: 'Tell me the subject, the level and exactly what you are stuck on. A photo of the question is fine.',
  },
  {
    icon: CalendarDays,
    title: 'Pick a slot',
    body: 'Choose from the weekly schedule and confirm by WhatsApp. You will get the Google Meet link before the session.',
  },
  {
    icon: Video,
    title: 'Join the session',
    body: 'We meet live on Google Meet. I share the Excalidraw whiteboard and we work through it together.',
  },
  {
    icon: ClipboardList,
    title: 'Get the recap',
    body: 'Afterwards you receive a written summary of what we covered and what to practise next.',
  },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works" muted>
      <Container>
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              From stuck to solved in <span className="text-blue">one session</span>
            </>
          }
          lead="No software to install, no materials to send. Four steps, and you are working with a tutor rather than watching a video."
        />

        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-card border-ink/10 shadow-soft relative border bg-white p-7"
            >
              <span
                className="font-display text-ink-muted absolute top-6 right-6 text-sm font-semibold"
                aria-hidden="true"
              >
                0{index + 1}
              </span>
              <span className="bg-blue/10 text-blue inline-flex h-12 w-12 items-center justify-center rounded-xl">
                <step.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg">{step.title}</h3>
              <p className="text-ink-soft mt-2.5 text-[0.9375rem] leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>

        <div className="rounded-card border-ink/10 mt-10 flex flex-col items-center gap-4 border bg-white p-7 text-center sm:flex-row sm:text-left">
          <span className="bg-surface-muted/50 text-ink-soft inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl">
            <MessageCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="text-ink-soft text-[0.9375rem]">
            Prefer to talk it through first? Message on WhatsApp and I will tell you honestly
            whether a lesson is the right next step.
          </p>
        </div>
      </Container>
    </Section>
  );
}

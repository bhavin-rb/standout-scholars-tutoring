import { Clock, MessageCircle, ShieldCheck, Video } from 'lucide-react';

import { site } from '../data/site';
import { Container } from '../components/layout/Container';
import { BookingForm } from '../components/booking/BookingForm';

const reassurance = [
  {
    icon: Clock,
    title: 'Confirmed personally',
    body: 'Every request is answered by me, not a robot. You get a confirmed time and a Google Meet link before the lesson.',
  },
  {
    icon: Video,
    title: 'Nothing to install',
    body: 'Google Meet in your browser, plus a shared Excalidraw whiteboard. A laptop, tablet or phone is enough.',
  },
  {
    icon: ShieldCheck,
    title: 'No payment details',
    body: 'This site never asks for a card. Payment is arranged directly with me once you have decided to continue.',
  },
];

export function BookPage() {
  return (
    <section className="bg-surface relative overflow-hidden py-16 sm:py-20">
      <div
        aria-hidden="true"
        className="from-surface-muted/30 pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b to-transparent"
      />
      <Container className="relative">
        <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow text-blue">Book a lesson</p>
            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-[2.75rem]">
              Tell me what you are stuck on.
            </h1>
            <p className="text-ink-soft mt-4 max-w-xl text-lg">
              It takes under two minutes. I reply personally to confirm your slot and send the
              Google Meet link.
            </p>

            <div className="rounded-card border-ink/10 shadow-soft mt-10 border bg-white p-6 sm:p-9">
              <BookingForm />
            </div>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-card border-ink/10 shadow-soft border bg-white p-7">
              <img
                src="/brand/crest-teal.png"
                alt=""
                width={448}
                height={573}
                className="h-14 w-auto"
              />
              <h2 className="mt-5 text-xl">Before you book</h2>
              <ul className="mt-5 space-y-5">
                {reassurance.map((item) => (
                  <li key={item.title} className="flex gap-3.5">
                    <span className="bg-surface-muted/40 text-ink-soft mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                      <item.icon className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-display text-ink text-[0.9375rem] font-semibold">
                        {item.title}
                      </p>
                      <p className="text-ink-soft mt-1 text-sm leading-relaxed">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="bg-brand-deep mt-7 rounded-2xl p-5 text-white">
                <p className="font-display text-teal text-sm font-semibold">
                  Free test class available
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-white/75">
                  Pick &ldquo;{site.lessonTypeFree}&rdquo; above for a full hour at no cost. No
                  card, no obligation.
                </p>
              </div>
            </div>

            <a
              href={`https://wa.me/${site.whatsappE164}?text=${encodeURIComponent(
                'Hi Bhavin, I would like to ask about a tutoring lesson.',
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-card border-ink/12 hover:border-blue mt-5 flex items-center gap-3 border-2 bg-white px-5 py-4 transition-colors"
            >
              <span className="bg-teal/25 text-ink-soft inline-flex h-10 w-10 items-center justify-center rounded-xl">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="font-display text-ink block text-[0.9375rem] font-semibold">
                  Prefer to chat first?
                </span>
                <span className="text-ink-soft block text-sm">{site.whatsappDisplay}</span>
              </span>
            </a>
          </aside>
        </div>
      </Container>
    </section>
  );
}

import { ArrowRight, CalendarDays, MessageCircle, Video } from 'lucide-react';

import { site } from '../../data/site';
import { AnchorButton, LinkButton } from '../ui/Button';
import { Container } from '../layout/Container';

const promises = [
  {
    icon: Video,
    title: 'Live on Google Meet',
    body: 'Camera on, questions out loud, no recording. Just you and the tutor.',
  },
  {
    icon: CalendarDays,
    title: 'Shared whiteboard',
    body: 'Every step written and drawn in Excalidraw, so nothing is abstract.',
  },
  {
    icon: MessageCircle,
    title: 'Written recap',
    body: 'A summary of the topic and what to practise, sent after every session.',
  },
];

export function Hero() {
  return (
    <section className="bg-brand-deep relative overflow-hidden text-white">
      {/* Decorative grid + glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.055) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(120% 90% at 20% 0%, #000 30%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(120% 90% at 20% 0%, #000 30%, transparent 78%)',
        }}
      />
      <div
        aria-hidden="true"
        className="bg-blue-bright/25 pointer-events-none absolute -top-40 -right-32 h-[34rem] w-[34rem] rounded-full blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="bg-teal/15 pointer-events-none absolute -bottom-56 left-1/4 h-[26rem] w-[26rem] rounded-full blur-[120px]"
      />

      <Container className="relative py-20 sm:py-28 lg:py-32">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div>
            <img
              src="/brand/logo-white.png"
              alt="Standout Scholars"
              width={760}
              height={350}
              fetchPriority="high"
              decoding="async"
              className="h-auto w-[260px] sm:w-[320px] lg:w-[380px]"
            />

            <h1 className="mt-8 text-[2.25rem] leading-[1.08] font-semibold text-white sm:text-5xl lg:text-[3.5rem]">
              Mathematics and Physics, <span className="text-teal">taught one-to-one</span>.
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
              Bring the problem you are stuck on — the homework, the exam, the topic that stopped
              making sense. {site.tutorName} works through it with you, live on a shared whiteboard,
              step by step, until it clicks.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <LinkButton to="/book" variant="teal" size="lg">
                Book a free test class
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
              <AnchorButton href="#how-it-works" variant="onDark" size="lg">
                See how it works
              </AnchorButton>
            </div>

            <p className="mt-6 text-sm text-white/55">
              60-minute sessions · {site.priceLabel} per hour · {site.timezoneLabel}
            </p>
          </div>

          <div className="shadow-hero rounded-3xl border border-white/15 bg-white/8 p-7 backdrop-blur-md sm:p-9">
            <div className="flex items-center gap-4">
              <img
                src="/brand/crest-white.png"
                alt=""
                width={448}
                height={573}
                className="h-12 w-auto"
              />
              <div>
                <p className="font-display text-lg font-semibold text-white">Free test class</p>
                <p className="text-sm text-white/65">
                  A full hour. No charge, no card, no obligation.
                </p>
              </div>
            </div>

            <ul className="mt-7 space-y-5 border-t border-white/12 pt-7">
              {promises.map((item) => (
                <li key={item.title} className="flex gap-4">
                  <span className="bg-teal/15 text-teal mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-[0.9375rem] font-semibold text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-white/65">{item.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="bg-brand-deep-2/50 mt-7 flex items-center justify-between gap-4 rounded-2xl px-5 py-4">
              <div>
                <p className="font-display text-sm font-semibold text-white">Regular lessons</p>
                <p className="text-sm text-white/60">One-to-one, 60 minutes</p>
              </div>
              <p className="font-display text-teal text-xl font-semibold">{site.priceLabel}</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

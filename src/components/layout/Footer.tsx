import { Link } from 'react-router-dom';
import { Mail, MessageCircle } from 'lucide-react';

import { mailtoLink, site, whatsappLink } from '../../data/site';
import { schedule } from '../../data/schedule';
import { Container } from './Container';

export function Footer() {
  return (
    <footer className="bg-brand-deep mt-auto text-white">
      <Container className="py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <img
              src="/brand/logo-white.png"
              alt="Standout Scholars"
              width={760}
              height={350}
              loading="lazy"
              decoding="async"
              className="h-auto w-[300px] max-w-full"
            />
            <p className="mt-6 max-w-sm text-[0.9375rem] leading-relaxed text-white/70">
              One-to-one Mathematics and Physics lessons online. Live on Google Meet, taught on an
              interactive whiteboard, built around the questions you actually have.
            </p>
          </div>

          <div>
            <h3 className="font-display text-teal text-sm font-semibold tracking-[0.16em] uppercase">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-[0.9375rem] text-white/75">
              <li>
                <Link to="/#subjects" className="link-underline hover:text-white inline-block py-1">
                  Subjects
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="link-underline hover:text-white inline-block py-1">
                  How it works
                </Link>
              </li>
              <li>
                <Link to="/#schedule" className="link-underline hover:text-white inline-block py-1">
                  Schedule
                </Link>
              </li>
              <li>
                <Link to="/#tutor" className="link-underline hover:text-white inline-block py-1">
                  Your tutor
                </Link>
              </li>
              <li>
                <Link to="/#pricing" className="link-underline hover:text-white inline-block py-1">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="link-underline hover:text-white inline-block py-1">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-teal text-sm font-semibold tracking-[0.16em] uppercase">
              Contact
            </h3>
            <ul className="mt-5 space-y-4 text-[0.9375rem] text-white/75">
              <li>
                <a
                  href={whatsappLink('Hi Bhavin, I would like to ask about a tutoring lesson.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-white"
                >
                  <MessageCircle className="text-teal h-4 w-4" aria-hidden="true" />
                  {site.whatsappDisplay}
                </a>
              </li>
              <li>
                <a
                  href={mailtoLink('Lesson enquiry', '')}
                  className="inline-flex items-center gap-2.5 hover:text-white"
                >
                  <Mail className="text-teal h-4 w-4" aria-hidden="true" />
                  {site.email}
                </a>
              </li>
              <li className="text-white/60">{site.timezoneLabel}</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h3 className="font-display text-teal text-sm font-semibold tracking-[0.16em] uppercase">
            Weekly availability
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {schedule.map((day) => (
              <div key={day.day}>
                <p className="font-display text-sm font-semibold text-white">{day.label}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-white/65">
                  {day.slots.map((slot) => slot.label).join(' Â· ')}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-8 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Â© {new Date().getFullYear()} {site.brand}. All rights reserved.
          </p>
          <p>Lessons are one-to-one, 60 minutes, {site.timezoneLabel}.</p>
        </div>
      </Container>
    </footer>
  );
}

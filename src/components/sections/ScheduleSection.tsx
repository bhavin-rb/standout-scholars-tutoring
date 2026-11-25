import { Clock } from 'lucide-react';

import { schedule, slotsByPeriod } from '../../data/schedule';
import { site } from '../../data/site';
import { Container } from '../layout/Container';
import { Section, SectionHeading } from '../layout/Section';

export function ScheduleSection() {
  const weekday = schedule.filter((day) => day.day >= 1 && day.day <= 5);
  const weekend = schedule.filter((day) => day.day === 0 || day.day === 6).sort((a, b) => b.day - a.day);

  return (
    <Section id="schedule">
      <Container>
        <SectionHeading
          eyebrow="Availability"
          title={
            <>
              Weekly schedule, <span className="text-blue">open for booking</span>
            </>
          }
          lead={`Every session is 60 minutes. Times are shown in ${site.timezoneLabel}. Request a slot and I will confirm the exact time on WhatsApp.`}
        />

        <div className="mt-14 grid gap-7 lg:grid-cols-2">
          <div className="rounded-card border-ink/10 shadow-soft border bg-white p-7 sm:p-9">
            <h3 className="flex items-center gap-2.5 text-lg">
              <span className="bg-blue/10 text-blue inline-flex h-9 w-9 items-center justify-center rounded-lg">
                <Clock className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
              </span>
              Monday to Friday
            </h3>
            <div className="mt-6 space-y-4">
              {weekday.map((day) => (
                <div key={day.day} className="flex items-baseline gap-4">
                  <p className="font-display text-ink w-28 shrink-0 text-sm font-semibold">
                    {day.label}
                  </p>
                  <p className="text-ink-soft text-sm">
                    {day.slots.map((slot) => slot.label).join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-card border-ink/10 shadow-soft border bg-white p-7 sm:p-9">
            <h3 className="flex items-center gap-2.5 text-lg">
              <span className="bg-teal/20 text-ink-soft inline-flex h-9 w-9 items-center justify-center rounded-lg">
                <Clock className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
              </span>
              Weekend
            </h3>
            <div className="mt-6 space-y-6">
              {weekend.map((day) => (
                <div key={day.day}>
                  <p className="font-display text-ink text-sm font-semibold">{day.label}</p>
                  <div className="mt-2.5 space-y-2">
                    {slotsByPeriod(day.slots).map((group) => (
                      <p key={group.period} className="text-ink-soft text-sm">
                        <span className="text-ink-soft/80 font-medium">{group.period}:</span>{' '}
                        {group.slots.map((slot) => slot.label).join(' · ')}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="text-ink-soft/80 mt-8 text-center text-sm">
          Bookings open 30 days ahead. Please give at least 24 hours notice so the slot can be
          offered to another student if plans change.
        </p>
      </Container>
    </Section>
  );
}

import { site, whatsappLink } from '../../data/site';
import { formatDateLong, fromISODate, parseSlotHour } from '../../lib/dates';
import { buildIcs, downloadIcs } from '../../lib/ics';
import { AnchorButton } from '../ui/Button';

export type BookingSummary = {
  lessonType: string;
  name: string;
  email: string;
  whatsapp: string;
  subject: string;
  level: string;
  help: string;
  notes: string;
  date: string;
  time: string;
};

function Row({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="border-ink/8 flex flex-wrap gap-x-3 gap-y-0.5 border-b py-2.5 last:border-0">
      <dt className="text-ink-muted w-32 shrink-0 text-sm font-medium">{label}</dt>
      <dd className="text-ink flex-1 text-[0.9375rem]">{value}</dd>
    </div>
  );
}

export function ConfirmationPanel({
  summary,
  sentToForm,
}: {
  summary: BookingSummary;
  sentToForm: boolean;
}) {
  const date = fromISODate(summary.date);
  const startHour = parseSlotHour(summary.time);

  const ics = buildIcs({
    date: date ?? new Date(),
    hour: startHour,
    title: `Standout Scholars — ${summary.subject} lesson`,
    description: [
      `${summary.lessonType} with ${site.tutorName}.`,
      `Level: ${summary.level}.`,
      `Topic: ${summary.help}`,
      summary.notes ? `Notes: ${summary.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n'),
  });

  const message = [
    `Hello ${site.tutorName}, I would like to request a ${summary.subject} lesson.`,
    '',
    `Name: ${summary.name}`,
    `Email: ${summary.email}`,
    `WhatsApp: ${summary.whatsapp}`,
    `Lesson type: ${summary.lessonType}`,
    `Subject: ${summary.subject}`,
    `Level: ${summary.level}`,
    `Date: ${date ? formatDateLong(date) : summary.date}`,
    `Time: ${summary.time}`,
    '',
    `What I need help with:\n${summary.help}`,
    summary.notes ? `\nAdditional notes:\n${summary.notes}` : '',
  ].join('\n');

  return (
    <div className="rounded-card border-blue shadow-lift border-2 bg-white p-7 sm:p-9">
      <div className="flex items-start gap-4">
        <span className="bg-blue/10 text-blue inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
            <path
              d="m5 12.5 4.5 4.5L19 7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <div>
          <h2 className="text-2xl">Request sent</h2>
          <p className="text-ink-soft mt-2 text-[0.9375rem] leading-relaxed">
            {sentToForm
              ? 'Your request is in. I confirm every booking personally on WhatsApp or email, usually within a few hours, and send your Google Meet link once the slot is locked in.'
              : 'Your request is ready to send. Tap the button below to send it to me on WhatsApp, and I will confirm the slot and send your Google Meet link.'}
          </p>
        </div>
      </div>

      <dl className="bg-surface mt-7 rounded-2xl px-5 py-2">
        <Row label="Lesson type" value={summary.lessonType} />
        <Row label="Name" value={summary.name} />
        <Row label="Email" value={summary.email} />
        <Row label="WhatsApp" value={summary.whatsapp} />
        <Row label="Subject" value={summary.subject} />
        <Row label="Level" value={summary.level} />
        <Row label="Date" value={date ? formatDateLong(date) : summary.date} />
        <Row label="Time" value={summary.time} />
        <Row label="Help needed" value={summary.help} />
        <Row label="Notes" value={summary.notes} />
      </dl>

      <p className="border-ink/10 text-ink-soft mt-5 rounded-xl border bg-white px-4 py-3 text-sm">
        <strong className="text-ink font-semibold">The slot is requested, not confirmed.</strong> I
        will reply to confirm the time and send your Google Meet link. If you would rather not wait,
        message me directly.
      </p>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <AnchorButton
          href={whatsappLink(message)}
          external
          size="lg"
          variant={sentToForm ? 'primary' : 'teal'}
        >
          Message me on WhatsApp
        </AnchorButton>
        <button
          type="button"
          onClick={() => downloadIcs(ics, 'standout-scholars-lesson.ics')}
          className="border-ink/15 font-display text-ink hover:border-blue hover:text-blue inline-flex items-center justify-center gap-2 rounded-full border-2 px-7 py-3.5 text-base font-semibold transition-colors"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-[1.125rem] w-[1.125rem]"
            aria-hidden="true"
          >
            <path
              d="M12 4v10m0 0 4-4m-4 4-4-4M5 19h14"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Add to calendar
        </button>
      </div>
    </div>
  );
}

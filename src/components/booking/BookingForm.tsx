import { useState } from 'react';
import { Loader2, Send } from 'lucide-react';

import { site } from '../../data/site';
import {
  formatDateLong,
  fromISODate,
  isBookableDate,
  isSlotAvailable,
  parseSlotHour,
} from '../../lib/dates';
import { FORM_CONFIGURED, submitBooking, type BookingValues } from '../../lib/googleForm';
import { useBookedSlots } from '../../lib/useBookedSlots';
import { Button } from '../ui/Button';
import { ConfirmationPanel, type BookingSummary } from './ConfirmationPanel';
import { DateSlotPicker } from './DateSlotPicker';
import { FieldShell, RadioCards, Select, TextArea, TextInput } from './Fields';

const EMPTY: BookingValues = {
  lessonType: '',
  name: '',
  email: '',
  whatsapp: '',
  subject: '',
  level: '',
  help: '',
  notes: '',
  date: '',
  time: '',
};

const LESSON_TYPES = [site.lessonTypeFree, site.lessonTypeRegular] as const;
const LESSON_TYPE_DESCRIPTIONS = [
  'A full hour, free of charge, to see if we are a good fit.',
  'Continue with the topics you want to master.',
] as const;

type Errors = Partial<Record<keyof BookingValues, string>>;

function validate(values: BookingValues, isBooked: (date: string, hour: number) => boolean): Errors {
  const errors: Errors = {};

  if (!values.lessonType) errors.lessonType = 'Choose a lesson type.';
  if (values.name.trim().length < 2) errors.name = 'Please enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim()))
    errors.email = 'Please enter a valid email address.';
  if (values.whatsapp.replace(/\D/g, '').length < 9)
    errors.whatsapp = 'Please enter a valid WhatsApp number.';
  if (!values.subject) errors.subject = 'Choose a subject.';
  if (!values.level) errors.level = 'Choose your education level.';
  if (values.help.trim().length < 10)
    errors.help = 'Tell me a little more — a sentence or two is plenty.';
  if (!values.date) errors.date = 'Choose a date.';
  else {
    const date = fromISODate(values.date);
    if (!date || !isBookableDate(date)) errors.date = 'That date is outside the booking window.';
  }
  if (!values.time) errors.time = 'Choose a time slot.';
  else {
    const date = fromISODate(values.date);
    const hour = parseSlotHour(values.time);
    if (!date || !isSlotAvailable(date, hour)) errors.time = 'That time is no longer available — please pick another slot.';
    else if (isBooked(values.date, hour)) errors.time = 'That slot was just requested — please pick another slot.';
  }

  return errors;
}

export function BookingForm() {
  const [values, setValues] = useState<BookingValues>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [sentToForm, setSentToForm] = useState(false);
  const booked = useBookedSlots();

  const set = (key: keyof BookingValues) => (value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(values, booked.has);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      const first = document.querySelector<HTMLElement>('[aria-invalid="true"]');
      first?.focus();
      first?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }

    setStatus('submitting');
    try {
      if (FORM_CONFIGURED) {
        await submitBooking(values);
        setSentToForm(true);
      } else {
        setSentToForm(false);
      }
      setStatus('done');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  if (status === 'done') {
    return <ConfirmationPanel summary={values as BookingSummary} sentToForm={sentToForm} />;
  }

  const selectedDate = values.date ? fromISODate(values.date) : null;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-3">
        <legend className="font-display text-ink text-[0.9375rem] font-semibold">
          Lesson type
          <span className="text-blue ml-1" aria-hidden="true">
            *
          </span>
        </legend>
        <RadioCards
          name="lessonType"
          value={values.lessonType}
          onChange={set('lessonType')}
          options={LESSON_TYPES}
          descriptions={LESSON_TYPE_DESCRIPTIONS}
          invalid={Boolean(errors.lessonType)}
        />
        {errors.lessonType ? (
          <p role="alert" className="text-danger text-sm font-medium">
            {errors.lessonType}
          </p>
        ) : null}
      </fieldset>

      <div className="grid gap-8 sm:grid-cols-2">
        <FieldShell id="name" label="Full name" required error={errors.name}>
          <TextInput
            id="name"
            value={values.name}
            onChange={set('name')}
            autoComplete="name"
            placeholder="e.g. Amina Juma"
            invalid={Boolean(errors.name)}
            maxLength={80}
          />
        </FieldShell>

        <FieldShell id="email" label="Email address" required error={errors.email}>
          <TextInput
            id="email"
            type="email"
            value={values.email}
            onChange={set('email')}
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            invalid={Boolean(errors.email)}
            maxLength={120}
          />
        </FieldShell>
      </div>

      <FieldShell
        id="whatsapp"
        label="WhatsApp number"
        required
        hint="Include the country code, e.g. +255 769 065 649."
        error={errors.whatsapp}
      >
        <TextInput
          id="whatsapp"
          type="tel"
          value={values.whatsapp}
          onChange={set('whatsapp')}
          autoComplete="tel"
          inputMode="tel"
          placeholder="+255 769 065 649"
          invalid={Boolean(errors.whatsapp)}
          maxLength={30}
        />
      </FieldShell>

      <div className="grid gap-8 sm:grid-cols-2">
        <FieldShell id="subject" label="Subject" required error={errors.subject}>
          <Select
            id="subject"
            value={values.subject}
            onChange={set('subject')}
            options={site.subjects}
            placeholder="Choose a subject"
            invalid={Boolean(errors.subject)}
          />
        </FieldShell>

        <FieldShell
          id="level"
          label="Education level"
          required
          hint="Studying at college or university? Choose “Other” and say so in the notes below."
          error={errors.level}
        >
          <Select
            id="level"
            value={values.level}
            onChange={set('level')}
            options={site.levels}
            placeholder="Choose your level"
            invalid={Boolean(errors.level)}
          />
        </FieldShell>
      </div>

      <FieldShell
        id="help"
        label="What would you like help with today?"
        required
        error={errors.help}
      >
        <TextArea
          id="help"
          value={values.help}
          onChange={set('help')}
          rows={5}
          maxLength={1200}
          placeholder="Please describe the topic, question, assignment, or concept you need help understanding."
          invalid={Boolean(errors.help)}
        />
      </FieldShell>

      <FieldShell id="notes" label="Additional notes" error={errors.notes}>
        <TextArea
          id="notes"
          value={values.notes}
          onChange={set('notes')}
          rows={3}
          maxLength={600}
          placeholder="Anything else I should know before the lesson?"
          invalid={Boolean(errors.notes)}
        />
      </FieldShell>

      <DateSlotPicker
        date={values.date}
        slot={values.time}
        onDate={set('date')}
        onSlot={set('time')}
        dateError={errors.date}
        slotError={errors.time}
        isBooked={booked.has}
      />

      {status === 'error' ? (
        <p
          role="alert"
          className="border-danger/30 bg-danger/5 text-danger rounded-xl border px-4 py-3 text-sm"
        >
          Something went wrong sending your request. Please message me on WhatsApp at{' '}
          {site.whatsappDisplay} and I will sort it out.
        </p>
      ) : null}

      <div className="border-ink/10 flex flex-col gap-4 border-t pt-8">
        <Button
          type="submit"
          size="lg"
          disabled={status === 'submitting'}
          className="sm:self-start"
        >
          {status === 'submitting' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Sending your request
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              Request this lesson
            </>
          )}
        </Button>
        <p className="text-ink-soft/80 text-sm">
          {selectedDate ? `Requesting ${formatDateLong(selectedDate)} at ${values.time}. ` : ''}
          {site.slotPolicyNote} Nothing is charged on this site.
        </p>
      </div>
    </form>
  );
}

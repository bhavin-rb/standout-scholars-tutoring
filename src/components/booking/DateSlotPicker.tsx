import { useMemo } from 'react';

import { site } from '../../data/site';
import { formatSlotRange, scheduleForDay, slotsByPeriod, type Slot } from '../../data/schedule';
import {
  formatDateCompact,
  formatDateLong,
  fromISODate,
  isSlotAvailable,
  maxBookDate,
  minBookDate,
  toISODate,
} from '../../lib/dates';

function nextBookableDays(count: number, now: Date = new Date()): Date[] {
  const days: Date[] = [];
  const cursor = new Date(minBookDate(now));
  const last = maxBookDate(now);
  while (days.length < count && cursor <= last) {
    days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export function DateSlotPicker({
  date,
  slot,
  onDate,
  onSlot,
  dateError,
  slotError,
  isBooked,
}: {
  date: string;
  slot: string;
  onDate: (value: string) => void;
  onSlot: (value: string) => void;
  dateError?: string | undefined;
  slotError?: string | undefined;
  /** True when that date + hour has already been requested by someone else. */
  isBooked: (date: string, hour: number) => boolean;
}) {
  const days = useMemo(() => nextBookableDays(14), []);
  const selected = date ? fromISODate(date) : null;
  const daySchedule = selected ? scheduleForDay(selected.getDay()) : undefined;
  const daySlots: Slot[] = (daySchedule?.slots ?? []).filter((option) =>
    selected ? isSlotAvailable(selected, option.hour) : false,
  );
  const isTaken = (option: Slot) => Boolean(selected) && isBooked(date, option.hour);
  const openCount = daySlots.filter((option) => !isTaken(option)).length;
  const takenCount = daySlots.length - openCount;
  const groups = slotsByPeriod(daySlots);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="date" className="font-display text-ink text-[0.9375rem] font-semibold">
          Preferred date
          <span className="text-blue ml-1" aria-hidden="true">
            *
          </span>
        </label>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a date">
          {days.map((day) => {
            const iso = toISODate(day);
            const active = iso === date;
            return (
              <button
                key={iso}
                type="button"
                onClick={() => {
                  onDate(iso);
                  onSlot('');
                }}
                aria-pressed={active}
                className={`rounded-xl border-2 px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'border-blue bg-blue text-white'
                    : 'border-ink/12 text-ink-soft hover:border-ink/30 bg-white'
                }`}
              >
                {formatDateCompact(day)}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-ink-muted text-sm">or pick another date</span>
          <input
            id="date"
            name="date"
            type="date"
            value={date}
            min={toISODate(minBookDate())}
            max={toISODate(maxBookDate())}
            aria-invalid={dateError ? 'true' : undefined}
            aria-describedby={dateError ? 'date-error' : undefined}
            onChange={(event) => {
              onDate(event.target.value);
              onSlot('');
            }}
            className="border-ink/12 text-ink focus:border-blue rounded-xl border-2 bg-white px-3.5 py-2 text-[0.9375rem] focus:outline-none"
          />
        </div>

        {dateError ? (
          <p id="date-error" role="alert" className="text-danger text-sm font-medium">
            {dateError}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-display text-ink text-[0.9375rem] font-semibold">
          Preferred time slot
          <span className="text-blue ml-1" aria-hidden="true">
            *
          </span>
        </span>

        {selected && daySlots.length > 0 ? (
          <>
            <p className="text-ink-soft/85 text-sm">
              {formatDateLong(selected)} · {openCount} slot{openCount === 1 ? '' : 's'} open
              {takenCount > 0 ? ` · ${takenCount} already requested` : ''}
            </p>
            <div role="radiogroup" className="flex flex-col gap-4">
              {groups.map((group) => (
                <div key={group.period}>
                  <p className="text-ink-muted mb-2 text-xs font-semibold tracking-[0.14em] uppercase">
                    {group.period}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {group.slots.map((option) => {
                      const active = slot === option.label;
                      const taken = isTaken(option);

                      if (taken) {
                        return (
                          <button
                            key={option.hour}
                            type="button"
                            role="radio"
                            aria-checked="false"
                            disabled
                            className="border-ink/8 bg-surface cursor-not-allowed rounded-xl border-2 px-3 py-2.5 text-left"
                          >
                            <span className="font-display text-ink-muted block text-sm font-semibold line-through">
                              {option.label}
                            </span>
                            <span className="text-ink-muted block text-xs">Already requested</span>
                          </button>
                        );
                      }

                      return (
                        <button
                          key={option.hour}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => onSlot(option.label)}
                          className={`rounded-xl border-2 px-3 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-blue bg-blue/5'
                              : 'border-ink/12 hover:border-ink/30 bg-white'
                          }`}
                        >
                          <span className="font-display text-ink block text-sm font-semibold">
                            {option.label}
                          </span>
                          <span className="text-ink-muted block text-xs">
                            {formatSlotRange(option.hour)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            {takenCount > 0 ? (
              <p className="text-ink-soft/85 text-sm">
                Greyed-out times have already been requested. {site.slotPolicyNote}
              </p>
            ) : (
              <p className="text-ink-soft/85 text-sm">{site.slotPolicyNote}</p>
            )}
            {openCount === 0 ? (
              <p className="text-ink-muted text-sm">
                Every slot on that day has been requested — please choose another date.
              </p>
            ) : null}
          </>
        ) : (
          <p className="text-ink-muted text-sm">
            {selected
              ? 'No slots left on that day — please choose another date.'
              : 'Choose a date to see the open time slots.'}
          </p>
        )}

        {slotError ? (
          <p role="alert" className="text-danger text-sm font-medium">
            {slotError}
          </p>
        ) : null}
      </div>
    </div>
  );
}

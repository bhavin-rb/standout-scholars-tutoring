/**
 * Weekly availability — single source of truth for the schedule section and
 * the booking form's slot picker. See PLAN.md section 7.
 *
 * Times are start times in 24-hour East Africa Time (GMT+3).
 * Every session runs for 60 minutes.
 */

export type Period = 'Morning' | 'Afternoon' | 'Evening';

export type Slot = {
  /** Start hour, 24-hour clock. */
  hour: number;
  /** "7:00 PM" */
  label: string;
  period: Period;
};

export type DaySchedule = {
  /** 0 = Sunday ... 6 = Saturday */
  day: number;
  label: string;
  shortLabel: string;
  slots: readonly Slot[];
};

export const SESSION_MINUTES = 60;

function slot(hour: number): Slot {
  const period: Period = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';
  return { hour, label: formatSlotLabel(hour), period };
}

export function formatSlotLabel(hour: number): string {
  const h24 = hour % 24;
  const suffix = h24 < 12 ? 'AM' : 'PM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:00 ${suffix}`;
}

export function formatSlotRange(hour: number): string {
  return `${formatSlotLabel(hour)} – ${formatSlotLabel(hour + 1)}`;
}

const WEEKDAY_AFTERNOON = [14, 15, 16];
const WEEKDAY_EVENING = [19, 20, 21, 22];

export const schedule: readonly DaySchedule[] = [
  {
    day: 0,
    label: 'Sunday',
    shortLabel: 'Sun',
    slots: [...[10, 11, 12].map(slot), ...[18, 19, 20, 21, 22].map(slot)],
  },
  {
    day: 1,
    label: 'Monday',
    shortLabel: 'Mon',
    slots: WEEKDAY_EVENING.map(slot),
  },
  {
    day: 2,
    label: 'Tuesday',
    shortLabel: 'Tue',
    slots: WEEKDAY_EVENING.map(slot),
  },
  {
    day: 3,
    label: 'Wednesday',
    shortLabel: 'Wed',
    slots: WEEKDAY_EVENING.map(slot),
  },
  {
    day: 4,
    label: 'Thursday',
    shortLabel: 'Thu',
    slots: WEEKDAY_EVENING.map(slot),
  },
  {
    day: 5,
    label: 'Friday',
    shortLabel: 'Fri',
    slots: WEEKDAY_EVENING.map(slot),
  },
  {
    day: 6,
    label: 'Saturday',
    shortLabel: 'Sat',
    slots: [...WEEKDAY_AFTERNOON.map(slot), ...[20, 21, 22].map(slot)],
  },
] as const;

export function scheduleForDay(day: number): DaySchedule | undefined {
  return schedule.find((d) => d.day === day);
}

/** Slots grouped by period, in Morning → Afternoon → Evening order. */
export function slotsByPeriod(slots: readonly Slot[]): { period: Period; slots: Slot[] }[] {
  const order: Period[] = ['Morning', 'Afternoon', 'Evening'];
  return order
    .map((period) => ({ period, slots: slots.filter((s) => s.period === period) }))
    .filter((group) => group.slots.length > 0);
}

import { useEffect, useMemo, useState } from 'react';

import { site } from '../data/site';
import { loadBookedSlots, NO_BOOKED_SLOTS, type BookedSlotIndex } from './bookedSlots';

export type BookedSlots = BookedSlotIndex & {
  /** False while the published list is still being fetched. */
  ready: boolean;
};

/**
 * Slots already requested by someone else, read from the published CSV in
 * `site.bookedSlotsCsvUrl`. If the list cannot be loaded the form behaves as
 * it always has — every slot is offered — because a request is still only a
 * request until the tutor confirms it.
 */
export function useBookedSlots(): BookedSlots {
  const [index, setIndex] = useState<BookedSlotIndex>(NO_BOOKED_SLOTS);
  const [ready, setReady] = useState(!site.bookedSlotsCsvUrl);

  useEffect(() => {
    if (!site.bookedSlotsCsvUrl) return;

    let active = true;

    loadBookedSlots(site.bookedSlotsCsvUrl)
      .then((loaded) => {
        if (active) setIndex(loaded);
      })
      .catch((error: unknown) => {
        console.warn('Booked slots could not be loaded; showing every slot.', error);
      })
      .finally(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  return useMemo(() => ({ has: index.has, size: index.size, ready }), [index, ready]);
}

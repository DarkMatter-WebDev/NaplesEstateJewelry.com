'use client';

import { useSyncExternalStore } from 'react';
import { showroomTodayIso, weekdayOf } from '@/lib/appointment-request';
import {
  closureWords,
  currentClosures,
  labelFor,
  pickupWords,
  shippingWords,
  specialHoursLabel,
  weekRowEntry,
  type PublicClosure,
} from '@/lib/store-closures';

/**
 * Closure notices for customers (owner, 2026-12-31, mockup 3). The server hands
 * over the entries that may be shown; the visitor's browser picks the words by
 * today's date in Naples, so a saved page is right after midnight too.
 *
 * Wording: `lib/store-closures.ts`. Text size: `larger-text.css`.
 */
export interface ClosureProps {
  closures: PublicClosure[];
  /** Naples date the server used: the first paint, so nothing jumps or mismatches. */
  renderedOn: string;
  locale: string;
}

/** A page left open overnight catches up when it is looked at again. */
function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 300_000);
  document.addEventListener('visibilitychange', onChange);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', onChange);
  };
}

export function useShowroomToday(renderedOn: string): string {
  return useSyncExternalStore(subscribe, () => showroomTodayIso(), () => renderedOn);
}

/** The gold box above the weekly hours. */
export default function ClosureNotice({ closures, renderedOn, locale, className = '' }: ClosureProps & { className?: string }) {
  const today = useShowroomToday(renderedOn);
  const isEs = locale === 'es';
  const shown = currentClosures(closures, today);
  if (shown.length === 0) return null;
  return (
    <div className={`hours-notice ${className}`} role="note">
      {shown.map((closure) => {
        const full = closureWords(closure, today, isEs);
        const short = closureWords(closure, today, isEs, true);
        return (
          <div key={`${closure.startDate}-${closure.endDate}-${closure.kind}`} className="hours-notice-entry">
            {/* Full day names; the short ones only where the box is too narrow for its text (CSS). */}
            {[full, short].map((words, index) => (
              <div key={index} className={index === 0 ? 'hours-notice-full' : 'hours-notice-short'}>
                <p className="hours-notice-main">{words.main}</p>
                {words.reopening && <p>{words.reopening}</p>}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

/**
 * One day's time in the weekly list. In the week of a closure that day reads
 * "Closed" (or its short hours), then goes back to `time` by itself.
 */
export function ClosureDayTime({ closures, renderedOn, locale, dayKey, time, usuallyClosed }: ClosureProps & {
  dayKey: string | undefined;
  time: string;
  /** A day the shop never opens keeps its own quiet "Closed". */
  usuallyClosed: boolean;
}) {
  const today = useShowroomToday(renderedOn);
  const isEs = locale === 'es';
  const entry = dayKey ? weekRowEntry(closures, today, dayKey) : null;
  if (!entry) return <>{time}</>;
  const isToday = weekdayOf(today) === dayKey;
  if (entry.kind === 'custom' && entry.opens && entry.closes) {
    const hours = specialHoursLabel(entry.opens, entry.closes, isEs);
    return <span style={{ color: 'var(--color-primary)' }}>{isToday ? `${hours}\u00a0${isEs ? 'hoy' : 'today'}` : hours}</span>;
  }
  if (usuallyClosed) return <>{time}</>;
  const words = isEs ? (isToday ? 'Cerrado hoy' : 'Cerrado') : isToday ? 'Closed today' : 'Closed';
  return <span style={{ color: 'var(--color-error)' }}>{words}</span>;
}

/**
 * "(New Year's Day)" after the day name, so it is clear which Friday is meant
 * (owner, 2026-12-31 (19)). No name for an entry without a label.
 *
 * `hours-day-today` marks today's entry: where the list points out today, that
 * line gets the gold stripe instead of the TODAY tag (owner, (20), globals.css).
 */
export function ClosureDayLabel({ closures, renderedOn, locale, dayKey, usuallyClosed }: ClosureProps & {
  dayKey: string | undefined;
  usuallyClosed: boolean;
}) {
  const today = useShowroomToday(renderedOn);
  const entry = dayKey ? weekRowEntry(closures, today, dayKey) : null;
  if (!entry || (usuallyClosed && entry.kind === 'closed')) return null;
  // Plain spaces: with very large text the name may wrap instead of widening the list.
  const label = labelFor(entry, locale === 'es').replace(/\u00a0/g, ' ');
  return (
    <>
      {weekdayOf(today) === dayKey && <span className="hours-day-today" hidden />}
      {label && <>{' '}<span className="hours-day-label">({label})</span></>}
    </>
  );
}

/** Under Local Pickup at checkout and on offers. Spans, because it sits inside a <label>. */
export function PickupClosureNote({ closures, renderedOn, locale }: ClosureProps) {
  const today = useShowroomToday(renderedOn);
  const shown = currentClosures(closures, today);
  if (shown.length === 0) return null;
  return (
    <span className="closure-note">
      {shown.map((closure) => {
        const words = pickupWords(closure, today, locale === 'es');
        return (
          <span key={`${closure.startDate}-${closure.endDate}-${closure.kind}`} className="closure-note-entry">
            <b>{words.title}</b>
            {words.detail && <span>{words.detail}</span>}
          </span>
        );
      })}
    </span>
  );
}

/** The same facts as plain sentences, for the item page's pickup lines. */
export function PickupClosureText({ closures, renderedOn, locale }: ClosureProps) {
  const today = useShowroomToday(renderedOn);
  const text = currentClosures(closures, today).map((closure) => {
    const words = pickupWords(closure, today, locale === 'es');
    return ` ${words.title}.${words.detail ? ` ${words.detail}` : ''}`;
  }).join('');
  return text ? <>{text}</> : null;
}

/** "Orders ship starting …": only while an entry has shipping paused. */
export function ShippingClosureNote({ closures, renderedOn, locale, className = '' }: ClosureProps & { className?: string }) {
  const today = useShowroomToday(renderedOn);
  const words = shippingWords(closures, today, locale === 'es');
  if (!words) return null;
  return (
    <span className={`closure-note ${className}`}>
      <span className="closure-note-entry">
        <b>{words.title}</b>
        <span>{words.detail}</span>
      </span>
    </span>
  );
}

import { Fragment } from 'react';
import ClosureNotice, { ClosureDayLabel, ClosureDayTime } from '@/components/closures/ClosureNotice';
import ShowroomTodayBadge from '@/components/ShowroomTodayBadge';
import { byAppointmentLabel, hoursRows } from '@/lib/business-location';
import { getStoreHours } from '@/lib/store-hours';
import { getPublicClosures } from '@/lib/store-closures-server';

interface Props {
  locale?: string;
  /**
   * WHICH rows is `variant`; this is HOW they are laid out.
   *
   * `inline` (default) shrinks to its content and centres as a unit — right for
   * a footer column or a centred block.
   *
   * `rows` fills its container and separates each day with a hairline, the
   * Google-Maps-style table. Only worth it in a column wide enough to give the
   * time a right edge far from the day.
   */
  layout?: 'inline' | 'rows';
  /**
   * Mark the current day. Off by default and deliberately so: it costs a
   * client component per row, and every surface but the homepage CTA renders
   * this list on pages where the emphasis is not worth that. See
   * `ShowroomTodayBadge` for why it cannot be server-rendered.
   */
  highlightToday?: boolean;
  className?: string;
}

/**
 * Opening hours as a day-then-time list.
 *
 * Replaces `hoursLine()` ("Tue–Sat 11am–3pm, or by appointment") on display
 * surfaces. That single line packs three separate facts — which days, which
 * hours, and that appointments exist — into one run of text, so a reader has to
 * parse a sentence to answer "can I go on Thursday". A two-column list answers
 * it by scanning.
 *
 * Layout notes:
 *
 * - It is a `<dl>`: these are genuinely term/definition pairs, and the markup
 *   should say so for a screen reader rather than faking a table with divs.
 * - The grid is `inline-grid` inside a centering wrapper, so the block shrinks
 *   to its content and centers as a unit while the two columns stay aligned
 *   with each other. A plain centered grid would centre each row individually
 *   and lose the column edge that makes it scannable.
 * - Closed days are dimmed rather than hidden. "Sunday — Closed" is the answer
 *   to a question someone is actually asking; an absent row is not.
 * - **"or by appointment" sits under the list, not beside a row.** It qualifies
 *   every row, so putting it in the time column next to one day would say
 *   something false about that day specifically. A third column would break the
 *   two-column alignment the list exists for.
 *
 * ℹ️ "Today" is OPT-IN via `highlightToday`, and off everywhere but the
 * homepage CTA. The reasoning that used to rule it out entirely still holds and
 * is what shapes the implementation: today is a client-side fact, these pages
 * are statically prerendered, and a server-rendered "today" would be the build
 * date. `ShowroomTodayBadge` therefore renders nothing until after mount, and
 * reads the SHOWROOM's timezone rather than the visitor's. Leaving it off keeps
 * the footer's copy of this list a pure server component on every page.
 *
 * Async since 2026-08: the schedule is admin-editable, fetched through
 * `getStoreHours()` (cached, tag-busted on save, defaults to Tue–Sat when
 * unconfigured). All four render sites are server components, so the await
 * costs nothing extra client-side.
 */
export default async function ShowroomHours({
  locale = 'en',
  layout = 'inline',
  highlightToday = false,
  className = '',
}: Props) {
  const isEs = locale === 'es';
  const rows = hoursRows(await getStoreHours(), isEs);
  const { closures, renderedOn } = await getPublicClosures();
  const asRows = layout === 'rows';
  const todayLabel = isEs ? 'Hoy' : 'Today';

  return (
    <div className={className}>
      {/* Closures & special hours (2026-12-31 (17)); nothing when there are none. */}
      {closures.length > 0 && <ClosureNotice closures={closures} renderedOn={renderedOn} locale={locale} className="mb-4" />}
      <dl
        className={asRows ? 'grid w-full text-left' : 'inline-grid text-left'}
        style={{
          gridTemplateColumns: asRows ? 'minmax(0, 1fr)' : 'auto auto',
          // Narrower in the week of an entry: room for the holiday's name.
          columnGap: closures.length > 0 ? '1rem' : '1.5rem',
          rowGap: asRows ? '0' : '0.3rem',
        }}
      >
        {rows.map((row, index) => {
          const cells = (
            <>
              {/* Weight, not colour, carries the emphasis: these render on
                  surfaces with different inherited colours. Days sit a step
                  under their times: the time is the answer. */}
              {/* 0.8, not lower: axe measured 0.55 at 2.72:1 on the footer's
                  #f3f3f3, under the 4.5:1 WCAG AA floor. */}
              <dt className={asRows ? 'py-2.5' : undefined} style={{ fontWeight: 600, opacity: row.closed ? 0.8 : 1 }}>
                <span className="whitespace-nowrap">{row.day}</span>
                {highlightToday && row.dayKey && (
                  <ShowroomTodayBadge dayKey={row.dayKey} label={todayLabel} />
                )}
                {closures.length > 0 && (
                  <ClosureDayLabel closures={closures} renderedOn={renderedOn} locale={locale} dayKey={row.dayKey} usuallyClosed={Boolean(row.closed)} />
                )}
              </dt>
              <dd
                className={asRows ? 'py-2.5 text-right' : 'text-right'}
                style={{
                  // Tabular figures so every time in the column shares a digit
                  // width and the right edge lines up.
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: row.closed ? 500 : 700,
                  opacity: row.closed ? 0.8 : 1, // same 4.5:1 floor as the dt above
                  whiteSpace: 'nowrap',
                }}
              >
                {closures.length > 0
                  ? <ClosureDayTime closures={closures} renderedOn={renderedOn} locale={locale} dayKey={row.dayKey} time={row.time} usuallyClosed={Boolean(row.closed)} />
                  : row.time}
              </dd>
            </>
          );
          const key = row.dayKey ?? row.day;
          // Each line of the table shares its own width, so "Thursday (New
          // Year's Eve)" can use the room a short "Closed" leaves. The hairline
          // is the row's (globals.css); none under the last one, where it would
          // read as the top of an empty row.
          return asRows
            ? <div key={key} className={`hours-row ${highlightToday ? 'hours-row-marks-today' : ''} ${index < rows.length - 1 ? 'hours-row-line' : ''} ${isEs ? 'hours-row-es' : ''}`}>{cells}</div>
            : <Fragment key={key}>{cells}</Fragment>;
        })}
      </dl>

      {/* Smallest thing here on purpose: it is a footnote to the whole list,
          and it must not compete with the days it qualifies. */}
      {/* Opacity 0.8 is the contrast floor here too (0.7 measured 3.85:1 on
          the footer); the smaller size alone keeps it subordinate. */}
      <p className="mt-2.5 text-[0.9em]" style={{ opacity: 0.8 }}>
        {byAppointmentLabel(isEs)}
      </p>
    </div>
  );
}

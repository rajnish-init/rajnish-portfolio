import type { CSSProperties } from 'react'
import type { Stat, TimelineSegment } from '@/lib/portfolio'

// CSS-only: each specialty fades through once and the last one stays (about 4 s in total).
// With reduced motion, or before CSS animations run, the full list shows as plain text.
export function SpecialtyTicker({ items }: { items: string[] }) {
  return (
    <div className="ticker">
      <span className="ticker-prompt" aria-hidden="true">$ focus</span>
      <ul className="ticker-items" aria-label="Specialties">
        {items.map((item, index) => (
          <li key={item} style={{ '--i': index } as CSSProperties} data-last={index === items.length - 1 || undefined}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

// Numbers count up with a registered CSS custom property, so there is no JavaScript and no
// hydration flash. Screen readers and no-animation browsers get the final value.
export function StatStrip({ stats }: { stats: Stat[] }) {
  return (
    <dl className="stats">
      {stats.map(({ count, display, label, detail }) => (
        <div className="stat" key={label}>
          <dt>{label}</dt>
          <dd className="stat-value">
            {count === undefined ? (
              display
            ) : (
              <>
                <span className="count-up" aria-hidden="true" style={{ '--to': count, '--digits': String(count).length } as CSSProperties} />
                {display.endsWith('+') && <span aria-hidden="true">+</span>}
                <span className="sr-only">{display}</span>
              </>
            )}
          </dd>
          <dd className="stat-detail">{detail}</dd>
        </div>
      ))}
    </dl>
  )
}

export function CareerTimeline({ segments, company, title }: { segments: TimelineSegment[]; company: string; title: string }) {
  return (
    <div className="journey surface">
      <h3>Journey</h3>
      <p className="journey-meta">{title} · {company}</p>
      <ol className="journey-line">
        {segments.map(({ label, focus, dates, startYear, share, current }) => (
          <li key={dates} style={{ '--share': share } as CSSProperties} data-current={current || undefined}>
            <span className="journey-year">{startYear}</span>
            <span className="journey-bar" aria-hidden="true" />
            <span className="journey-focus">{focus}</span>
            <span className="journey-dates"><span className="sr-only">{label}, </span>{dates}</span>
          </li>
        ))}
      </ol>
      <a className="work-link" href="#experience">Full experience</a>
    </div>
  )
}

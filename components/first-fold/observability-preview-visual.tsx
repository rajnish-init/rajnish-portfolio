'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

const signals = [
  { label: 'Metrics', color: '#98e9ff', y: 21, path: 'M0 57h26l24-36h43' },
  { label: 'Logs', color: '#ffd381', y: 57, path: 'M0 57h93' },
  { label: 'Traces', color: '#d5b9ff', y: 93, path: 'M0 57h26l24 36h43' },
]

function usePreviewVisibility() {
  const visualRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const visual = visualRef.current
    if (!visual || typeof IntersectionObserver === 'undefined') return

    const threshold = 0.3
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.intersectionRatio >= threshold)
    }, { threshold })
    observer.observe(visual)
    return () => observer.disconnect()
  }, [])

  return { visualRef, inView }
}

export function ObservabilityPreviewVisual() {
  const { visualRef, inView } = usePreviewVisibility()

  return (
    <div ref={visualRef} className="observability-preview-visual" data-in-view={inView} aria-hidden="true">
      <span className="observability-preview-core" />
      <svg viewBox="0 0 186 114" className="observability-preview-lines" focusable="false">
        {signals.map(({ label, color, y, path }) => (
          <g key={label} className="observability-preview-signal" fill="currentColor" style={{ color }}>
            <path d={path} fill="none" stroke="currentColor" strokeOpacity=".65" />
            <path d={path} pathLength={100} className="observability-preview-packet" />
            <circle cx="93" cy={y} r="2.5" />
            <circle cx="93" cy={y} r="3.5" className="observability-preview-arrival" />
            <text x="107" y={y + 5}>{label}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}

const alertHops = ['Alertmanager', 'prom2teams', 'Power Automate', 'Teams']
const alertHopInterval = 420

export function AlertPreview() {
  const { visualRef, inView } = usePreviewVisibility()

  return (
    <div ref={visualRef} className="observability-alert-preview" data-in-view={inView}>
      <span id="observability-alert-label" className="observability-alert-label">Simulated alert</span>
      <ol className="observability-alert-route" aria-labelledby="observability-alert-label" role="list">
        <li className="observability-alert-sources">
          <span className="observability-alert-source">Mimir</span>
          <span className="sr-only"> or </span>
          <span className="observability-alert-source">Loki</span>
        </li>
        {alertHops.map((hop, index) => (
          <li className="observability-alert-hop" key={hop}
            style={{ '--alert-arrival': (index + 1) * alertHopInterval + 'ms' } as CSSProperties}>
            <span className="observability-alert-wire" aria-hidden="true"><span /></span>
            <span className="observability-alert-node">{hop}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

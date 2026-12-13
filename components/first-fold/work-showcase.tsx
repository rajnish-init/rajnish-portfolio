'use client'

import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { TechnologyMark } from '@/components/technology-mark'
import type { WorkItem } from '@/data/work'
import { useWorkFocus } from './work-focus'

export type ShowcaseItem = WorkItem & { number: string; domains: string[] }

// Tabs with automatic activation: arrow keys, focus, click, or mouse hover select a piece of work.
export function WorkShowcase({ items }: { items: ShowcaseItem[] }) {
  const { activeWork, setActiveWork } = useWorkFocus()
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const activeIndex = Math.max(0, items.findIndex(({ slug }) => slug === activeWork))
  const item = items[activeIndex]

  function select(index: number) {
    setActiveWork(items[index].slug)
    tabs.current[index]?.focus()
  }

  function onKeyDown(event: KeyboardEvent) {
    const last = items.length - 1
    const next = { ArrowDown: activeIndex + 1, ArrowRight: activeIndex + 1, ArrowUp: activeIndex - 1, ArrowLeft: activeIndex - 1, Home: 0, End: last }[event.key]
    if (next === undefined) return
    event.preventDefault()
    select(next < 0 ? last : next > last ? 0 : next)
  }

  // Touch and pen select on tap; only a mouse previews on hover.
  function onPointerEnter(event: PointerEvent, slug: string) {
    if (event.pointerType === 'mouse') setActiveWork(slug)
  }

  return (
    <div className="showcase">
      <div className="showcase-tabs" role="tablist" aria-label="Selected work" aria-orientation="vertical" onKeyDown={onKeyDown}>
        {items.map(({ slug, number, title, kind }, index) => (
          <button
            key={slug}
            ref={(element) => { tabs.current[index] = element }}
            id={`work-tab-${slug}`}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-controls="work-panel"
            tabIndex={index === activeIndex ? 0 : -1}
            className="showcase-tab"
            onClick={() => setActiveWork(slug)}
            onPointerEnter={(event) => onPointerEnter(event, slug)}
          >
            <span className="showcase-number" aria-hidden="true">{number}</span>
            <span className="showcase-tab-text">
              <span className="showcase-tab-title">{title}</span>
              <span className="showcase-tab-kind">{kind}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="showcase-panel surface" id="work-panel" role="tabpanel" aria-labelledby={`work-tab-${item.slug}`}>
        <div className="showcase-panel-body" key={item.slug}>
          <p className="showcase-kind"><span aria-hidden="true">{item.number}</span> {item.kind}</p>
          <h3>{item.title}</h3>
          {item.metric ? (
            <div className="showcase-metric">
              <strong>{item.metric.value}</strong>
              <span>{item.metric.label}</span>
              {item.metric.share !== undefined && (
                <span className="showcase-meter" aria-hidden="true"><span style={{ inlineSize: `${item.metric.share}%` }} /></span>
              )}
            </div>
          ) : (
            <div className="showcase-metric showcase-metric-domains">
              <strong>{item.domains.length}</strong>
              <span>capability domains combined</span>
            </div>
          )}
          <p className="showcase-outcome">{item.outcome}</p>
          <ul className="tags showcase-stack" aria-label="Stack">
            {item.stack.map((tool) => <li key={tool}><TechnologyMark name={tool} /><span>{tool}</span></li>)}
          </ul>
          <a className="showcase-link" href={item.href}>
            {item.kind === 'Project' ? 'Project details' : item.href === '#automations' ? 'Read the case study' : 'See it in my experience'}
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  )
}

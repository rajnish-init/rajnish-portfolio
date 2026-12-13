'use client'

import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

export function AutomationJourney({ labels, children }: { labels: string[]; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null)
  const requested = useRef<number | null>(null)
  const [active, setActive] = useState(0)

  function move(index: number) {
    const element = track.current
    const stage = element?.children[index] as HTMLElement | undefined
    if (!element || !stage) return

    if (Math.abs(stage.offsetLeft - element.scrollLeft) <= 1) {
      requested.current = null
      setActive(index)
      return
    }

    requested.current = index
    element.scrollTo({ left: stage.offsetLeft })
  }

  function syncStage(settled = false) {
    const element = track.current
    if (!element) return

    const stages = Array.from(element.children) as HTMLElement[]
    const nearest = stages.reduce((closest, stage, index) =>
      Math.abs(stage.offsetLeft - element.scrollLeft) < Math.abs(stages[closest].offsetLeft - element.scrollLeft)
        ? index
        : closest, 0)

    const target = requested.current
    if (target !== null) {
      if (!settled && Math.abs(stages[target].offsetLeft - element.scrollLeft) > 1) return
      requested.current = null
    }
    setActive(nearest)
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return

    const current = requested.current ?? active
    const destinations: Record<string, number> = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      End: labels.length - 1,
    }
    const destination = destinations[event.key]
    if (destination === undefined) return

    event.preventDefault()
    move(destination)
  }

  const previous = () => move((requested.current ?? active) - 1)
  const next = () => move((requested.current ?? active) + 1)

  return (
    <div className="restore-journey">
      <div className="journey-navigation">
        <nav className="journey-index" aria-label="Restore journey stages">
          <ol>
            {labels.map((label, index) => (
              <li key={label}>
                <button
                  type="button"
                  aria-current={active === index ? 'step' : undefined}
                  aria-controls={`restore-stage-${index + 1}`}
                  onClick={() => move(index)}
                >
                  <span aria-hidden="true">{index + 1}</span>
                  <span className="journey-index-label">{label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="journey-controls">
          <button type="button" aria-disabled={active === 0} onClick={previous}>Previous</button>
          <p aria-live="polite">Stage {active + 1} of {labels.length}</p>
          <button type="button" aria-disabled={active === labels.length - 1} onClick={next}>Next</button>
        </div>
      </div>

      <div
        className="journey-track"
        role="region"
        aria-label="Scrollable restore journey. Use left and right arrow keys or Home and End."
        tabIndex={0}
        ref={track}
        onScroll={() => syncStage()}
        onScrollEnd={() => syncStage(true)}
        onKeyDown={navigate}
        onPointerDown={() => { requested.current = null }}
        onWheel={event => {
          if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
            requested.current = null
          }
        }}
      >
        {children}
      </div>
    </div>
  )
}

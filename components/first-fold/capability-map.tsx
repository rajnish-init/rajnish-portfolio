'use client'

import { useState } from 'react'
import { TechnologyMark } from '@/components/technology-mark'
import type { Domain } from '@/lib/portfolio'
import { useWorkFocus } from './work-focus'

type MapWork = { slug: string; number: string; title: string; href: string }
type Focus = { kind: 'work'; id: string } | { kind: 'domain'; id: string }

// A domain × work matrix. Selecting a domain highlights the work that used it, and vice versa.
// Hover previews; click or keyboard commits. The selected work is shared with the showcase.
export function CapabilityMap({ domains, work, relations }: { domains: Domain[]; work: MapWork[]; relations: Record<string, string[]> }) {
  const { activeWork, setActiveWork } = useWorkFocus()
  const [mode, setMode] = useState<'work' | 'domain'>('work')
  const [activeDomain, setActiveDomain] = useState(domains[0].name)
  const [hover, setHover] = useState<Focus | null>(null)

  const committed: Focus = mode === 'work' ? { kind: 'work', id: activeWork } : { kind: 'domain', id: activeDomain }
  const focus = hover ?? committed

  const uses = (slug: string, domain: string) => relations[slug]?.includes(domain) ?? false
  const isLit = (slug: string, domain: string) =>
    focus.kind === 'work' ? focus.id === slug : focus.id === domain && uses(slug, domain)
  const columnLit = (slug: string) => (focus.kind === 'work' ? focus.id === slug : uses(slug, focus.id))
  const rowLit = (domain: string) => (focus.kind === 'domain' ? focus.id === domain : uses(focus.id, domain))

  function chooseWork(slug: string) {
    setActiveWork(slug)
    setMode('work')
  }

  function chooseDomain(name: string) {
    setActiveDomain(name)
    setMode('domain')
  }

  const domain = domains.find(({ name }) => name === focus.id)
  const piece = work.find(({ slug }) => slug === focus.id)

  return (
    <div className="capability-map">
      <div className="cap-scroll" onPointerLeave={() => setHover(null)}>
        <table className="cap-matrix">
          <caption className="sr-only">Capability domains used in each piece of work. Select a domain or a piece of work to highlight its connections.</caption>
          <thead>
            <tr>
              <td />
              {work.map(({ slug, number, title }) => (
                <th scope="col" key={slug} data-lit={columnLit(slug)}>
                  <button
                    type="button"
                    className="cap-col"
                    aria-pressed={mode === 'work' && activeWork === slug}
                    aria-label={`${number} ${title}`}
                    title={title}
                    onClick={() => chooseWork(slug)}
                    onPointerEnter={(event) => event.pointerType === 'mouse' && setHover({ kind: 'work', id: slug })}
                  >
                    {number}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {domains.map(({ name, short, tools }) => (
              <tr key={name} data-lit={rowLit(name)}>
                <th scope="row">
                  <button
                    type="button"
                    className="cap-row"
                    aria-pressed={mode === 'domain' && activeDomain === name}
                    onClick={() => chooseDomain(name)}
                    onPointerEnter={(event) => event.pointerType === 'mouse' && setHover({ kind: 'domain', id: name })}
                  >
                    <span>{short}</span>
                    <span className="cap-count" aria-label={`${tools.length} tools`}>{tools.length}</span>
                  </button>
                </th>
                {work.map(({ slug, title }) => (
                  <td key={slug} data-on={uses(slug, name)} data-lit={isLit(slug, name)}>
                    {uses(slug, name) && <span className="cap-dot"><span className="sr-only">{title} uses {short}</span></span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="cap-detail" aria-live="polite">
        {focus.kind === 'domain' && domain ? (
          <>
            <h3>{domain.name}</h3>
            <ul className="tags">
              {domain.tools.map((tool) => <li key={tool}><TechnologyMark name={tool} /><span>{tool}</span></li>)}
              {domain.practices.map((practice) => <li key={practice} className="tag-practice"><span>{practice}</span></li>)}
            </ul>
            <p className="cap-used-label">Used in</p>
            <ul className="cap-links">
              {work.filter(({ slug }) => uses(slug, domain.name)).map(({ slug, number, title }) => (
                <li key={slug}><button type="button" onClick={() => chooseWork(slug)}><span aria-hidden="true">{number}</span> {title}</button></li>
              ))}
            </ul>
          </>
        ) : piece ? (
          <>
            <h3><span className="cap-detail-number" aria-hidden="true">{piece.number}</span> {piece.title}</h3>
            <p className="cap-used-label">Draws on</p>
            <ul className="cap-links">
              {domains.filter(({ name }) => uses(piece.slug, name)).map(({ name }) => (
                <li key={name}><button type="button" onClick={() => chooseDomain(name)}>{name}</button></li>
              ))}
            </ul>
            <a className="work-link" href={piece.href}>Go to this work</a>
          </>
        ) : null}
      </div>
    </div>
  )
}

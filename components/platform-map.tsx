'use client'

import { useState } from 'react'
import { Cloud, Layers, Pause, Play, Terminal } from 'lucide-react'
import { TechnologyMark } from './technology-mark'

const systems = [
  { title: 'Cloud', icon: Cloud, stack: ['Azure', 'AWS', 'Google Cloud'], detail: 'Infrastructure across Azure, AWS, and Google Cloud.' },
  { title: 'GitOps', mark: 'Argo CD', stack: ['Argo CD', 'Crossplane', 'Kustomize'], detail: 'Declarative delivery with Argo CD, Crossplane, and Kustomize.' },
  { title: 'Kubernetes', mark: 'Kubernetes', stack: ['Kubernetes', 'Azure', 'Helm'], detail: 'Multi-cluster AKS operations across subscriptions and environments.' },
  { title: 'Automation', icon: Terminal, stack: ['Argo Workflows', 'Bash', 'PostgreSQL'], detail: 'Self-service database operations with Argo Workflows and Bash.' },
  { title: 'Observability', mark: 'Grafana', stack: ['Grafana', 'Datadog', 'OpenTelemetry'], detail: 'Production diagnostics with Grafana, Datadog, and OpenTelemetry.' },
]

// Generate repeatable textures so the server and browser render the same starfield.
const starLayers = Array.from({ length: 3 }, (_, layer) => {
  let seed = 971 + layer * 743
  const sample = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 2 ** 32
  }

  return Array.from({ length: 68 }, (_, index) => {
    const x = (sample() * 100).toFixed(2)
    const y = (sample() * 100).toFixed(2)
    const size = (0.65 + sample() * 1.05).toFixed(2)
    const color = index % 9 === 0 ? '126 244 213' : '160 194 242'
    const opacity = (0.28 + sample() * 0.5).toFixed(2)
    return `radial-gradient(circle at ${x}% ${y}%, rgb(${color} / ${opacity}) 0 ${size}px, transparent calc(${size}px + .55px))`
  }).join(', ')
})

export function PlatformMap() {
  const [selected, setSelected] = useState(2)
  const [paused, setPaused] = useState(false)

  const system = systems[selected]

  return (
    <div className="platform-map" aria-label="Interactive platform overview" role="group">
      <div className="map-header">
        <Layers size={16} aria-hidden="true" /> Platform overview
        <button
          className="starfield-control"
          type="button"
          aria-label="Pause starfield"
          aria-pressed={paused}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        </button>
      </div>
      <div className="map-grid">
        <div className="map-starfield" data-paused={paused} aria-hidden="true">
          {starLayers.map((texture, layer) => (
            <div
              key={layer}
              className="map-stars"
              style={{ backgroundImage: texture, animationDelay: `-${layer * 6 + 3}s` }}
            />
          ))}
        </div>
        <div className="map-traces" aria-hidden="true" />
        {systems.map(({ title, icon: Icon, mark }, index) => (
          <button
            key={title}
            type="button"
            className="map-node"
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            {Icon ? <Icon size={25} aria-hidden="true" /> : <TechnologyMark name={mark} />}
            {title}
          </button>
        ))}
      </div>
      <div className="map-description" aria-live="polite">
        <p>{system.detail}</p>
        <ul className="tags map-tools">
          {system.stack.map((tool) => <li key={tool}><TechnologyMark name={tool} />{tool}</li>)}
        </ul>
      </div>
    </div>
  )
}

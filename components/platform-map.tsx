'use client'

import { useState } from 'react'
import { Cloud, Layers, Terminal } from 'lucide-react'
import { TechnologyMark } from './technology-mark'

const systems = [
  { title: 'Cloud', icon: Cloud, stack: ['Azure', 'AWS', 'Google Cloud'], detail: 'Infrastructure across Azure, AWS, and Google Cloud.' },
  { title: 'GitOps', mark: 'Argo CD', stack: ['Argo CD', 'Crossplane', 'Kustomize'], detail: 'Declarative delivery with Argo CD, Crossplane, and Kustomize.' },
  { title: 'Kubernetes', mark: 'Kubernetes', stack: ['Kubernetes', 'Azure', 'Helm'], detail: 'Multi-cluster AKS operations across subscriptions and environments.' },
  { title: 'Automation', icon: Terminal, stack: ['Argo Workflows', 'Bash', 'PostgreSQL'], detail: 'Self-service database operations with Argo Workflows and Bash.' },
  { title: 'Observability', mark: 'Grafana', stack: ['Grafana', 'Datadog', 'OpenTelemetry'], detail: 'Production diagnostics with Grafana, Datadog, and OpenTelemetry.' },
]

export function PlatformMap() {
  const [selected, setSelected] = useState(2)

  const system = systems[selected]

  return (
    <div className="platform-map" aria-label="Interactive platform overview" role="group">
      <div className="map-header"><Layers size={16} aria-hidden="true" /> Platform overview</div>
      <div className="map-grid">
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

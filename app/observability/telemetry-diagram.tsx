'use client'

import { useRef } from 'react'
import {
  Activity, ChartNoAxesCombined, Cloud, Container, List, Network, Waypoints,
} from 'lucide-react'
import { coreBevel } from './signal-flow'
import { PlaybackButton, useFlowPlayback } from './flow-playback'
import styles from './platform-map.module.css'

const lanes = [
  {
    name: 'Metrics', icon: Activity, tone: 'metrics', backend: 'Mimir', protocol: 'Prometheus remote write', query: 'PromQL',
    summary: 'Alloy scrapes workload metrics and remote-writes to Mimir. Grafana queries Mimir with PromQL.',
  },
  {
    name: 'Logs', icon: List, tone: 'logs', backend: 'Loki', protocol: 'Labelled log streams', query: 'LogQL',
    summary: 'Alloy collects pod logs and sends labelled streams to Loki. Grafana queries Loki with LogQL.',
  },
  {
    name: 'Traces', icon: Waypoints, tone: 'traces', backend: 'Tempo', protocol: 'Batched OTLP / HTTP', query: 'TraceQL',
    summary: 'Alloy batches application spans and exports them to Tempo. Grafana searches traces with TraceQL.',
  },
] as const

function CorePulse() {
  return (
    <svg className={styles.corePulse} viewBox="0 0 620 711" aria-hidden="true" focusable="false">
      <path className={styles.corePulseHalo} d={coreBevel} pathLength={100} />
      <path className={styles.corePulseTrail} d={coreBevel} pathLength={100} />
      <path className={styles.corePulseHead} d={coreBevel} pathLength={100} />
    </svg>
  )
}

function BoardEtching() {
  return (
    <svg className={styles.circuit} viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
      <g className={styles.boardEtch}>
        <path d="M0 22h123l25 19h175l41-39M18 220h177l53 46h81M9 245h177l54 46h68M21 379h201l32-28h64M425 392l43-45h39l48-49v-49M537 399l38-35h372l45-28M443 0l80 69h53l34 28h53M811 14h125l47 44M934 20l56 35" />
        <circle cx="323" cy="41" r="3" /><circle cx="240" cy="291" r="3" />
        <circle cx="575" cy="364" r="3" /><circle cx="936" cy="14" r="3" />
      </g>
    </svg>
  )
}

export default function TelemetryDiagram() {
  const boardRef = useRef<HTMLDivElement>(null)
  const { cue: { selected }, select, running, revealMotion } = useFlowPlayback(boardRef)

  const activeLane = lanes.find(lane => lane.tone === selected)

  return (
    <section className={styles.diagram} aria-labelledby="telemetry-title">
      <div className={styles.diagramHeading}>
        <h2 id="telemetry-title" className={styles.diagramTitle}><Network size={15} aria-hidden="true" /> Telemetry flow <span className={styles.illustrative}>Illustrative</span></h2>
        <PlaybackButton />
      </div>
      <div ref={boardRef} data-board className={styles.board} data-running={running} data-motion={revealMotion ? 'manual' : 'system'}>
        <BoardEtching />
        <div className={styles.source} data-node="aks">
          <Container size={22} aria-hidden="true" />
          <strong>Workload AKS</strong>
          <small>Cluster metrics, pod logs and application spans</small>
        </div>
        <div className={styles.core} data-node="alloy">
          <span className={styles.coreArt} aria-hidden="true" />
          <CorePulse />
          <div className={styles.coreCopy}>
            <strong>Alloy</strong>
            <span>Telemetry collector</span>
          </div>
        </div>
        <div className={styles.routing}>
          <Cloud size={14} aria-hidden="true" />
          <span>Private routing</span>
        </div>
        <ul className={styles.lanes} aria-label="Telemetry paths">
          {lanes.map(({ name, icon: Icon, tone, protocol, backend, query }) => (
            <li className={styles.lane} key={name} data-signal={tone} data-dim={selected !== null && selected !== tone}>
              <button type="button" className={styles.signalButton} aria-pressed={selected === tone}
                aria-label={'Follow ' + name.toLowerCase()} onClick={() => select(selected === tone ? null : tone)}>
                <span className={styles.signal}><Icon size={15} aria-hidden="true" />{name}</span>
                <strong>{backend}</strong>
                <small>{protocol}</small>
                <span className={styles.query}><span className={styles.sr}>Grafana queries {backend} using </span>{query}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className={styles.insight} data-node="grafana">
          <ChartNoAxesCombined size={22} aria-hidden="true" />
          <strong>Grafana</strong>
          <small>Queries stores and displays the results</small>
        </div>
      </div>
      <div className={styles.diagramFooter}>
        <span className={styles.writeKey}>Telemetry writes</span>
        <span className={styles.queryKey}>Grafana queries</span>
        <span className={styles.responseKey}>Query responses</span>
        <span className={styles.alertKey}>Rule alerts</span>
        <span className={styles.ingressNote}>Private DNS → Azure Private Endpoint ⇢ central ingress</span>
      </div>
      <p className={styles.flowSummary} aria-live="polite">
        {activeLane ? activeLane.summary : 'Select a store to follow a signal from AKS through a Grafana query. Mimir and Loki also evaluate alert rules.'}
      </p>
    </section>
  )
}

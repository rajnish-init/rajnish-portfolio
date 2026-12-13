import Link from 'next/link'
import { ArrowLeft, Bell, Database, GitBranch } from 'lucide-react'
import SignalFlow from './signal-flow'
import TelemetryDiagram from './telemetry-diagram'
import OperationFlow from './operation-flow'
import { FlowPlayback, PlaybackButton } from './flow-playback'
import styles from './platform-map.module.css'

export default function PlatformMap() {
  return (
    <div className={`platform-theme ${styles.page}`}>
      <header className={styles.nav}>
        <div className={styles.shell}>
          <Link href="/"><ArrowLeft size={16} aria-hidden="true" /> Rajnish Anand</Link>
        </div>
      </header>
      <FlowPlayback>
        <main className={styles.shell} data-flow-map>
          <section className={styles.hero} aria-labelledby="map-title">
            <div className={styles.intro}>
              <p className={styles.kicker}>Azure Kubernetes Service</p>
              <h1 id="map-title">Observability <span>architecture</span></h1>
              <p className={styles.lead}>From workload telemetry to the central stacks that store it, query it and turn it into alerts.</p>
              <div className={styles.environments}>
                <span>Production</span><span>Non-production</span>
              </div>
              <p className={styles.topologyNote}>Separate central AKS stacks and tenants, with Azure Blob Storage backing all three signal stores.</p>
            </div>

            <TelemetryDiagram />
          </section>

          <div className={styles.operations}>
            <section aria-labelledby="delivery-title">
              <header>
                <h2 id="delivery-title"><GitBranch size={18} aria-hidden="true" /> GitOps deployment</h2>
                <p>CI checks changes before two independent syncs.</p>
              </header>
              <div className={styles.deliveryRoutes}>
                <div className={styles.operationRow}>
                  <h3>Components</h3>
                  <OperationFlow label="Component deployment" items={[
                    { name: 'Git manifests' }, { name: 'Argo CD ApplicationSets' }, { name: 'AKS' },
                  ]} />
                </div>
                <div className={styles.operationRow}>
                  <h3>Rules &amp; dashboards</h3>
                  <OperationFlow label="Rule and dashboard sync" offset={1.8} items={[
                    { name: 'Git content' }, { name: 'git-sync' }, { name: 'Rulers / Grafana' },
                  ]} />
                </div>
              </div>
            </section>
            <section aria-labelledby="alerts-title">
              <header>
                <div className={styles.alertHeading}>
                  <h2 id="alerts-title"><Bell size={18} aria-hidden="true" /> Alert delivery</h2>
                  <PlaybackButton compact />
                </div>
                <p>Replay a simulated high CPU alert from Mimir or an error burst from Loki.</p>
              </header>
              <OperationFlow label="Alert notification path" items={[
                { name: 'Mimir / Loki rulers', role: 'Replay rule' },
                { name: 'Mimir Alertmanager', role: 'Group & route' },
                { name: 'prom2teams', role: 'Format' },
                { name: 'Power Automate', role: 'Forward' },
                { name: 'Teams', role: 'Notify' },
              ]} alert />
            </section>
          </div>

          <footer className={styles.notes}>
            <h2><Database size={16} aria-hidden="true" /> Other log paths</h2>
            <dl>
              <div><dt>Ingest</dt><dd>Blob exports → blobtail → Loki</dd></div>
              <div><dt>Archive</dt><dd>Fluent Bit → Blob Storage</dd></div>
              <div><dt>Event Hubs</dt><dd>Configuration mismatch</dd></div>
            </dl>
          </footer>
          <SignalFlow />
        </main>
      </FlowPlayback>
    </div>
  )
}

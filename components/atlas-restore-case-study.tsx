import { ArrowDown, ArrowRight, FileImage } from 'lucide-react'
import { AutomationJourney } from './automation-journey'
import { TechnologyMark } from './technology-mark'
import { automations } from '@/data/automations'
import { restoreEvidence } from '@/data/restore-evidence'

const automation = automations[0]

const stageTitles = [
  'Ticket requirements',
  'Submit the workflow',
  'Restore data and grant access',
  'Verify the result',
  'Expire temporary access',
]

const ticketInputs = [
  ['Source environment', 'env'],
  ['Database name or tenant ID', 'sourceDbName / tenantId'],
  ['Collections (optional)', 'collections'],
  ['Requester IPs (optional for a full run)', 'requesterIp'],
  ['Requested database users', 'dbUsername'],
]

const validation = [
  ['Read-only cluster verification', 'Confirmed the workflow could authenticate and see both Atlas projects.'],
  ['Live Atlas API tests', 'Confirmed IP allowlisting, user creation, and cleanup against Atlas.'],
  ['Restore dry run', 'Printed the dump and restore commands without executing them.'],
  ['End-to-end restore · unverified', 'The walkthrough lists a live cluster restore as pending.'],
]

function Stage({ number, takeaway, children }: { number: number; takeaway: string; children: React.ReactNode }) {
  return (
    <section id={`restore-stage-${number}`} className="journey-stage surface" aria-labelledby={`restore-heading-${number}`}>
      <header className="journey-stage-heading">
        <span className="journey-number" aria-hidden="true">{number}</span>
        <h4 id={`restore-heading-${number}`}>{stageTitles[number - 1]}</h4>
      </header>
      <p className="journey-takeaway">{takeaway}</p>
      {children}
    </section>
  )
}

function Evidence({ item }: { item: (typeof restoreEvidence)[keyof typeof restoreEvidence] }) {
  const src = `/evidence/atlas-flex-restore/${item.filename}`

  if (!item.available) {
    return (
      <figure className="journey-evidence">
        <FileImage size={24} aria-hidden="true" />
        <figcaption>
          <strong>{item.title}</strong>
          <span>Evidence placeholder · Awaiting supplied image</span>
        </figcaption>
      </figure>
    )
  }

  return (
    <details className="journey-evidence-expanded">
      <summary>View {item.title.toLowerCase()}</summary>
      <figure>
        <img src={src} alt={item.alt} loading="lazy" />
        <figcaption><a href={src} target="_blank" rel="noreferrer">Open full-size evidence (new tab)</a></figcaption>
      </figure>
    </details>
  )
}

function Flow({ label, nodes }: { label: string; nodes: readonly string[] }) {
  return (
    <ol className="journey-flow" aria-label={label}>
      {nodes.map((node, index) => (
        <li key={node}>
          {index > 0 && <ArrowRight className="journey-flow-arrow" size={16} aria-hidden="true" />}
          <span>{node}</span>
        </li>
      ))}
    </ol>
  )
}

function Notes({ entries }: { entries: ReadonlyArray<readonly [string, string]> }) {
  return <dl className="journey-notes">{entries.map(([label, detail]) => (
    <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>
  ))}</dl>
}

function RepositoryFiles({ entries }: { entries: ReadonlyArray<readonly [string, string]> }) {
  return (
    <>
      <h5>Repository files</h5>
      <dl className="journey-notes">
        {entries.map(([file, reason]) => (
          <div key={file}><dt><code>{file}</code></dt><dd>{reason}</dd></div>
        ))}
      </dl>
    </>
  )
}

export function AtlasRestoreCaseStudy() {
  return (
    <article className="automation surface">
      <div className="card-icon brand-icon"><TechnologyMark name="MongoDB Atlas" /></div>
      <h3>{automation.title}</h3>
      <p>One Argo submission restores data into a test database and grants access. A scheduled job expires that access.</p>

      <AutomationJourney labels={stageTitles}>
        <Stage number={1} takeaway="An anonymized request defines the restore scope and who needs access.">
          <div className="journey-ticket">
            <div className="journey-ticket-task">
              <h5>Task</h5>
              <p>Engineers need a copy of data from production or another environment to test in a separate database.</p>
            </div>
            <dl className="journey-inputs" aria-label="Ticket fields mapped to workflow parameters">
              {ticketInputs.map(([field, parameter]) => (
                <div key={parameter}>
                  <dt>{field}</dt>
                  <ArrowRight size={16} aria-hidden="true" />
                  <dd><code>{parameter}</code></dd>
                </div>
              ))}
            </dl>
          </div>
          <details>
            <summary>How the request maps to code</summary>
            <RepositoryFiles entries={[
              ['README.md', 'The ticket template collects a consistent set of inputs before a workflow is submitted.'],
              ['flex-db-restore.sh', 'Validates the fields required by the selected action. If a database name is absent, it resolves one from the tenant ID.'],
            ]} />
          </details>
        </Stage>

        <Stage number={2} takeaway="A single parameterized submission replaced a manual handoff.">
          <Flow label="Submission flow" nodes={automation.flow.slice(0, 4)} />
          <dl className="journey-comparison">
            <div><dt>Before automation</dt><dd>{automation.before.length} manual steps</dd></div>
            <div><dt>With automation</dt><dd>One workflow submission</dd></div>
          </dl>
          <details>
            <summary>Technical details</summary>
            <RepositoryFiles entries={[
              ['flex-restore-WorkflowTemplate.yaml', 'Defines the Argo inputs, checks out the scripts, and passes workflow parameters as environment variables to the restore runner. The MongoDB container already includes the dump and restore tools.'],
              ['secrets.example.yaml', 'Documents the Kubernetes Secret fields used at runtime with placeholder values. Credentials are supplied separately from ticket parameters.'],
            ]} />
            <h5>Input contract</h5>
            <Notes entries={automation.contract} />
            <pre><code>{automation.example}</code></pre>
            <h5>Runtime design</h5>
            <Notes entries={automation.decisions.slice(1, 5)} />
            <h5>Engineering fixes</h5>
            <Notes entries={automation.log.filter((_, index) => [0, 1, 6].includes(index)).map(([issue, cause, fix]) => [issue, `${cause} ${fix}`])} />
          </details>
        </Stage>

        <Stage number={3} takeaway="The dispatcher routes data to the test environment and access changes to the Atlas API.">
          <div className="journey-branch">
            <div className="journey-dispatcher">Action dispatcher</div>
            <div className="journey-branch-lanes">
              <div>
                <h5><ArrowDown size={16} aria-hidden="true" /> Data movement</h5>
                <Flow label="Data movement" nodes={['Production source (read-only)', 'mongodump / mongorestore', 'Test destination']} />
              </div>
              <div>
                <h5><ArrowDown size={16} aria-hidden="true" /> Access changes</h5>
                <Flow label="Access changes" nodes={['Atlas Admin API', 'Test destination only: database users and supplied requester IPs', 'Ticket-tagged access']} />
              </div>
            </div>
            <p className="journey-caption">A full run restores the data first, creates users next, then allowlists any supplied IPs.</p>
          </div>
          <details>
            <summary>Safety and engineering details</summary>
            <RepositoryFiles entries={[
              ['flex-db-restore.sh', 'The dispatcher selects the requested action. The restore handler dumps the whole database or only the named collections into a working directory, then restores that data to the test destination. Separate handlers create database users and update the destination IP allowlist through the Atlas API.'],
            ]} />
            <ul className="detail-list">
              {[automation.safety[0], automation.safety[1], automation.safety[3]].map(note => <li key={note}>{note}</li>)}
            </ul>
            <Notes entries={[automation.decisions[5]]} />
            <Notes entries={automation.log.filter((_, index) => [3, 5, 7].includes(index)).map(([issue, cause, fix]) => [issue, `${cause} ${fix}`])} />
          </details>
        </Stage>

        <Stage number={4} takeaway="Read-only verification, live API checks, and a restore dry run are documented.">
          <div className="journey-verification">
            <div>
              <h5>Documented checks</h5>
              <ol className="journey-validation">
                {validation.map(([label, description]) => (
                  <li key={label}><strong>{label}</strong><p>{description}</p></li>
                ))}
              </ol>
            </div>
            <div>
              <h5>Run evidence</h5>
              <Evidence item={restoreEvidence.validation} />
            </div>
          </div>
          <details>
            <summary>Validation notes</summary>
            <RepositoryFiles entries={[
              ['flex-db-restore.sh', 'The verify action checks visibility of the source and destination Atlas projects without modifying either. The dry-run path previews the dump and restore commands.'],
              ['WALKTHROUGH.md', 'Records the staged validation and separates the documented checks from the pending live restore.'],
            ]} />
            <Notes entries={automation.status.slice(1).map(({ label, detail }) => [label, detail])} />
          </details>
        </Stage>

        <Stage number={5} takeaway="A separate scheduled workflow expires tagged access once it reaches the configured age.">
          <Flow label="Scheduled cleanup flow" nodes={['Ticket-tagged access from stage 3', ...automation.cleanup]} />
          <Evidence item={restoreEvidence.cleanup} />
          <p className="journey-status"><strong>Deployment</strong> · The WorkflowTemplate and CronWorkflow were deployed on the SRE cluster.</p>
          <p className="journey-status"><strong>Planned</strong> · {automation.planned}</p>
          <details>
            <summary>Cleanup engineering details</summary>
            <RepositoryFiles entries={[
              ['flex-restore-cleanup-CronWorkflow.yaml', 'Schedules cleanup separately from restore requests and passes the retention threshold to the cleanup runner.'],
              ['flex-db-cleanup.sh', 'Scans for automation-tagged Atlas IP entries and test database users. It compares their creation timestamps against the retention threshold and skips entries with no usable timestamp.'],
            ]} />
            <Notes entries={[automation.decisions[0]]} />
            <Notes entries={automation.log.filter((_, index) => [2, 4].includes(index)).map(([issue, cause, fix]) => [issue, `${cause} ${fix}`])} />
          </details>
        </Stage>
      </AutomationJourney>
    </article>
  )
}

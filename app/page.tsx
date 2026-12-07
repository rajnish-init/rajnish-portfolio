import { Activity, Boxes, Cloud, Container, Database, Download, GitBranch, Layers, MapPin, Terminal } from 'lucide-react'
import { PlatformMap } from '@/components/platform-map'
import { TechnologyMark } from '@/components/technology-mark'
import { automations } from '@/data/automations'
import { caseStudies, expertise, experience, projects, siteConfig } from '@/data/site'

const navigation = [
  ['case-studies', 'Work'],
  ['expertise', 'Expertise'],
  ['experience', 'Experience'],
  ['contact', 'Contact'],
]

const caseMarks = ['Kubernetes', 'Argo CD', 'Grafana']
const projectMarks = ['Argo CD', 'Terraform']

const expertiseIcons: Record<string, typeof Cloud> = {
  'Cloud & Infrastructure': Cloud,
  'Kubernetes & Platform': Boxes,
  'IaC & GitOps': GitBranch,
  'Observability & Reliability': Activity,
  'Automation & Delivery': Terminal,
  Databases: Database,
  'Containers & Messaging': Container,
}

function Tags({ items }: { items: readonly string[] }) {
  return <ul className="tags">{items.map((item) => <li key={item}><TechnologyMark name={item} />{item}</li>)}</ul>
}

function AutomationCard({ automation }: { automation: (typeof automations)[number] }) {
  return (
    <article className="automation surface">
      <div className="card-icon brand-icon"><TechnologyMark name="MongoDB Atlas" /></div>
      <h3>{automation.title}</h3>
      <p>{automation.summary}</p>
      <ol className="workflow" aria-label="Restore workflow">
        {automation.flow.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <details>
        <summary>Explore the implementation</summary>
        <div className="implementation">
          <div>
            <h4>Validation</h4>
            <dl>{automation.status.map(({ label, detail }) => (
              <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>
            ))}</dl>
          </div>
          <div>
            <h4>Before automation</h4>
            <ol className="detail-list">{automation.before.map((step) => <li key={step}>{step}</li>)}</ol>
            <p>{automation.problems}</p>
            <h4>After automation</h4>
            <p>{automation.after}</p>
          </div>
          <div>
            <h4>Scheduled cleanup</h4>
            <ol className="detail-list">{automation.cleanup.map((step) => <li key={step}>{step}</li>)}</ol>
            <h4>Safety and operations</h4>
            <ul className="detail-list">{automation.safety.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
          <div>
            <h4>Input contract</h4>
            <dl>{automation.contract.map(([key, value]) => (
              <div key={key}><dt><code>{key}</code></dt><dd>{value}</dd></div>
            ))}</dl>
            <pre><code>{automation.example}</code></pre>
          </div>
          <div>
            <h4>Design decisions</h4>
            <dl>{automation.decisions.map(([decision, reason]) => (
              <div key={decision}><dt>{decision}</dt><dd>{reason}</dd></div>
            ))}</dl>
          </div>
          <div>
            <h4>Engineering log</h4>
            <dl>{automation.log.map(([symptom, cause, fix]) => (
              <div key={symptom}><dt>{symptom}</dt><dd>{cause} {fix}</dd></div>
            ))}</dl>
          </div>
          <div>
            <h4>Planned work</h4>
            <p>{automation.planned}</p>
          </div>
        </div>
      </details>
      <Tags items={automation.stack} />
    </article>
  )
}

export default function Page() {
  return (
    <div className="portfolio" id="home">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <nav className="shell site-nav" aria-label="Primary">
          <a className="wordmark" href="#home"><Terminal size={19} aria-hidden="true" /> {siteConfig.name}</a>
          <div className="nav-links">
            {navigation.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
          </div>
          <a className="nav-resume" href={siteConfig.resume}><Download size={16} aria-hidden="true" /> Résumé</a>
        </nav>
      </header>

      <main id="main-content">
        <section className="hero shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">{siteConfig.role}</p>
            <h1 id="hero-title">{siteConfig.name}</h1>
            <p className="hero-lead">I build and operate cloud platforms.</p>
            <p>{siteConfig.summary}</p>
            <div className="hero-actions">
              <a className="action primary-action" href="#case-studies">Explore my work</a>
              <a className="action secondary-action" href={siteConfig.resume} download><Download size={17} aria-hidden="true" /> Download résumé</a>
            </div>
            <p className="location"><MapPin size={16} aria-hidden="true" /> {siteConfig.location}</p>
          </div>
          <PlatformMap />
        </section>

        <section className="section shell" id="case-studies">
          <h2>Selected work</h2>
          <div className="case-grid">
            {caseStudies.map(({ title, description, tags }, index) => {
              return (
                <article className="surface case-card" key={title}>
                  <div className="card-icon brand-icon"><TechnologyMark name={caseMarks[index]} /></div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <Tags items={tags} />
                </article>
              )
            })}
          </div>
        </section>

        <section className="section shell" id="automations">
          <h2>Automation case study</h2>
          {automations.map((automation) => <AutomationCard key={automation.title} automation={automation} />)}
        </section>

        <section className="section shell" id="expertise">
          <h2>Technical expertise</h2>
          <div className="expertise-grid">
            {expertise.map(({ name, items }) => {
              const Icon = expertiseIcons[name] ?? Layers
              return (
                <article className="surface expertise-card" key={name}>
                  <div className="card-icon"><Icon aria-hidden="true" /></div>
                  <h3>{name}</h3>
                  <Tags items={items} />
                </article>
              )
            })}
          </div>
        </section>

        <section className="section shell" id="experience">
          <h2>Experience</h2>
          {experience.map((role) => (
            <article className="experience surface" key={role.company}>
              <div>
                <div className="card-icon"><Layers aria-hidden="true" /></div>
                <h3>{role.company}</h3>
                <p>{role.title}</p>
                <p className="date">{role.dates}</p>
              </div>
              <div className="timeline">
                {role.engagements.map(({ label, dates, details }, index) => (
                  <details key={dates} open={index === 0}>
                    <summary>{label} <span className="date">{dates}</span></summary>
                    <ul className="detail-list">
                      {details.map((point) => <li key={point}>{point}</li>)}
                    </ul>
                  </details>
                ))}
              </div>
            </article>
          ))}
        </section>

        <section className="section shell" id="projects">
          <h2>Projects</h2>
          <div className="project-grid">
            {projects.map(({ title, description, stack }, index) => (
              <article className="case-card surface" key={title}>
                <div className="card-icon brand-icon"><TechnologyMark name={projectMarks[index]} /></div>
                <h3>{title}</h3>
                <p>{description}</p>
                <Tags items={stack.split(' · ')} />
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="section shell" id="contact">
        <div className="contact surface">
          <div>
            <h2>Get in touch</h2>
            <a className="email-link" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          </div>
          <div className="contact-links">
            <a className="action secondary-action" href={siteConfig.linkedin}>LinkedIn</a>
            <a className="action secondary-action" href={siteConfig.github}>GitHub</a>
          </div>
        </div>
        <p className="location">{siteConfig.name} · {siteConfig.location}</p>
      </footer>
    </div>
  )
}

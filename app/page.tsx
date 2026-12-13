import { Activity, ArrowUpRight, Boxes, Cloud, Container, Database, Download, GitBranch, Layers, Mail, MapPin, Terminal } from 'lucide-react'
import Link from 'next/link'
import { PlatformMap } from '@/components/platform-map'
import { TechnologyMark } from '@/components/technology-mark'
import { AtlasRestoreCaseStudy } from '@/components/atlas-restore-case-study'
import { expertise, experience, projects, siteConfig, specialties } from '@/data/site'
import { work } from '@/data/work'
import { domains, domainsForWork, getStats, getTimeline, workDomainIndex } from '@/lib/portfolio'
import { CapabilityMap } from '@/components/first-fold/capability-map'
import { CareerTimeline, SpecialtyTicker, StatStrip } from '@/components/first-fold/hero-parts'
import { GitHubActivity } from '@/components/first-fold/github-activity'
import { WorkFocusProvider } from '@/components/first-fold/work-focus'
import { WorkShowcase } from '@/components/first-fold/work-showcase'

const navigation = [
  ['work', 'Work'],
  ['capabilities', 'Capabilities'],
  ['experience', 'Experience'],
  ['contact', 'Contact'],
]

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
  return <ul className="tags">{items.map((item) => <li key={item}><TechnologyMark name={item} /><span>{item}</span></li>)}</ul>
}

const shortName = new Map(domains.map(({ name, short }) => [name, short]))
const showcase = work.map((item, index) => ({
  ...item,
  number: String(index + 1).padStart(2, '0'),
  domains: domainsForWork(item).map((name) => shortName.get(name) ?? name),
}))
const mapWork = showcase.map(({ slug, number, title, href }) => ({ slug, number, title, href }))
const relations = workDomainIndex()

export default function Page() {
  // Computed per render; with the hourly GitHub revalidation, years stay current without a rebuild.
  const now = new Date()
  const stats = getStats(now)
  const timeline = getTimeline(now)
  const [headlineStart, headlineEmphasis, headlineEnd] = siteConfig.headline.split(/(multi-cluster Kubernetes)/)

  return (
    <div className="portfolio platform-theme" id="home">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <nav className="shell site-nav" aria-label="Primary">
          <a className="wordmark" href="#home"><Terminal size={19} aria-hidden="true" /> {siteConfig.name}</a>
          <div className="nav-links">
            {navigation.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
            <Link href="/observability">Observability</Link>
          </div>
          <a className="nav-resume" href={siteConfig.resume}><Download size={16} aria-hidden="true" /> Résumé</a>
        </nav>
      </header>

      <main id="main-content">
        <WorkFocusProvider initial={showcase[0].slug}>
          <section className="hero shell" aria-labelledby="hero-title">
            <div className="hero-copy">
              <p className="eyebrow">{siteConfig.name} · {siteConfig.role}</p>
              <h1 id="hero-title">{headlineStart}<span className="hero-emphasis">{headlineEmphasis}</span>{headlineEnd}</h1>
              <SpecialtyTicker items={specialties} />
              <div className="hero-actions">
                <a className="action primary-action" href={`mailto:${siteConfig.email}`}><Mail size={17} aria-hidden="true" /> Email me</a>
                <a className="action secondary-action" href={siteConfig.resume} download><Download size={17} aria-hidden="true" /> Résumé</a>
                <a className="action secondary-action" href={siteConfig.github}>GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>
                <a className="action secondary-action" href={siteConfig.linkedin}>LinkedIn <ArrowUpRight size={15} aria-hidden="true" /></a>
              </div>
              <StatStrip stats={stats} />
              <p className="location"><MapPin size={16} aria-hidden="true" /> {siteConfig.location}</p>
            </div>
            <section className="selected-work" id="work" aria-labelledby="selected-work-title">
              <h2 id="selected-work-title">Selected work <span>{work.length} case studies and projects</span></h2>
              <WorkShowcase items={showcase} />
            </section>
          </section>

          <section className="section shell first-scroll" id="capabilities" aria-labelledby="capabilities-title">
            <div className="capabilities">
              <h2 id="capabilities-title">Capability map</h2>
              <p className="section-lead">Seven domains, and the work that used each one. Select a row or a numbered column.</p>
              <CapabilityMap domains={domains} work={mapWork} relations={relations} />
            </div>
            <div className="first-scroll-side">
              <CareerTimeline segments={timeline} company={experience[0].company} title={experience[0].title} />
              {/* Resolved at build and hourly revalidation, never per request, so no Suspense boundary or layout shift. */}
              <GitHubActivity profileUrl={siteConfig.github} />
            </div>
          </section>
        </WorkFocusProvider>

        <section className="shell" id="observability" aria-labelledby="observability-preview">
          <Link href="/observability" className="observability-preview">
            <div className="observability-preview-copy">
              <h2 id="observability-preview">Kubernetes <span>observability</span></h2>
              <p>Follow metrics, logs and traces through the multi-cluster AKS observability stack, then replay an alert from a fired rule to Teams.</p>
              <span className="observability-preview-cta">Explore observability <ArrowUpRight size={17} aria-hidden="true" /></span>
            </div>
            <div className="observability-preview-visual" aria-hidden="true">
              <span className="observability-preview-core" />
              <svg viewBox="0 0 186 114" className="observability-preview-lines" focusable="false">
                {[
                  { label: 'Metrics', color: '#98e9ff', y: 21, path: 'M0 57h26l24-36h43' },
                  { label: 'Logs', color: '#ffd381', y: 57, path: 'M0 57h93' },
                  { label: 'Traces', color: '#d5b9ff', y: 93, path: 'M0 57h26l24 36h43' },
                ].map(({ label, color, y, path }) => (
                  <g key={label} fill={color}>
                    <path d={path} fill="none" stroke={color} strokeOpacity=".65" />
                    <circle cx="93" cy={y} r="2.5" />
                    <text x="107" y={y + 5}>{label}</text>
                  </g>
                ))}
              </svg>
            </div>
          </Link>
        </section>

        <section className="section shell" id="automations">
          <h2>Automation case study</h2>
          <AtlasRestoreCaseStudy />
        </section>

        <section className="section shell" id="expertise">
          <h2>Technical expertise</h2>
          <PlatformMap />
          <details className="tool-inventory surface">
            <summary>Browse tools by specialty</summary>
            <div className="expertise-grid">
              {expertise.map(({ name, tools, practices }) => {
                const Icon = expertiseIcons[name] ?? Layers
                return (
                  <article className="surface expertise-card" key={name}>
                    <div className="card-icon"><Icon aria-hidden="true" /></div>
                    <h3>{name}</h3>
                    <Tags items={[...tools, ...practices]} />
                  </article>
                )
              })}
            </div>
          </details>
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
                {role.engagements.map(({ label, dates, details }) => (
                  <details key={dates}>
                    <summary>
                      <span className="timeline-label"><span>{label}</span><span className="date">{dates}</span></span>
                    </summary>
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
            {projects.map(({ title, description, stack }) => (
              <article className="case-card surface" key={title}>
                <div className="card-icon brand-icon"><TechnologyMark name={stack.split(' · ')[0]} /></div>
                <h3>{title}</h3>
                <Tags items={stack.split(' · ')} />
                <details className="project-details">
                  <summary>Project details</summary>
                  <p>{description}</p>
                </details>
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

import { Activity, Boxes, Cloud, Container, Database, Download, GitBranch, Layers, MapPin, Terminal } from 'lucide-react'
import { PlatformMap } from '@/components/platform-map'
import { TechnologyMark } from '@/components/technology-mark'
import { AtlasRestoreCaseStudy } from '@/components/atlas-restore-case-study'
import { expertise, experience, projects, siteConfig } from '@/data/site'
import { work } from '@/data/work'

const navigation = [
  ['case-studies', 'Work'],
  ['expertise', 'Expertise'],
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
            <p className="hero-lead">I run Kubernetes platforms and turn manual operations into self-service workflows.</p>
            <div className="hero-actions">
              <a className="action primary-action" href={siteConfig.resume} download><Download size={17} aria-hidden="true" /> Download résumé</a>
              <a className="action secondary-action" href="#contact">Get in touch</a>
            </div>
            <p className="location"><MapPin size={16} aria-hidden="true" /> {siteConfig.location}</p>
          </div>
          <section className="selected-work" id="case-studies" aria-labelledby="selected-work-title">
            <h2 id="selected-work-title">Selected work</h2>
            <div className="work-list">
              {work.slice(0, 3).map(({ stack, title, outcome: evidence }) => (
                <article className="surface work-item" key={title}>
                  <div className="card-icon brand-icon"><TechnologyMark name={stack[0]} /></div>
                  <div>
                    <h3>{title}</h3>
                    <p>{evidence}</p>
                  </div>
                </article>
              ))}
            </div>
            <a className="work-link" href="#automations">See the database automation case study</a>
          </section>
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

'use client'

import { useEffect, useState } from 'react'
import { ArrowUpRight, Check, Cloud, Mail, Menu, X } from 'lucide-react'

const expertise = [
  ['Cloud & Infrastructure', 'GCP', 'Azure', 'AWS', 'Linux (Ubuntu)', 'Azure Resource Graph', 'Azure Cost Management'],
  ['Kubernetes & Platform', 'AKS (multi-cluster, multi-subscription)', 'kubectl', 'Helm', 'Envoy Gateway / Gateway API'],
  ['IaC & GitOps', 'Terraform', 'Terraform Cloud', 'Crossplane (Compositions/Claims)', 'ArgoCD', 'Kustomize', 'Argo Workflows', 'Sealed Secrets'],
  ['Observability & Reliability', 'Grafana', 'Loki', 'Mimir', 'Grafana Alloy', 'Datadog', 'OpenTelemetry', 'TraceQL', 'Fluent Bit', 'distributed tracing'],
  ['Automation & Delivery', 'Bash', 'Python', 'Git', 'GitHub', 'GitHub Actions', 'CI/CD pipelines', 'runbook authoring'],
  ['Databases', 'PostgreSQL', 'MongoDB Atlas', 'access/user provisioning', 'IP whitelisting'],
  ['Containers & Messaging', 'Docker (distroless builds)', 'Kafka'],
]

const projects = [
  { number: '01', title: 'GitOps-Driven Kubernetes Orchestration', tools: 'Argo CD · Helm · Kubernetes · Docker · Kafka', copy: 'Architected automated, drift-free GitOps deployment lifecycles for Kubernetes clusters using Argo CD and Helm. Orchestrated multi-container applications with scalable manifests, Kafka, and distroless Docker builds.' },
  { number: '02', title: 'Multi-Cloud Infrastructure & CI/CD', tools: 'Terraform · AWS · Azure · GitHub Actions · Python', copy: 'Provisioned AWS and Azure environments via Terraform Cloud and automated AWS S3 creation with Python/Boto3. Engineered CI/CD pipelines using GitHub Actions to continuously build, test, and deploy web applications.' },
]

const experience = [
  { company: 'Dentsu', period: 'Apr 2025 — Present', role: 'DevOps Engineer', points: ['Manage a multi-cluster AKS platform across multiple Azure subscriptions and environments, owning reliability, automation, observability, and cost governance.', 'Built Bash automation for cross-subscription resource scanning, Kubernetes resources, Helm releases, and cluster health checks with Teams webhook alerting.', 'Adopted GitOps using Crossplane and Kustomize through ArgoCD, and built Argo Workflows automation for PostgreSQL backup/restore and user provisioning.'] },
  { company: 'WPP', period: 'Apr 2024 — Mar 2025', role: 'DevOps Engineer', points: ['Monitored production service health and responded to incidents using Datadog dashboards, monitors, and alerting.', 'Used GitHub and GitHub Actions to build and maintain CI pipelines supporting reliable, repeatable deployments.', 'Investigated performance issues through Datadog-based troubleshooting and root-cause analysis.'] },
  { company: 'Vizualytic Data Solutions', period: 'Apr 2021 — Mar 2024', role: 'DevOps Engineer', points: ['Assisted in day-to-day operations of cloud infrastructure across GCP, Azure, and AWS.', 'Supported CI/CD pipeline setup and maintenance using Git, GitHub, and ArgoCD.', 'Wrote automation and DevOps scripts to reduce manual, repetitive operational work.'] },
]

export default function Page() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('home')

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)), { rootMargin: '-25% 0px -65% 0px' })
    document.querySelectorAll('section[id], main[id]').forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  const nav = ['home', 'expertise', 'case-studies', 'experience', 'projects', 'contact']
  return (
    <main id="home" className="min-h-screen overflow-hidden bg-[#0b0d0c] text-[#f3f4ed] selection:bg-[#64e6a1] selection:text-[#0b0d0c]">
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.08] bg-[#0b0d0c]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <a href="#home" className="font-mono text-sm tracking-[0.2em] text-[#64e6a1]">RA / 01</a>
          <button className="rounded-md p-2 md:hidden" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
          <div className={`${menuOpen ? 'flex' : 'hidden'} absolute left-0 top-full w-full flex-col gap-5 border-b border-white/[0.08] bg-[#0b0d0c] px-6 py-6 md:static md:flex md:w-auto md:flex-row md:border-0 md:bg-transparent md:p-0`}>
            {nav.map((item) => <a key={item} href={`#${item}`} onClick={() => setMenuOpen(false)} className={`font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${active === item ? 'text-[#64e6a1]' : 'text-white/50 hover:text-white'}`}>{item.replace('-', ' ')}</a>)}
          </div>
        </div>
      </nav>

      <section className="relative mx-auto grid min-h-screen max-w-7xl items-center gap-16 px-6 pb-24 pt-36 lg:grid-cols-[1.05fr_.95fr] lg:px-10">
        <div className="relative z-10"><p className="mb-7 font-mono text-xs uppercase tracking-[0.25em] text-[#64e6a1]">DevOps Engineer · Cloud Infrastructure · GitOps · Observability</p><h1 className="max-w-3xl text-5xl font-medium leading-[0.98] tracking-[-0.05em] sm:text-7xl lg:text-[6.5rem]">Building reliable infrastructure.<br /><span className="text-white/35">Automating everything repeatable.</span></h1><p className="mt-9 max-w-xl text-base leading-7 text-white/55">I work across cloud infrastructure, Kubernetes platforms, GitOps delivery, automation, and observability to make systems more reliable, maintainable, and easier to operate.</p><div className="mt-10 flex flex-wrap items-center gap-5"><a href="#case-studies" className="rounded-full bg-[#64e6a1] px-6 py-3 text-sm font-medium text-[#0b0d0c] transition-transform hover:scale-[1.02]">Explore My Work <ArrowUpRight className="ml-2 inline size-4" /></a><a href="/Rajnish_Anand_Resume.pdf" className="font-mono text-xs uppercase tracking-widest text-white/60 underline decoration-white/20 underline-offset-8 hover:text-white">Download Resume</a></div><div className="mt-16 flex items-center gap-6 font-mono text-[11px] uppercase tracking-widest text-white/45"><a href="#contact" className="hover:text-[#64e6a1]">GitHub</a><a href="#contact" className="hover:text-[#64e6a1]">LinkedIn</a><a aria-label="Email" href="mailto:rajnishanand333@gmail.com" className="hover:text-[#64e6a1]"><Mail /></a></div></div>
        <div className="relative flex min-h-[420px] items-center justify-center border border-white/[0.08] bg-[linear-gradient(rgba(255,255,255,.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.045)_1px,transparent_1px)] bg-[size:48px_48px] lg:min-h-[560px]"><div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(100,230,161,.12),transparent_55%)]" /><svg viewBox="0 0 520 440" className="relative w-full max-w-xl" aria-label="Abstract connected infrastructure system"><g fill="none" stroke="#64e6a1" strokeOpacity=".45"><path d="M90 220h130l80-130 120 40v180l-120 40-80-130H90" /><path d="M220 220h80M300 90v130M300 350V220M420 130l-120 90 120 90" strokeDasharray="4 8" /></g><g fill="#0b0d0c" stroke="#64e6a1"><circle cx="90" cy="220" r="13" /><circle cx="220" cy="220" r="13" /><circle cx="300" cy="90" r="13" /><circle cx="300" cy="350" r="13" /><circle cx="420" cy="130" r="13" /><circle cx="420" cy="310" r="13" /></g><g fill="#f3f4ed" fontFamily="monospace" fontSize="11"><text x="47" y="255">source</text><text x="188" y="255">gitops</text><text x="320" y="78">cloud</text><text x="320" y="375">observe</text><text x="432" y="122">deploy</text><text x="432" y="335">signal</text></g><Cloud x="282" y="72" size="36" strokeWidth="1" color="#64e6a1" /></svg></div>
      </section>

      <section id="expertise" className="border-t border-white/[0.08] px-6 py-28 lg:px-10"><div className="mx-auto max-w-7xl"><p className="font-mono text-xs uppercase tracking-[0.2em] text-[#64e6a1]">01 / capability map</p><h2 className="mt-5 max-w-xl text-4xl tracking-[-0.04em] sm:text-6xl">The systems behind the work.</h2><div className="mt-16 grid gap-px overflow-hidden border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-3">{expertise.map(([title, ...items]) => <div key={title} className="bg-[#0b0d0c] p-7"><h3 className="text-lg text-white/90">{title}</h3><div className="mt-6 flex flex-wrap gap-2">{items.map((item) => <span key={item} className="border border-white/10 px-2.5 py-1.5 font-mono text-[10px] text-white/50">{item}</span>)}</div></div>)}</div></div></section>

      <section id="case-studies" className="border-t border-white/[0.08] px-6 py-28 lg:px-10"><div className="mx-auto max-w-7xl"><p className="font-mono text-xs uppercase tracking-[0.2em] text-[#64e6a1]">02 / selected work</p><div className="mt-14 grid gap-5 lg:grid-cols-2">{projects.map((project) => <article key={project.number} className="group border border-white/[0.1] p-8 transition-colors hover:border-[#64e6a1]/50 sm:p-10"><div className="flex justify-between font-mono text-xs text-white/35"><span>{project.number}</span><ArrowUpRight className="size-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></div><h3 className="mt-20 max-w-md text-3xl tracking-[-0.03em]">{project.title}</h3><p className="mt-4 font-mono text-xs text-[#64e6a1]">{project.tools}</p><p className="mt-8 max-w-lg leading-7 text-white/50">{project.copy}</p></article>)}</div></div></section>

      <section id="experience" className="border-t border-white/[0.08] px-6 py-28 lg:px-10"><div className="mx-auto max-w-7xl"><p className="font-mono text-xs uppercase tracking-[0.2em] text-[#64e6a1]">03 / experience</p><div className="mt-14 divide-y divide-white/[0.1]">{experience.map((item) => <article key={item.company} className="grid gap-6 py-10 lg:grid-cols-[.3fr_1fr]"><div><h3 className="text-2xl">{item.company}</h3><p className="mt-2 font-mono text-xs text-white/40">{item.period}</p></div><div><p className="font-mono text-xs uppercase tracking-widest text-[#64e6a1]">{item.role}</p><ul className="mt-5 grid gap-3 text-white/55">{item.points.map((point) => <li key={point} className="flex gap-3 leading-7"><Check className="mt-1 size-4 shrink-0 text-[#64e6a1]" />{point}</li>)}</ul></div></article>)}</div></div></section>

      <section id="projects" className="border-t border-white/[0.08] px-6 py-20 lg:px-10"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-end"><div><p className="font-mono text-xs uppercase tracking-[0.2em] text-[#64e6a1]">04 / education</p><h2 className="mt-5 text-3xl tracking-[-0.03em]">Magadh University, Gaya, Bihar</h2><p className="mt-3 text-white/45">BA Honors in History · Dec 2020 · Score: 60.6%</p></div><p className="max-w-sm font-mono text-xs leading-6 text-white/35">Cloud infrastructure · Kubernetes platforms · GitOps delivery · observability</p></div></section>

      <footer id="contact" className="border-t border-white/[0.08] px-6 py-24 lg:px-10"><div className="mx-auto max-w-7xl"><p className="font-mono text-xs uppercase tracking-[0.2em] text-[#64e6a1]">05 / contact</p><h2 className="mt-5 max-w-2xl text-5xl tracking-[-0.05em] sm:text-7xl">Let&apos;s build systems that stay understandable.</h2><a href="mailto:rajnishanand333@gmail.com" className="mt-10 inline-flex items-center gap-3 text-lg text-white/65 underline decoration-[#64e6a1] underline-offset-8 hover:text-[#64e6a1]">rajnishanand333@gmail.com <ArrowUpRight className="size-5" /></a><div className="mt-24 flex flex-col justify-between gap-5 border-t border-white/[0.1] pt-6 font-mono text-[10px] uppercase tracking-widest text-white/35 sm:flex-row"><span>Rajnish Anand · Dhanbad, India</span><span>Cloud infrastructure · Since 2021</span></div></div></footer>
    </main>
  )
}

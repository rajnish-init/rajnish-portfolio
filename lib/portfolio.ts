// Pure derivations over the content in data/. Safe for server and client components.
import { automations } from '@/data/automations'
import { cloudProviders, experience, expertise } from '@/data/site'
import { work, type WorkItem } from '@/data/work'

export type Domain = {
  name: string
  short: string
  tools: string[]
  practices: string[]
}

export type Stat = {
  /** Number animated by the count-up; omit for text-only values. */
  count?: number
  display: string
  label: string
  detail: string
}

export type TimelineSegment = {
  label: string
  focus: string
  dates: string
  startYear: number
  /** Share of the whole career, 0–100. */
  share: number
  current: boolean
}

// "AKS (multi-cluster, …)" and "AKS" or "Argo CD" and "ArgoCD" should match.
export function toolKey(name: string) {
  return name.replace(/\s*\(.*\)$/, '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

// Parses "Apr 2021"; "Present" resolves to `now`.
function parseMonth(value: string, now: Date) {
  const [month, year] = value.trim().split(/\s+/)
  const index = months.indexOf(month?.slice(0, 3).toLowerCase() ?? '')
  if (index === -1 || !year) return new Date(now.getFullYear(), now.getMonth(), 1)
  return new Date(Number(year), index, 1)
}

function parseRange(dates: string, now: Date) {
  const [start, end = 'Present'] = dates.split(/\s*[–-]\s*/)
  return { start: parseMonth(start, now), end: parseMonth(end, now), current: /present/i.test(end) }
}

function monthsBetween(start: Date, end: Date) {
  return (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth() + 1
}

export const domains: Domain[] = expertise.map(({ name, short, tools, practices }) => ({
  name,
  short,
  tools: [...tools],
  practices: [...practices],
}))

const domainByTool = new Map<string, string>()
for (const domain of expertise) {
  const aliases: readonly string[] = 'aliases' in domain ? domain.aliases : []
  for (const tool of [...domain.tools, ...aliases]) domainByTool.set(toolKey(tool), domain.name)
}

export function domainsForWork(item: WorkItem) {
  const names = new Set(item.stack.map((tool) => domainByTool.get(toolKey(tool))).filter(Boolean))
  return domains.filter(({ name }) => names.has(name)).map(({ name }) => name)
}

/** Work slug → domain names, for the capability map. */
export function workDomainIndex() {
  return Object.fromEntries(work.map((item) => [item.slug, domainsForWork(item)]))
}

export function careerStart(now = new Date()) {
  const starts = experience.map(({ dates }) => parseRange(dates, now).start.getTime())
  return new Date(Math.min(...starts))
}

export function getStats(now = new Date()): Stat[] {
  const start = careerStart(now)
  const years = Math.floor((monthsBetween(start, now) - 1) / 12)
  const toolCount = new Set(domains.flatMap(({ tools }) => tools.map(toolKey))).size
  const manualSteps = automations[0].before.length

  return [
    {
      count: years,
      display: `${years}+`,
      label: 'years in DevOps',
      detail: `Since ${start.toLocaleString('en', { month: 'short', year: 'numeric' })}`,
    },
    {
      count: cloudProviders.length,
      display: String(cloudProviders.length),
      label: 'cloud providers',
      detail: cloudProviders.join(' · '),
    },
    {
      count: toolCount,
      display: String(toolCount),
      label: 'tools in my stack',
      detail: `Across ${domains.length} domains`,
    },
    {
      display: `${manualSteps} → 1`,
      label: 'manual steps automated',
      detail: 'One self-service restore submit',
    },
  ]
}

export function getTimeline(now = new Date()): TimelineSegment[] {
  const segments = experience.flatMap(({ engagements }) =>
    engagements.map(({ label, focus, dates }) => {
      const range = parseRange(dates, now)
      return { label, focus, dates, range, months: monthsBetween(range.start, range.end) }
    }),
  )
  const total = segments.reduce((sum, { months }) => sum + months, 0)

  return segments
    .sort((a, b) => a.range.start.getTime() - b.range.start.getTime())
    .map(({ label, focus, dates, range, months }) => ({
      label,
      focus,
      dates,
      startYear: range.start.getFullYear(),
      share: (months / total) * 100,
      current: range.current,
    }))
}

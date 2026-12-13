import { automations } from '@/data/automations'
import { projects } from '@/data/site'

export type WorkMetric = {
  value: string
  label: string
  /** Optional 0–100 share, drawn as a meter. */
  share?: number
}

export type WorkItem = {
  slug: string
  title: string
  kind: 'Client engagement' | 'Project'
  outcome: string
  metric?: WorkMetric
  /** Tool names; matched against `expertise` to place the work on the capability map. */
  stack: string[]
  href: string
}

const restore = automations[0]

// Every claim here is restated from data/site.ts, data/automations.ts, or the résumé.
// Order is display order: strongest evidence first.
const clientWork: WorkItem[] = [
  {
    slug: 'atlas-self-service-restore',
    title: 'Self-service MongoDB Atlas restore',
    kind: 'Client engagement',
    outcome:
      'Replaced a manual, shift-dependent copy of production data into a test cluster with one parameterized Argo workflow that also creates users, allowlists IPs, and expires access on a schedule.',
    metric: { value: `${restore.before.length} → 1`, label: 'manual steps replaced by one workflow submit' },
    stack: ['Argo Workflows', 'MongoDB Atlas', 'Atlas Admin API', 'Bash', 'AKS'],
    href: '#automations',
  },
  {
    slug: 'multi-cluster-aks',
    title: 'Multi-cluster AKS platform',
    kind: 'Client engagement',
    outcome:
      'Own reliability, automation, observability, and cost governance for a multi-cluster AKS platform spanning multiple Azure subscriptions, with cross-subscription scanning and health checks in Bash.',
    metric: { value: '6+', label: 'environments with provisioned, secured database access' },
    stack: ['AKS', 'Azure', 'Helm', 'Azure Resource Graph', 'Bash', 'Envoy Gateway / Gateway API', 'PostgreSQL', 'MongoDB Atlas'],
    href: '#experience',
  },
  {
    slug: 'storage-cost-analysis',
    title: 'Storage-cost root-cause analysis',
    kind: 'Client engagement',
    outcome:
      'Led a root-cause analysis, including Fluent Bit tuning, that traced nearly all of a resource group’s spend to storage and drove cost-optimization recommendations.',
    metric: { value: '~99.7%', label: 'of a resource group’s spend traced to storage', share: 99.7 },
    stack: ['Azure', 'Fluent Bit'],
    href: '#experience',
  },
  {
    slug: 'gitops-adoption',
    title: 'GitOps adoption',
    kind: 'Client engagement',
    outcome:
      'Adopted GitOps with Crossplane and Kustomize managed through ArgoCD, and replaced manual PostgreSQL backup/restore and user provisioning with Argo Workflows.',
    stack: ['ArgoCD', 'Crossplane', 'Kustomize', 'Argo Workflows', 'PostgreSQL'],
    href: '#experience',
  },
]

function slugify(title: string) {
  return title.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

// Projects come straight from data/site.ts, so adding one there adds it everywhere.
const projectWork: WorkItem[] = projects.map(({ title, description, stack }) => ({
  slug: slugify(title),
  title,
  kind: 'Project',
  outcome: description.split(/(?<=\.)\s/)[0],
  stack: stack.split(' · '),
  href: '#projects',
}))

export const work: WorkItem[] = [...clientWork, ...projectWork]

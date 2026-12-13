export const siteConfig = {
  name: 'Rajnish Anand',
  role: 'DevOps Engineer',
  email: 'rajnishanand333@gmail.com',
  linkedin: 'https://www.linkedin.com/in/rajnish-anand-60899735a/',
  github: 'https://github.com/rajnish-init',
  location: 'Dhanbad, India',
  resume: '/Rajnish_Anand_Resume.pdf',
  headline: 'I run multi-cluster Kubernetes and turn manual operations into self-service workflows.',
  summary:
    'I work across cloud infrastructure, Kubernetes platforms, GitOps delivery, automation, and observability to make systems more reliable, maintainable, and easier to operate.',
}

// `tools` are named technologies (counted in stats); `practices` are skills that are not products.
// `short` labels the capability map; `aliases` map common names in project stacks to this domain.
export const expertise = [
  { name: 'Cloud & Infrastructure', short: 'Cloud', tools: ['GCP', 'Azure', 'AWS', 'Linux (Ubuntu)', 'Azure Resource Graph', 'Azure Cost Management'], practices: [] },
  { name: 'Kubernetes & Platform', short: 'Kubernetes', aliases: ['Kubernetes'], tools: ['AKS (multi-cluster, multi-subscription)', 'kubectl', 'Helm', 'Envoy Gateway / Gateway API'], practices: [] },
  { name: 'IaC & GitOps', short: 'IaC & GitOps', tools: ['Terraform', 'Terraform Cloud', 'Crossplane (Compositions/Claims)', 'ArgoCD', 'Kustomize', 'Argo Workflows', 'Sealed Secrets'], practices: [] },
  { name: 'Observability & Reliability', short: 'Observability', tools: ['Grafana', 'Loki', 'Mimir', 'Grafana Alloy', 'Datadog', 'OpenTelemetry', 'TraceQL', 'Fluent Bit'], practices: ['distributed tracing'] },
  { name: 'Automation & Delivery', short: 'Automation', tools: ['Bash', 'Python', 'Git', 'GitHub', 'GitHub Actions'], practices: ['CI/CD pipelines', 'runbook authoring'] },
  { name: 'Databases', short: 'Databases', tools: ['PostgreSQL', 'MongoDB Atlas', 'Atlas Admin API'], practices: ['access/user provisioning', 'IP whitelisting'] },
  { name: 'Containers & Messaging', short: 'Containers', tools: ['Docker (distroless builds)', 'Kafka'], practices: [] },
] as const satisfies readonly { name: string; short: string; aliases?: readonly string[]; tools: readonly string[]; practices: readonly string[] }[]

// Cycled once under the headline. Phrased from the experience entries below.
export const specialties = ['multi-cluster AKS', 'GitOps delivery', 'observability', 'cloud cost analysis', 'self-service automation']

export const cloudProviders = ['GCP', 'Azure', 'AWS']

export const navigation = [
  { label: 'Home', href: '#home' },
  { label: 'Expertise', href: '#expertise' },
  { label: 'Case Studies', href: '#case-studies' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
]

export const experience = [
  {
    company: 'Vizualytic Data Solutions',
    dates: 'Apr 2021 – Present',
    title: 'DevOps Engineer',
    engagements: [
      { label: 'Client engagement', focus: 'Multi-cluster Azure/AKS platform', dates: 'Apr 2025 – Present', details: ['Manage a multi-cluster AKS platform across multiple Azure subscriptions and environments.', 'Built Bash-based automation for cross-subscription resource scanning and cluster health checks with Teams webhook alerting.', 'Adopted GitOps with Crossplane and Kustomize managed through ArgoCD, and built Argo Workflows automation to replace manual PostgreSQL backup/restore and user provisioning.', 'Self-service MongoDB Atlas Flex restore automation using Argo Workflows (see Automations).', 'Led migration planning from Kubernetes Ingress to Envoy Gateway / Gateway API.', 'Diagnosed Grafana Alloy duplicate scraping and led a storage-cost root-cause analysis that identified storage as approximately 99.7% of resource-group spend.'] },
      { label: 'Client engagement', focus: 'Production monitoring and CI', dates: 'Apr 2024 – Mar 2025', details: ['Monitored production service health and responded to incidents using Datadog dashboards, monitors, and alerting.', 'Used GitHub and GitHub Actions to build and maintain CI pipelines supporting reliable, repeatable deployments.', 'Investigated performance issues and reduced incident response time through Datadog-based troubleshooting and root-cause analysis.'] },
      { label: 'Core role', focus: 'Cloud operations and CI/CD', dates: 'Apr 2021 – Mar 2024', details: ['Assisted in day-to-day operations of cloud infrastructure across GCP, Azure, and AWS.', 'Supported CI/CD pipeline setup and maintenance using Git, GitHub, and ArgoCD.', 'Wrote automation and DevOps scripts to reduce manual, repetitive operational work.'] },
    ],
  },
]

export const projects = [
  { title: 'GitOps-Driven Kubernetes Orchestration', stack: 'Argo CD · Helm · Kubernetes · Docker · Kafka', description: 'Architected automated, drift-free GitOps deployment lifecycles for Kubernetes clusters using Argo CD and Helm. Orchestrated multi-container applications using scalable manifests, integrating Kafka and distroless Docker builds.' },
  { title: 'Multi-Cloud Infrastructure & CI/CD', stack: 'Terraform · AWS · Azure · GitHub Actions · Python', description: 'Provisioned scalable AWS/Azure environments via Terraform Cloud and automated AWS S3 creation with Python/Boto3. Engineered automated CI/CD pipelines using GitHub Actions to continuously build, test, and deploy web applications.' },
]

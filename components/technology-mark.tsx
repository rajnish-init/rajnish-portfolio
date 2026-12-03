const marks: Record<string, string> = {
  AWS: 'amazonwebservices-original-wordmark',
  Azure: 'azure-original',
  'Azure AKS': 'azure-original',
  'Azure Key Vault': 'azure-original',
  'Azure Resource Graph': 'azure-original',
  'Azure Cost Management': 'azure-original',
  GCP: 'googlecloud-original',
  'Google Cloud': 'googlecloud-original',
  'Linux (Ubuntu)': 'ubuntu-original',
  AKS: 'kubernetes-original',
  'AKS (multi-cluster, multi-subscription)': 'kubernetes-original',
  Kubernetes: 'kubernetes-original',
  kubectl: 'kubernetes-original',
  'Kubernetes Secrets': 'kubernetes-original',
  Helm: 'helm-original',
  Terraform: 'terraform-original',
  'Terraform Cloud': 'terraform-original',
  ArgoCD: 'argocd-original',
  'Argo CD': 'argocd-original',
  'Argo Workflows': 'argocd-original',
  Grafana: 'grafana-original',
  'Grafana Alloy': 'grafana-original',
  Datadog: 'datadog-original',
  OpenTelemetry: 'opentelemetry-original',
  PostgreSQL: 'postgresql-original',
  'MongoDB Atlas': 'mongodb-original',
  'MongoDB Atlas (Flex)': 'mongodb-original',
  'Atlas Admin API': 'mongodb-original',
  mongosh: 'mongodb-original',
  'mongodump / mongorestore': 'mongodb-original',
  Docker: 'docker-original',
  'Docker (distroless builds)': 'docker-original',
  Kafka: 'apachekafka-original',
  Bash: 'bash-original',
  Python: 'python-original',
  Git: 'git-original',
  GitHub: 'github-original',
  'GitHub Actions': 'githubactions-original',
}

export function TechnologyMark({ name }: { name: string }) {
  const mark = Object.hasOwn(marks, name) ? marks[name] : undefined

  if (!mark) return null

  return <img className="technology-mark" src={`/technology/${mark}.svg`} alt="" width={24} height={24} />
}

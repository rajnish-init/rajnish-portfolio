import type { Metadata } from 'next'
import PlatformMap from './platform-map'

export const metadata: Metadata = {
  title: 'Observability architecture · Rajnish Anand',
  description: 'A one-page architecture map of telemetry, GitOps and alert routing for a multi-cluster Azure Kubernetes Service platform.',
}

export default function ObservabilityPage() {
  return <PlatformMap />
}

type Evidence = {
  title: string
  filename: string
  alt: string
  available: boolean
}

// Add reviewed, sanitized images to public/evidence/atlas-flex-restore, then enable the matching entry.
export const restoreEvidence = {
  validation: {
    title: 'Sanitized Argo run',
    filename: 'argo-restore-run.png',
    alt: 'Sanitized Argo run showing completion of the restore workflow',
    available: false,
  },
  cleanup: {
    title: 'Sanitized cleanup evidence',
    filename: 'cleanup-run.png',
    alt: 'Sanitized cleanup run or Atlas comparison showing temporary access expiration',
    available: false,
  },
} satisfies Record<string, Evidence>

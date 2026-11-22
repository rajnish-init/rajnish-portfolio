// A portfolio project as stored in the `projects` collection.
// Kept free of MongoDB imports so client components can use it too.
export interface Project {
  /** Stable unique identifier, e.g. `gitops-driven-kubernetes-orchestration`. */
  slug: string
  title: string
  description: string
  stack: string[]
  /** Display position, lowest first. */
  order: number
  createdAt: Date
  updatedAt: Date
}

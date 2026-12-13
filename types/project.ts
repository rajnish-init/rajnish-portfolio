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

/** Fields a client can edit. Timestamps are always set by the server. */
export type ProjectEditableFields = Pick<Project, 'slug' | 'title' | 'description' | 'stack' | 'order'>

/** POST /api/projects body. `slug` defaults to one derived from the title; `order` defaults to last. */
export type ProjectCreateInput = Pick<Project, 'title' | 'description' | 'stack'> & Partial<Pick<Project, 'slug' | 'order'>>

/** PATCH /api/projects/[id] body: any non-empty subset of the editable fields. */
export type ProjectUpdateInput = Partial<ProjectEditableFields>

/** A project as returned by the API: string id and ISO date strings. */
export type ProjectResponse = Omit<Project, 'createdAt' | 'updatedAt'> & {
  id: string
  createdAt: string
  updatedAt: string
}

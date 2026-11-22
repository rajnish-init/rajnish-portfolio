import 'server-only'

import type { Collection } from 'mongodb'

import { getDb } from '@/lib/mongodb'
import type { Project } from '@/types/project'

export const PROJECTS_COLLECTION = 'projects'

export async function getProjectsCollection(): Promise<Collection<Project>> {
  const db = await getDb()
  return db.collection<Project>(PROJECTS_COLLECTION)
}

// Creates the collection on first run. The unique slug index makes duplicate projects impossible,
// even if two writers race. Safe to call repeatedly: an existing identical index is a no-op.
export async function ensureProjectIndexes(): Promise<void> {
  const projects = await getProjectsCollection()
  await projects.createIndex({ slug: 1 }, { unique: true, name: 'slug_unique' })
}

import 'server-only'

import type { Collection, WithId } from 'mongodb'

import { getDb } from '@/lib/mongodb'
import type { Project, ProjectResponse } from '@/types/project'

export const PROJECTS_COLLECTION = 'projects'

let indexesReady: Promise<void> | undefined

export async function getProjectsCollection(): Promise<Collection<Project>> {
  const db = await getDb()
  return db.collection<Project>(PROJECTS_COLLECTION)
}

// Creates the collection on first run. The unique slug index makes duplicate projects impossible,
// even if two writers race. Runs once per process; a failed attempt is retried on the next call.
export function ensureProjectIndexes(): Promise<void> {
  indexesReady ??= getProjectsCollection()
    .then((projects) => projects.createIndex({ slug: 1 }, { unique: true, name: 'slug_unique' }))
    .then(() => undefined)
    .catch((error: unknown) => {
      indexesReady = undefined
      throw error
    })
  return indexesReady
}

export function serializeProject({ _id, createdAt, updatedAt, ...fields }: WithId<Project>): ProjectResponse {
  return { id: _id.toHexString(), ...fields, createdAt: createdAt.toISOString(), updatedAt: updatedAt.toISOString() }
}

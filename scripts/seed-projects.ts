// Seeds the `projects` collection from data/site.ts. Safe to re-run: projects are upserted by slug.
// Usage: pnpm seed:projects

import type { AnyBulkWriteOperation } from 'mongodb'

import { projects } from '@/data/site'
import { getMongoClient } from '@/lib/mongodb'
import { ensureProjectIndexes, getProjectsCollection } from '@/lib/projects'
import type { Project } from '@/types/project'

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

async function main(): Promise<void> {
  await ensureProjectIndexes()
  const collection = await getProjectsCollection()
  const now = new Date()

  const operations: AnyBulkWriteOperation<Project>[] = projects.map((project, index) => {
    const slug = slugify(project.title)
    return {
      updateOne: {
        filter: { slug },
        update: {
          // Content from data/site.ts wins on every run; timestamps are only set when the document is created.
          $set: {
            title: project.title,
            description: project.description,
            stack: project.stack.split('·').map((item) => item.trim()).filter(Boolean),
            order: index + 1,
          },
          $setOnInsert: { slug, createdAt: now, updatedAt: now },
        },
        upsert: true,
      },
    }
  })

  const result = await collection.bulkWrite(operations, { ordered: true })
  console.log(
    `Seeded ${operations.length} projects into "${collection.dbName}.${collection.collectionName}": ` +
      `${result.upsertedCount} inserted, ${result.modifiedCount} updated, ` +
      `${result.matchedCount - result.modifiedCount} unchanged.`,
  )
}

main()
  .catch((error: unknown) => {
    console.error('Seeding projects failed:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    // getMongoClient() is cached, so this closes the same client the seed used and lets the process exit.
    // Ignore failures here (e.g. MONGODB_URI unset) so they don't mask the original error.
    await getMongoClient()
      .then((client) => client.close())
      .catch(() => {})
  })

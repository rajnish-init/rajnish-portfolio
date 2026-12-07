import { internalError, isDuplicateKeyError, jsonError, noStore, readJsonBody } from '@/lib/api'
import { validateProjectCreate } from '@/lib/project-validation'
import { ensureProjectIndexes, getProjectsCollection, serializeProject } from '@/lib/projects'
import { slugify } from '@/lib/slug'
import type { Project } from '@/types/project'

// Never prerender or cache: every request must hit the database.
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const projects = await getProjectsCollection()
    const docs = await projects.find({}, { sort: { order: 1, _id: 1 } }).toArray()
    return Response.json({ projects: docs.map(serializeProject) }, { headers: noStore })
  } catch (error) {
    return internalError('GET /api/projects failed', error)
  }
}

export async function POST(request: Request) {
  const parsed = await readJsonBody(request)
  if (!parsed.ok) return parsed.response

  const result = validateProjectCreate(parsed.body)
  if (!result.ok) return jsonError(400, 'Invalid project.', result.errors)

  const input = result.value
  const slug = input.slug ?? slugify(input.title)
  if (!slug) return jsonError(400, 'Invalid project.', { slug: 'Could not derive a slug from the title; provide one.' })

  try {
    await ensureProjectIndexes()
    const projects = await getProjectsCollection()

    let order = input.order
    if (order === undefined) {
      const last = await projects.findOne({}, { sort: { order: -1 }, projection: { order: 1 } })
      order = (last?.order ?? 0) + 1
    }

    const now = new Date()
    const project: Project = {
      slug,
      title: input.title,
      description: input.description,
      stack: input.stack,
      order,
      createdAt: now,
      updatedAt: now,
    }
    const { insertedId } = await projects.insertOne(project)

    return Response.json(
      { project: serializeProject({ _id: insertedId, ...project }) },
      { status: 201, headers: { ...noStore, Location: `/api/projects/${insertedId.toHexString()}` } },
    )
  } catch (error) {
    if (isDuplicateKeyError(error)) return jsonError(409, `A project with slug "${slug}" already exists.`)
    return internalError('POST /api/projects failed', error)
  }
}

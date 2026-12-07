import { internalError, isDuplicateKeyError, jsonError, noStore, parseObjectId, readJsonBody } from '@/lib/api'
import { validateProjectUpdate } from '@/lib/project-validation'
import { ensureProjectIndexes, getProjectsCollection, serializeProject } from '@/lib/projects'

type Context = { params: Promise<{ id: string }> }

const INVALID_ID = 'Invalid project id. Expected a 24-character hex MongoDB ObjectId.'
const NOT_FOUND = 'Project not found.'

export async function GET(_request: Request, { params }: Context) {
  const _id = parseObjectId((await params).id)
  if (!_id) return jsonError(400, INVALID_ID)

  try {
    const projects = await getProjectsCollection()
    const doc = await projects.findOne({ _id })
    if (!doc) return jsonError(404, NOT_FOUND)
    return Response.json({ project: serializeProject(doc) }, { headers: noStore })
  } catch (error) {
    return internalError('GET /api/projects/[id] failed', error)
  }
}

export async function PATCH(request: Request, { params }: Context) {
  const _id = parseObjectId((await params).id)
  if (!_id) return jsonError(400, INVALID_ID)

  const parsed = await readJsonBody(request)
  if (!parsed.ok) return parsed.response

  const result = validateProjectUpdate(parsed.body)
  if (!result.ok) return jsonError(400, 'Invalid project update.', result.errors)

  try {
    await ensureProjectIndexes()
    const projects = await getProjectsCollection()
    const doc = await projects.findOneAndUpdate(
      { _id },
      { $set: { ...result.value, updatedAt: new Date() } },
      { returnDocument: 'after' },
    )
    if (!doc) return jsonError(404, NOT_FOUND)
    return Response.json({ project: serializeProject(doc) }, { headers: noStore })
  } catch (error) {
    if (isDuplicateKeyError(error)) return jsonError(409, `A project with slug "${result.value.slug}" already exists.`)
    return internalError('PATCH /api/projects/[id] failed', error)
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const _id = parseObjectId((await params).id)
  if (!_id) return jsonError(400, INVALID_ID)

  try {
    const projects = await getProjectsCollection()
    const { deletedCount } = await projects.deleteOne({ _id })
    if (deletedCount === 0) return jsonError(404, NOT_FOUND)
    return new Response(null, { status: 204, headers: noStore })
  } catch (error) {
    return internalError('DELETE /api/projects/[id] failed', error)
  }
}

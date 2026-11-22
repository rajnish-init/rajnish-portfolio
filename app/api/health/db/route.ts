import { getDb } from '@/lib/mongodb'

// Never prerender or cache: every request must hit the database.
export const dynamic = 'force-dynamic'

const headers = { 'Cache-Control': 'no-store' }

export async function GET() {
  const startedAt = performance.now()
  try {
    const db = await getDb()
    await db.command({ ping: 1 })
    return Response.json(
      { status: 'ok', database: db.databaseName, latencyMs: Math.round(performance.now() - startedAt) },
      { headers },
    )
  } catch (error) {
    // Log details server-side only; the response must not leak hosts or credentials.
    console.error('MongoDB health check failed', error)
    return Response.json({ status: 'error' }, { status: 503, headers })
  }
}

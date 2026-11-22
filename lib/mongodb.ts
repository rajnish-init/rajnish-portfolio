import 'server-only'

import { MongoClient, type Db } from 'mongodb'

const DB_NAME = 'portfolio'

// Survives Next.js dev hot reloads, which re-evaluate this module.
const globalForMongo = globalThis as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>
}

let clientPromise: Promise<MongoClient> | undefined

function connect(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Add it to .env.local or your Vercel project settings.')
  }

  const promise = new MongoClient(uri, { appName: 'rajnish-portfolio' }).connect()
  // Drop a failed connection from the cache so the next call retries instead of reusing the rejection.
  promise.catch(() => {
    if (process.env.NODE_ENV === 'development') {
      globalForMongo._mongoClientPromise = undefined
    } else {
      clientPromise = undefined
    }
  })
  return promise
}

// Connects lazily on first use, so builds don't need MONGODB_URI and warm serverless instances reuse one client.
export function getMongoClient(): Promise<MongoClient> {
  if (process.env.NODE_ENV === 'development') {
    globalForMongo._mongoClientPromise ??= connect()
    return globalForMongo._mongoClientPromise
  }
  clientPromise ??= connect()
  return clientPromise
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient()
  return client.db(DB_NAME)
}

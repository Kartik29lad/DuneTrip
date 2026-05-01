import fs from 'fs'
import path from 'path'
import mongoose from 'mongoose'

function findWorkspaceRoot(startDir: string): string {
  let currentDir = startDir

  while (true) {
    if (fs.existsSync(path.join(currentDir, 'turbo.json'))) {
      return currentDir
    }

    const parentDir = path.dirname(currentDir)
    if (parentDir === currentDir) {
      return startDir
    }

    currentDir = parentDir
  }
}

function loadEnvFile(filePath: string, override = false) {
  if (!fs.existsSync(filePath)) return

  const file = fs.readFileSync(filePath, 'utf8')

  for (const rawLine of file.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue

    const equalsIndex = line.indexOf('=')
    if (equalsIndex === -1) continue

    const key = line.slice(0, equalsIndex).trim()
    if (!key || (!override && key in process.env)) continue

    let value = line.slice(equalsIndex + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }

    process.env[key] = value
  }
}

const currentDir = process.cwd()
const workspaceRoot = findWorkspaceRoot(currentDir)

// Workspace defaults
loadEnvFile(path.join(workspaceRoot, '.env.local'))
loadEnvFile(path.join(workspaceRoot, '.env'))

// App-level overrides (e.g. apps/admin/.env.local)
if (currentDir !== workspaceRoot) {
  loadEnvFile(path.join(currentDir, '.env.local'), true)
  loadEnvFile(path.join(currentDir, '.env'), true)
}

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not defined in environment variables')
}

const globalForMongoose = globalThis as typeof globalThis & { mongooseCache?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } };
const cached = globalForMongoose.mongooseCache ??= { conn: null, promise: null };

export default async function dbConnect(): Promise<typeof mongoose> {
  if (cached.conn) return cached.conn

  if (!cached.promise) {
    const opts = {
      bufferCommands:  false,
      maxPoolSize:     10,
      serverSelectionTimeoutMS: 5_000,
      socketTimeoutMS: 45_000,
    }
    cached.promise = mongoose.connect(MONGODB_URI!, opts)
  }

  cached.conn = await cached.promise
  return cached.conn
}


import fs from 'node:fs'
import path from 'node:path'
import mongoose from 'mongoose'

function findWorkspaceRoot(startDir: string): string {
  let currentDir = startDir
  while (true) {
    if (fs.existsSync(path.join(currentDir, 'turbo.json'))) return currentDir
    const parentDir = path.dirname(currentDir)
    if (parentDir === currentDir) return startDir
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

// Load workspace-level env first
loadEnvFile(path.join(workspaceRoot, '.env.local'))
loadEnvFile(path.join(workspaceRoot, '.env'))

// App-level overrides
if (currentDir !== workspaceRoot) {
  loadEnvFile(path.join(currentDir, '.env.local'), true)
  loadEnvFile(path.join(currentDir, '.env'), true)
}

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not defined in environment variables')
}

interface GlobalMongoose {
  conn: mongoose.Connection | null
  promise: Promise<mongoose.Connection> | null
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: GlobalMongoose
}

const cached: GlobalMongoose = global.mongoose ?? { conn: null, promise: null }
global.mongoose = cached

export default async function dbConnect(): Promise<mongoose.Connection> {
  if (cached.conn) return cached.conn
  if (!cached.promise) {
    const opts: mongoose.ConnectOptions = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5_000,
      socketTimeoutMS: 45_000,
    }
    cached.promise = mongoose.connect(MONGODB_URI!, opts).then(m => m.connection)
  }
  cached.conn = await cached.promise
  return cached.conn
}

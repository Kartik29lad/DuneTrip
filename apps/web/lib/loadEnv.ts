import fs from 'fs'
import path from 'path'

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

// App-level overrides (e.g. apps/web/.env.local when deployed separately)
if (currentDir !== workspaceRoot) {
  loadEnvFile(path.join(currentDir, '.env.local'), true)
  loadEnvFile(path.join(currentDir, '.env'), true)
}

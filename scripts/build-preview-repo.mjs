import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const source = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), '..'))
const destination = resolve(process.argv[2] ?? resolve(source, '../engedai-preview'))

let repository
try {
  repository = realpathSync(execFileSync('git', ['-C', destination, 'rev-parse', '--show-toplevel'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim())
} catch (error) {
  throw new Error(`Preview destination is not an existing Git repository: ${destination}`, { cause: error })
}

if (repository !== realpathSync(destination)) {
  throw new Error('Preview destination must be the repository root.')
}
if (repository === source) {
  throw new Error('The preview destination cannot be the source repository.')
}
const status = execFileSync('git', ['-C', repository, 'status', '--porcelain', '--untracked-files=all'], { encoding: 'utf8' })
if (status.trim()) {
  throw new Error(`Preview repository has uncommitted changes. Review them before building:\n${status}`)
}

await build({
  root: source,
  configFile: resolve(source, 'vite.config.ts'),
  base: './',
  build: { outDir: repository, emptyOutDir: false },
})

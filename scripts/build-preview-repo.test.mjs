import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const source = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const script = join(source, 'scripts/build-preview-repo.mjs')

function expectRejection(destination, message) {
  const result = spawnSync(process.execPath, [script, destination], { encoding: 'utf8' })
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, message)
}

test('rejects exporting over the source repository', () => {
  expectRejection(source, /cannot be the source repository/)
})

test('rejects destinations that are not Git repositories', (context) => {
  const destination = mkdtempSync(join(tmpdir(), 'engedai-preview-test-'))
  context.after(() => rmSync(destination, { recursive: true, force: true }))
  expectRejection(destination, /not an existing Git repository/)
})

test('rejects a subdirectory of a destination repository', (context) => {
  const destination = mkdtempSync(join(tmpdir(), 'engedai-preview-test-'))
  context.after(() => rmSync(destination, { recursive: true, force: true }))
  execFileSync('git', ['init', '--quiet', destination])
  const nested = join(destination, 'nested')
  mkdirSync(nested)
  expectRejection(nested, /must be the repository root/)
})

test('preserves uncommitted destination files by refusing to build', (context) => {
  const destination = mkdtempSync(join(tmpdir(), 'engedai-preview-test-'))
  context.after(() => rmSync(destination, { recursive: true, force: true }))
  execFileSync('git', ['init', '--quiet', destination])
  writeFileSync(join(destination, 'index.html'), 'uncommitted content')
  expectRejection(destination, /has uncommitted changes/)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { PLATFORM_MODULES } from '../tsdown.config.mjs'
import { dshFile, dshPackageDir, dshVersion, root } from './dsh-install.mjs'

/**
 * The build's externals list is the module-table contract for DSH 0.3.0-rc.1.
 *
 * `dsh-client-web` no longer exists in 0.3.0-rc.1. Instead, browser shared
 * modules come from three sources in the installed shell:
 *   1. `dsh-web-frontend` `staticModules` (`@deepseek-ai/cordis`, `zod`,
 *      `@deepseek-ai/dsh-client-store`),
 *   2. `dsh-client-ui-react` `provides` (`react`, `react/jsx-runtime`,
 *      `react-dom`, `react-dom/client`, `@tanstack/react-virtual`), and
 *   3. `immediately: true` UI client packages mounted in
 *      `dsh-web-app/cordis.patch.yml` (where `<pkg>/client` resolves to
 *      `<pkg>` via `stripClientSuffix`).
 */

/**
 * Strip a trailing `/client` suffix to match `dsh-client-modules` resolution.
 * @param {string} specifier
 * @returns {string}
 */
function stripClientSuffix(specifier) {
  return specifier.endsWith('/client')
    ? specifier.slice(0, -'/client'.length)
    : specifier
}

/**
 * Extract top-level property keys from a JS object literal starting at `{`.
 * Respects nested calls/objects/arrays and string literals so commas inside
 * helper arguments like `Nl("@deepseek-ai/cordis",sv)` are ignored.
 * @param {string} source
 * @param {number} openBraceIndex
 * @returns {string[]}
 */
function readObjectKeys(source, openBraceIndex) {
  const keys = []
  let braceDepth = 0
  let parenDepth = 0
  let bracketDepth = 0
  let quote = null
  let escaped = false
  let expectingKey = false
  let keyStart = -1

  for (let i = openBraceIndex; i < source.length; i += 1) {
    const ch = source[i]
    if (quote !== null) {
      if (escaped) {
        escaped = false
      } else if (ch === '\\') {
        escaped = true
      } else if (ch === quote) {
        quote = null
      }
      continue
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      if (expectingKey && keyStart < 0) keyStart = i
      quote = ch
      continue
    }

    if (ch === '{') {
      braceDepth += 1
      if (braceDepth === 1) {
        expectingKey = true
        keyStart = -1
      }
      continue
    }
    if (ch === '}') {
      braceDepth -= 1
      if (braceDepth === 0) break
      continue
    }
    if (ch === '(') {
      parenDepth += 1
      continue
    }
    if (ch === ')') {
      parenDepth -= 1
      continue
    }
    if (ch === '[') {
      bracketDepth += 1
      continue
    }
    if (ch === ']') {
      bracketDepth -= 1
      continue
    }

    if (braceDepth === 1 && parenDepth === 0 && bracketDepth === 0) {
      if (expectingKey) {
        if (ch === ':') {
          if (keyStart >= 0) {
            const rawKey = source
              .slice(keyStart, i)
              .trim()
              .replace(/^["']|["']$/g, '')
            if (rawKey.length > 0) keys.push(rawKey)
          }
          expectingKey = false
          keyStart = -1
        } else if (keyStart < 0 && !/\s/.test(ch)) {
          keyStart = i
        }
      } else if (ch === ',') {
        expectingKey = true
        keyStart = -1
      }
    }
  }

  return keys
}

/**
 * Read `staticModules` keys from the built `dsh-web-frontend` bundle.
 * @returns {string[] | undefined} `undefined` when `dsh-web-frontend` is not installed.
 */
function servedStaticModules() {
  const dir = dshPackageDir('dsh-web-frontend')
  if (dir === undefined) return undefined

  const assetsDir = join(dir, 'dist/assets')
  const assets = readdirSync(assetsDir)
  const entry = assets.find((name) => /^index-.*\.js$/.test(name))
  assert.ok(
    entry !== undefined,
    `missing built entry index-*.js under ${assetsDir}`,
  )

  const source = readFileSync(join(assetsDir, entry), 'utf8')
  const callMatch = source.match(/staticModules:\s*([A-Za-z_$][\w$]*)\(\)/)
  let objectStart = -1

  if (callMatch !== null) {
    const fnName = callMatch[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const fnPattern = new RegExp(
      `function\\s+${fnName}\\s*\\(\\s*\\)\\s*\\{\\s*return\\s+Object\\.values\\(\\{`,
    )
    const fnMatch = fnPattern.exec(source)
    if (fnMatch !== null) {
      objectStart = fnMatch.index + fnMatch[0].length - 1
    }
  }

  if (objectStart < 0) {
    const inlineMatch = /staticModules:\s*Object\.values\(\{/.exec(source)
    if (inlineMatch !== null) {
      objectStart = inlineMatch.index + inlineMatch[0].length - 1
    }
  }

  assert.ok(
    objectStart >= 0,
    `could not locate staticModules table in ${join(assetsDir, entry)}`,
  )

  const keys = readObjectKeys(source, objectStart)
  assert.ok(
    keys.length > 0,
    `parsed empty staticModules table from ${join(assetsDir, entry)}`,
  )
  return keys
}

/**
 * Read the `provides` map keys registered by `dsh-client-ui-react/lib/client.js`.
 * @returns {string[] | undefined} `undefined` when `dsh-client-ui-react` is not installed.
 */
function reactProvidedModules() {
  const dir = dshPackageDir('dsh-client-ui-react')
  if (dir === undefined) return undefined

  const clientPath = join(dir, 'lib/client.js')
  assert.ok(
    existsSync(clientPath),
    `missing ${clientPath} in installed @deepseek-ai/dsh-client-ui-react`,
  )
  const clientSource = readFileSync(clientPath, 'utf8')

  let provides
  const windowStub = {
    __ModuleLoader__: {
      load(handoff) {
        if (
          handoff !== null &&
          typeof handoff === 'object' &&
          handoff.provides !== null &&
          typeof handoff.provides === 'object'
        ) {
          provides = handoff.provides
        }
      },
    },
  }
  new Function('window', clientSource)(windowStub)
  assert.ok(
    provides !== undefined,
    `${clientPath} did not register a provides map`,
  )
  const keys = Object.keys(provides)
  assert.ok(keys.length > 0, `${clientPath} registered empty provides map`)
  return keys
}

/**
 * Parse enabled rows from `dsh-web-app/cordis.patch.yml` and collect every
 * mounted package whose manifest declares `dsh.client.immediately === true`.
 * @returns {Map<string, { hasClientExport: boolean }> | undefined}
 */
function immediatelyClientPackages() {
  const webAppDir = dshPackageDir('dsh-web-app')
  if (webAppDir === undefined) return undefined

  const patchText = dshFile('dsh-web-app', 'cordis.patch.yml')
  assert.ok(patchText !== undefined, `missing cordis.patch.yml in ${webAppDir}`)

  // Track rows by id so later overrides (e.g. `disabled: true`) apply.
  const rowsById = new Map()
  let current = null
  const flush = () => {
    if (current === null || current.id === undefined) return
    const prev = rowsById.get(current.id) ?? {}
    rowsById.set(current.id, {
      name: current.name ?? prev.name,
      disabled: current.disabled ?? prev.disabled ?? false,
    })
  }

  for (const rawLine of patchText.split(/\r?\n/)) {
    const trimmed = rawLine.trim()
    if (trimmed.length === 0 || trimmed.startsWith('#')) continue

    const idMatch = rawLine.match(/^\s*-\s+id:\s*(\S+)\s*$/)
    if (idMatch !== null) {
      flush()
      current = { id: idMatch[1] }
      continue
    }

    if (current === null) continue
    // Leaving the row block at top-level (e.g. `- insert:`) closes the item.
    if (/^-\s/.test(rawLine)) {
      flush()
      current = null
      continue
    }

    const nameMatch = rawLine.match(/^\s+name:\s*['"]?([^'"\s#]+)['"]?/)
    if (nameMatch !== null) {
      current.name = nameMatch[1]
      continue
    }

    const disabledMatch = rawLine.match(/^\s+disabled:\s*(true|false)\s*$/)
    if (disabledMatch !== null) {
      current.disabled = disabledMatch[1] === 'true'
    }
  }
  flush()

  const shellScopeDir = dirname(webAppDir)
  const immediate = new Map()

  for (const row of rowsById.values()) {
    if (row.disabled === true || typeof row.name !== 'string') continue
    if (!row.name.startsWith('@deepseek-ai/')) continue

    const shortName = row.name.slice('@deepseek-ai/'.length)
    // Skip subpath entries like `@deepseek-ai/dsh-web-app/startup`.
    if (shortName.includes('/')) continue

    const siblingPkgPath = join(shellScopeDir, shortName, 'package.json')
    const pkgText = existsSync(siblingPkgPath)
      ? readFileSync(siblingPkgPath, 'utf8')
      : dshFile(shortName, 'package.json')
    if (pkgText === undefined) continue

    const pkg = JSON.parse(pkgText)
    if (pkg.dsh?.client?.immediately === true) {
      immediate.set(row.name, {
        hasClientExport: Boolean(pkg.exports?.['./client']),
      })
    }
  }

  return immediate
}

/**
 * Read the local package manifest.
 * @returns {Record<string, any>}
 */
function readOwnPackageJson() {
  return JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
}

test('PLATFORM_MODULES matches the installed DSH 0.3.0-rc.1 shell providers', (t) => {
  const hasFrontend = dshPackageDir('dsh-web-frontend') !== undefined
  const hasUiReact = dshPackageDir('dsh-client-ui-react') !== undefined
  const hasWebApp = dshPackageDir('dsh-web-app') !== undefined

  if (!hasFrontend && !hasUiReact && !hasWebApp) {
    t.skip('SKIPPED: no installed DSH 0.3.0-rc.1 shell packages found')
    return
  }

  assert.ok(hasFrontend, 'missing @deepseek-ai/dsh-web-frontend in DSH install')
  assert.ok(
    hasUiReact,
    'missing @deepseek-ai/dsh-client-ui-react in DSH install',
  )
  assert.ok(hasWebApp, 'missing @deepseek-ai/dsh-web-app in DSH install')

  const staticModules = servedStaticModules()
  const reactProvides = reactProvidedModules()
  const immediatePackages = immediatelyClientPackages()

  assert.ok(
    immediatePackages.has('@deepseek-ai/dsh-client-ui-react'),
    '@deepseek-ai/dsh-client-ui-react must be an enabled immediately: true row in dsh-web-app/cordis.patch.yml to provide runtime modules',
  )

  const staticSet = new Set(staticModules)
  const providesSet = new Set(reactProvides)

  const isProvidedByShell = (specifier) => {
    if (staticSet.has(specifier) || providesSet.has(specifier)) return true
    const bare = stripClientSuffix(specifier)
    const entry = immediatePackages.get(bare)
    if (entry === undefined) return false
    if (specifier.endsWith('/client') && !entry.hasClientExport) return false
    return true
  }

  const missingFromShell = PLATFORM_MODULES.filter(
    (specifier) => !isProvidedByShell(specifier),
  )
  assert.deepEqual(
    missingFromShell,
    [],
    `tsdown PLATFORM_MODULES contains entries not provided by dsh-web-frontend@${dshVersion('dsh-web-frontend')} / dsh-client-ui-react@${dshVersion('dsh-client-ui-react')} / dsh-web-app@${dshVersion('dsh-web-app')}`,
  )

  const baselineModules = [...staticModules, ...reactProvides]
  const missingBaseline = baselineModules.filter(
    (specifier) => !PLATFORM_MODULES.includes(specifier),
  )
  assert.deepEqual(
    missingBaseline,
    [],
    'tsdown PLATFORM_MODULES is missing shell staticModules or dsh-client-ui-react provides',
  )
})

test('package.json dsh.client.external entries are valid and covered by PLATFORM_MODULES', () => {
  const pkg = readOwnPackageJson()
  const externals = pkg.dsh?.client?.external
  assert.ok(
    Array.isArray(externals),
    'package.json dsh.client.external must be an array',
  )

  const seen = new Set()
  for (const specifier of externals) {
    assert.equal(
      typeof specifier,
      'string',
      'every dsh.client.external entry must be a string',
    )
    assert.ok(
      specifier.length > 0,
      'dsh.client.external must not contain empty strings',
    )
    assert.ok(
      !seen.has(specifier),
      `duplicate entry in dsh.client.external: ${specifier}`,
    )
    seen.add(specifier)

    assert.notEqual(
      stripClientSuffix(specifier),
      pkg.name,
      `dsh.client.external must not reference own package: ${specifier}`,
    )
    assert.ok(
      PLATFORM_MODULES.includes(specifier),
      `dsh.client.external entry "${specifier}" is not covered by tsdown PLATFORM_MODULES`,
    )
  }
})

test('built lib/client.js only requires modules from PLATFORM_MODULES or declared externals', (t) => {
  const artifactPath = join(root, 'lib/client.js')
  if (!existsSync(artifactPath)) {
    t.skip('SKIPPED: lib/client.js is not built yet')
    return
  }

  // Read the emitted artifact rather than the source, so a bundling mistake
  // (inlining instead of requiring, or a stray external) is what fails.
  const artifact = readFileSync(artifactPath, 'utf8')
  const requested = new Set(
    [...artifact.matchAll(/\brequire\(\s*(['"])([^'"]+)\1\s*\)/g)].map(
      (match) => match[2],
    ),
  )
  assert.ok(requested.size > 0, 'bundle requires nothing at all')

  const pkg = readOwnPackageJson()
  const declaredExternals = Array.isArray(pkg.dsh?.client?.external)
    ? pkg.dsh.client.external
    : []
  const allowed = new Set([...PLATFORM_MODULES, ...declaredExternals])

  const unknown = [...requested].filter((specifier) => !allowed.has(specifier))
  assert.deepEqual(
    unknown,
    [],
    'bundle requires a module outside PLATFORM_MODULES and dsh.client.external',
  )
})

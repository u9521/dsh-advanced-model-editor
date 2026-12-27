/**
 * tsdown config — two self-contained build halves, no external DSH checkout:
 *
 *   1. Node half    → `lib/index.js`   (ESM no-op plugin node, imported by the
 *                      profile Loader from the package root)
 *   2. Browser half → `lib/client.js`  (CJS closure factory for the DSH client
 *                      module table)
 *
 * The browser artifact must satisfy the DSH client-bundle contract exactly:
 * a single `window.__ModuleLoader__.load({ id, factory })` registration whose
 * factory resolves every platform module through the injected `require`.
 * Nothing may be bundled that the shell's frozen module table cannot answer,
 * which is why the externals list below is the whole contract in one place.
 *
 * Styles are injected at runtime from a plugin `ctx.effect`, so no stylesheet
 * metadata is emitted in the loader handoff.
 *
 * The browser entry is the TypeScript source rather than the tsc output:
 * `scripts/build.mjs` still runs `tsc` first to type-check and emit `lib/types`,
 * but the bundle does not need that intermediate mapping.
 */
import { isBuiltin } from 'node:module'
import { defineConfig } from 'tsdown'

/** Plugin id: the module-table key, stamped into the loader handoff. */
const ID = '@local/dsh-advanced-model-editor'

/**
 * Platform modules the shell shares into the frozen module table (DSH
 * 0.4.0-rc.1). Each stays an external `require`; everything else is bundled.
 *
 * `test/platform-modules.test.mjs` compares this list with the installed
 * shell's own declaration, so an upgrade that adds or drops a seed module
 * fails the suite instead of silently bundling a module the table cannot
 * answer.
 */
export const PLATFORM_MODULES = [
  'react',
  'react/jsx-runtime',
  'react-dom',
  'react-dom/client',
  '@deepseek-ai/cordis',
  'zod',
  '@tanstack/react-virtual',
  '@deepseek-ai/dsh-client-store',
]

const isPlatformModule = (specifier) => PLATFORM_MODULES.includes(specifier)
const isDshPackage = (specifier) => specifier.startsWith('@deepseek-ai/')

/** Host-provided peers kept external in the node artifact. */
const HOST_PEERS = ['zod']
const isHostPeer = (specifier) =>
  HOST_PEERS.includes(specifier) ||
  HOST_PEERS.some((peer) => specifier.startsWith(`${peer}/`))

export default defineConfig([
  {
    name: ID,
    entry: ['lib/types/index.js'],
    outDir: 'lib',
    format: ['esm'],
    platform: 'node',
    target: 'es2024',
    fixedExtension: false,
    dts: false,
    // The client half writes into the same directory; a default clean would
    // delete whichever half was emitted first.
    clean: false,
    deps: {
      neverBundle: (specifier) =>
        isDshPackage(specifier) || isHostPeer(specifier),
      alwaysBundle: (specifier) =>
        !isBuiltin(specifier) &&
        !isDshPackage(specifier) &&
        !isHostPeer(specifier),
    },
  },
  {
    name: `${ID}/client`,
    entry: { client: 'src/client/index.ts' },
    outDir: 'lib',
    format: 'cjs',
    // CJS always targets Node; ask for the browser build explicitly so the
    // tsdown platform warning stays quiet without changing the emitted code.
    platform: 'browser',
    inputOptions: { platform: 'browser' },
    target: 'es2024',
    dts: false,
    sourcemap: true,
    clean: false,
    deps: {
      neverBundle: isPlatformModule,
      alwaysBundle: (specifier) => !isPlatformModule(specifier),
    },
    plugins: [
      {
        // Build-time mirror of the module-edge rule: a cross-plugin value import
        // would either inline a duplicate runtime instance or emit a require()
        // the frozen table cannot answer. Collaborate through cordis services
        // instead. Type-only imports are erased and never reach this gate.
        name: 'dsh-client-bundle-purity',
        resolveId(source) {
          if (!isDshPackage(source) || isPlatformModule(source)) return null
          throw new Error(
            `client bundle purity: "${source}" is not a platform module — ` +
              'cross-plugin value imports are forbidden; collaborate through cordis services ' +
              '(type-only imports are erased and never reach this gate)',
          )
        },
      },
    ],
    outputOptions: {
      entryFileNames: 'client.js',
      sourcemapExcludeSources: false,
      banner: `window.__ModuleLoader__.load({ id: ${JSON.stringify(ID)}, factory: (require) => {`,
      footer: 'return module.exports; } });',
      intro: 'var module = { exports: {} }; var exports = module.exports;',
    },
  },
])

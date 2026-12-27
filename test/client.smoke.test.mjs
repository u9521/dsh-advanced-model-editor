import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as locales from '../src/client/locales/index.ts'
import { PLATFORM_MODULES } from '../tsdown.config.mjs'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const CLIENT_DIR = join(root, 'src/client')
const BUNDLE = 'lib/client.js'

function source(relative) {
  return readFileSync(join(root, relative), 'utf8')
}

/** Every TypeScript source file under src/client, relative to that directory. */
function listClientFiles(dir = CLIENT_DIR, prefix = '') {
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const relative = prefix ? prefix + '/' + entry.name : entry.name
    if (entry.isDirectory()) {
      files.push(...listClientFiles(join(dir, entry.name), relative))
    } else if (entry.isFile() && /\.(?:ts|tsx)$/.test(entry.name)) {
      files.push(relative)
    }
  }
  return files.sort()
}

/** A minimal JSX runtime: the bundle reaches for react/jsx-runtime, not createElement. */
function jsxRuntime() {
  const jsx = (type, props) => ({ type, props: props ?? {} })
  return { Fragment: 'Fragment', jsx, jsxs: jsx }
}

/**
 * A tiny stateful React stub. It keeps one hook slot list per component (by
 * function identity) so a component can be rendered again after its state
 * settles, which is what the page's effect-driven load needs.
 */
function createStatefulReact() {
  const cells = new Map()
  const effects = []
  let activeComponent = null
  let hookIndex = 0

  const nextCell = () => {
    let list = cells.get(activeComponent)
    if (list === undefined) {
      list = []
      cells.set(activeComponent, list)
    }
    const index = hookIndex
    hookIndex += 1
    if (list[index] === undefined) {
      list[index] = { state: undefined, initialized: false }
    }
    return list[index]
  }

  const react = {
    Fragment: 'Fragment',
    createElement: (type, props, ...children) => ({
      type,
      props: props ?? {},
      children: children.flat(),
    }),
    createContext: (defaultValue) => {
      const context = { _defaultValue: defaultValue }
      context.Provider = { context }
      return context
    },
    useContext: (context) => context?._defaultValue,
    useState: (initial) => {
      const cell = nextCell()
      if (!cell.initialized) {
        cell.state = typeof initial === 'function' ? initial() : initial
        cell.initialized = true
      }
      return [
        cell.state,
        (next) => {
          cell.state = typeof next === 'function' ? next(cell.state) : next
        },
      ]
    },
    useRef: (initial) => {
      const cell = nextCell()
      if (!cell.initialized) {
        cell.state = { current: initial }
        cell.initialized = true
      }
      return cell.state
    },
    useEffect: (fn) => effects.push(fn),
    useLayoutEffect: (fn) => effects.push(fn),
    useMemo: (factory) => factory(),
    useCallback: (fn) => fn,
    useId: () => 'id',
    useSyncExternalStore: (_subscribe, snapshot) => snapshot(),
    forwardRef: (render) => render,
  }

  const renderWithHooks = (Component, props) => {
    activeComponent = Component
    hookIndex = 0
    try {
      return Component(props)
    } finally {
      activeComponent = null
      hookIndex = 0
    }
  }

  const flushEffects = () => {
    while (effects.length > 0) effects.shift()()
  }

  return { react, renderWithHooks, flushEffects }
}

/** Walk a vnode tree (including props.children, which is where JSX runtime puts it). */
function collectVnodes(node, out = []) {
  if (node == null || typeof node !== 'object') return out
  if (Array.isArray(node)) {
    for (const item of node) collectVnodes(item, out)
    return out
  }
  out.push(node)
  if (Array.isArray(node.children) && node.children.length > 0)
    collectVnodes(node.children, out)
  else if (node.props?.children !== undefined)
    collectVnodes(node.props.children, out)
  return out
}

function loadBundle(react = createStatefulReact().react) {
  const factories = new Map()
  const metas = new Map()
  const window = {
    __ModuleLoader__: {
      load: (handoff) => {
        factories.set(handoff.id, handoff.factory)
        if (handoff.meta !== undefined) metas.set(handoff.id, handoff.meta)
      },
    },
  }
  new Function('window', source(BUNDLE))(window)
  const external = new Map([
    ['react', react],
    ['react/jsx-runtime', jsxRuntime()],
    ['react-dom', { createPortal: (children) => children }],
  ])
  const cache = new Map()
  const require = (id) => {
    if (external.has(id)) return external.get(id)
    if (cache.has(id)) return cache.get(id)
    const factory = factories.get(id)
    if (factory === undefined) throw new Error('unexpected module ' + id)
    const value = factory(require)
    cache.set(id, value)
    return value
  }
  return { require, factories, metas }
}

/** Install a tiny document so the plugin's ctx.effect style mount can run. */
function installDocumentStub() {
  const head = []
  const document = {
    head: {
      children: head,
      appendChild(node) {
        head.push(node)
      },
    },
    body: {},
    createElement(tag) {
      const element = {
        tagName: tag,
        dataset: {},
        textContent: '',
        removed: false,
        remove() {
          element.removed = true
          const index = head.indexOf(element)
          if (index >= 0) head.splice(index, 1)
        },
      }
      return element
    },
    addEventListener() {},
    removeEventListener() {},
  }
  const previous = globalThis.document
  globalThis.document = document
  return {
    styles: () => head,
    restore: () => {
      if (previous === undefined) delete globalThis.document
      else globalThis.document = previous
    },
  }
}

function makeDescribe(namespaces) {
  return {
    getSnapshot: () => ({
      status: 'ready',
      view: { namespaces, writable: true, hasDocument: true },
      error: null,
    }),
    subscribe: () => () => {},
    ensure: async () => {},
  }
}

function leaves(dictionary, prefix = '', result = new Map()) {
  for (const [key, value] of Object.entries(dictionary)) {
    const path = prefix ? prefix + '.' + key : key
    if (value !== null && typeof value === 'object' && !Array.isArray(value))
      leaves(value, path, result)
    else result.set(path, value)
  }
  return result
}

test('built bundle keeps a single injection point registering the package', () => {
  const { factories, metas } = loadBundle()
  assert.deepEqual([...factories.keys()], ['@local/dsh-advanced-model-editor'])
  assert.equal(
    typeof factories.get('@local/dsh-advanced-model-editor'),
    'function',
  )
  // The old stylesheet metadata handoff is gone: styles mount from ctx.effect.
  assert.equal(metas.size, 0)
})

test('built bundle materializes the plugin with the expected lifecycle contract', () => {
  const { require } = loadBundle()
  const client = require('@local/dsh-advanced-model-editor')
  assert.deepEqual(client.inject, [
    'slots',
    'locale',
    'remote',
    'remote:credentials',
    'remote:llm',
    'configForms',
    'settingsSchema',
  ])
  assert.equal(client.LOCALE_NS, '@local/dsh-advanced-model-editor')
  assert.equal(typeof client.apply, 'function')
})

test('constants, utils, state, validation and locales load directly as TypeScript ESM', async () => {
  const constants = await import('../src/client/constants.ts')
  const utils = await import('../src/client/utils.ts')
  const state = await import('../src/client/state.ts')
  const validation = await import('../src/client/validation.ts')
  const localesMod = await import('../src/client/locales/index.ts')

  for (const name of [
    'SETTINGS_NS',
    'OFFICIAL_NS',
    'ACCOUNT_NS',
    'LOCALE_NS',
    'PROFILE_FIELDS',
    'THINKING_TOKEN_BUDGET_FIELDS',
    'GOOGLE_THINKING_CONFIGS',
    'ACCOUNT_FIELDS',
  ]) {
    assert.ok(name in constants, 'constants should export ' + name)
  }
  for (const name of ['parseCapacity', 'formatCapacity']) {
    assert.ok(name in utils, 'utils should export ' + name)
  }
  for (const name of [
    'initialEditorState',
    'hasUserProfile',
    'stripModelCompat',
    'discoveredModelProfile',
  ]) {
    assert.ok(name in state, 'state should export ' + name)
  }
  for (const name of [
    'validateProfile',
    'validateOfficialProfile',
    'validateAccountProfile',
    'validateRetryPolicy',
  ]) {
    assert.ok(name in validation, 'validation should export ' + name)
  }
  assert.equal(typeof localesMod.flattenDictionary, 'function')
  assert.equal(typeof localesMod.translateEnglish, 'function')
  assert.equal(typeof localesMod.zh, 'object')
  assert.equal(typeof localesMod.en, 'object')
})

test('src modules declare their focused contracts and stay free of hardcoded Chinese', () => {
  const contracts = {
    'controls/field.tsx': ['OverrideField'],
    'controls/inputs.tsx': ['TextInput', 'Select', 'ProtocolSelect'],
    'controls/modalities.tsx': ['Modalities'],
    'controls/key-value-list.tsx': ['KeyValueList'],
    'controls/compat-editor.tsx': ['CompatEditor'],
    'controls/reasoning-efforts-editor.tsx': ['ReasoningEffortsEditor'],
    'controls/retry-policy.tsx': ['RetryPolicy'],
    'compat.ts': [
      'COMPAT_FIELDS',
      'COMPAT_PROTOCOL_FIELDS',
      'compatFields',
      'compatValueConfigured',
      'filterCompatForProtocol',
    ],
    'commit.ts': ['commit', 'removeProfile', 'outcomeMessage', 'diffProfile'],
    'plan.ts': ['planSave', 'planReplace'],
    'models/discovery-dialog.tsx': ['ModelDiscoveryDialog'],
    'models/model-list.tsx': ['ModelList', 'uniqueCopyId'],
    'models/model-fields.tsx': [
      'PI_AI_MODEL_FIELDS',
      'OFFICIAL_MODEL_FIELDS',
      'ModelFields',
    ],
    'providers/provider-editor.tsx': ['ProviderEditor'],
    'providers/custom-provider.tsx': ['CreateCustomProvider'],
    'providers/builtin-provider.tsx': ['AddBuiltInProvider'],
    'providers/official-editor.tsx': ['OfficialProviderEditor'],
    'providers/account-editor.tsx': ['AccountProviderEditor'],
    'providers/deepseek-shared.tsx': ['DeepSeekProtocolFields'],
    'providers/credential-field.tsx': ['CredentialField'],
    'api.ts': ['createModelApi'],
    'settings.ts': [
      'namespaceView',
      'ensureDescribe',
      'writeOps',
      'conflictMessage',
      'objectFields',
      'unionValues',
      'dictKeys',
    ],
    'choices.ts': [
      'protocolChoices',
      'reasoningLevelChoices',
      'profileFieldChoices',
      'officialFieldChoices',
      'accountFieldChoices',
      'createDefaultReasoningEfforts',
    ],
    'i18n.tsx': ['I18nProvider', 'useI18n'],
    'page.tsx': ['AdvancedModelsPage'],
    'index.ts': ['inject', 'apply'],
    'view-styles.ts': ['VIEW_CSS'],
    'credential-status.ts': ['credentialStatus', 'mergeCredentialChecks'],
    'listing.ts': [
      'listingFollow',
      'listingStateFor',
      'onOfficialOrigin',
      'restoreDefaultOps',
    ],
  }
  for (const [file, names] of Object.entries(contracts)) {
    const text = source('src/client/' + file)
    for (const name of names) {
      const pattern = new RegExp(
        'export\\s+(?:async\\s+)?(?:function|const|class)\\s+' + name + '\\b',
      )
      assert.match(text, pattern, file + ' should export ' + name)
    }
  }
  const nonLocaleFiles = listClientFiles().filter(
    (file) => !file.startsWith('locales/'),
  )
  for (const file of nonLocaleFiles) {
    assert.doesNotMatch(source('src/client/' + file), /[\u3400-\u9fff]/, file)
  }
})

test('src modules use relative ESM imports with an acyclic dependency graph across .ts and .tsx', () => {
  const allClientFiles = listClientFiles()
  assert.ok(allClientFiles.some((file) => file.endsWith('.ts')))
  assert.ok(allClientFiles.some((file) => file.endsWith('.tsx')))
  for (const file of allClientFiles) {
    const text = source('src/client/' + file)
    assert.doesNotMatch(
      text,
      /require\('@local\/dsh-advanced-model-editor\//,
      file,
    )
  }
  // The name promises the graph is acyclic, so walk it: a cycle only shows up
  // as an import-order-dependent ReferenceError at runtime, which is exactly
  // the failure this test should catch before the bundle ships. Both .ts and
  // .tsx files are part of the same graph.
  const graph = new Map()
  for (const file of allClientFiles) {
    const base = dirname(file)
    const deps = [
      ...source('src/client/' + file).matchAll(/from\s+'(\.[^']+)'/g),
    ]
      .map((match) => posix.normalize(posix.join(base, match[1])))
      .filter((dep) => dep !== file && allClientFiles.includes(dep))
    graph.set(file, [...new Set(deps)])
  }
  const state = new Map()
  const cycles = []
  const visit = (node, stack) => {
    const seen = state.get(node)
    if (seen === 'done') return
    if (seen === 'visiting') {
      const start = stack.indexOf(node)
      if (start >= 0) cycles.push([...stack.slice(start), node].join(' -> '))
      return
    }
    state.set(node, 'visiting')
    for (const dep of graph.get(node) ?? []) visit(dep, [...stack, dep])
    state.set(node, 'done')
  }
  for (const file of allClientFiles) visit(file, [file])
  assert.deepEqual([...new Set(cycles)], [], 'import cycle')
})

test('main plugin registers locale dictionaries and the row config slot', () => {
  const dom = installDocumentStub()
  try {
    const stateful = createStatefulReact()
    const { require } = loadBundle(stateful.react)
    const client = require('@local/dsh-advanced-model-editor')
    let dictionaries
    const injected = []
    const registered = []
    const cleanups = []
    let servedNamespaces
    const ctx = {
      effect: (effect) => {
        const cleanup = effect()
        if (typeof cleanup === 'function') cleanups.push(cleanup)
        return cleanup
      },
      remote: { $on: () => () => {} },
      on: () => () => {},
      get: () => undefined,
      configForms: {
        describe: () => makeDescribe([]),
        get: () => ({ mutate: async () => true }),
        whileServed: (namespaces, register) => {
          servedNamespaces = namespaces
          return register(new Set(namespaces))
        },
      },
      settingsSchema: {
        rehydrate: (value) => value,
        nodeAtPath: () => undefined,
      },
      locale: {
        register: (ns, next) => {
          dictionaries = { ns, next }
          return () => {}
        },
        bind: () => (key) => key,
        subscribe: () => () => {},
      },
      slots: {
        inject: (name, callback) => {
          injected.push({ name, callback })
          return () => {}
        },
        register: (options, component) => {
          registered.push({ options, component })
          return () => {}
        },
      },
    }
    client.apply(ctx, {})
    assert.ok(dictionaries)
    assert.equal(dictionaries.ns, '@local/dsh-advanced-model-editor')
    assert.equal(dictionaries.next.zh.nav, '模型高级配置')
    assert.equal(dictionaries.next.en.nav, 'Advanced Model Configuration')
    // The page is the component row's inline configuration page: the Plugins
    // page opens it from the bundle's `model-advanced` row.
    assert.deepEqual(
      injected.map((entry) => entry.name),
      ['plugins.row.config'],
    )
    assert.equal(
      injected.some((entry) => entry.name.includes('settings.section')),
      false,
    )
    assert.equal(
      injected.some((entry) => entry.name === 'plugins.bundle.config'),
      false,
    )
    for (const entry of injected) entry.callback()
    assert.equal(registered.length, 1)
    const { options, component } = registered[0]
    assert.equal(options.name, 'plugins.row.config')
    assert.equal(options.key, '@local/dsh-advanced-model-editor#model-advanced')
    assert.equal(client.ROW_CONFIG_KEY, options.key)
    assert.equal(options.locale, '@local/dsh-advanced-model-editor')
    assert.equal(typeof options.inject, 'function')
    assert.equal(typeof options.inject().notify, 'function')
    assert.equal(typeof component, 'function')
    assert.deepEqual(
      [...servedNamespaces],
      ['llm-pi-ai', 'llm-deepseek', 'llm-deepseek-account'],
    )
    // `summary` is the one-line description the row shows before it is opened.
    const summary = stateful.renderWithHooks(component, {
      t: locales.translateEnglish,
      view: 'summary',
    })
    assert.equal(summary.type, 'span')
    assert.deepEqual(summary.children, [locales.en.page.summary])
    // `page` (and an omitted view) renders the full editor page.
    let pageNode = stateful.renderWithHooks(component, {
      t: locales.translateEnglish,
      view: 'page',
    })
    let reachedPage = false
    for (let hop = 0; hop < 20; hop += 1) {
      if (pageNode == null || typeof pageNode !== 'object') break
      if (
        typeof pageNode.type === 'function' &&
        pageNode.type.name === 'AdvancedModelsPage'
      ) {
        reachedPage = true
        break
      }
      if (typeof pageNode.type === 'function') {
        pageNode = stateful.renderWithHooks(pageNode.type, pageNode.props)
      } else {
        pageNode = pageNode.props?.children ?? null
      }
    }
    assert.equal(reachedPage, true)
    // The style element is mounted from ctx.effect and its cleanup removes it.
    const styles = dom.styles()
    assert.equal(styles.length, 1)
    const style = styles[0]
    assert.equal(style.dataset.plugin, '@local/dsh-advanced-model-editor')
    assert.match(style.textContent, /\.dsh-ma-root/)
    for (const cleanup of cleanups) cleanup()
    assert.equal(style.removed, true)
    assert.equal(dom.styles().length, 0)
  } finally {
    dom.restore()
  }
})

test('page becomes ready when only a single LLM namespace is served', async () => {
  for (const scenario of [
    {
      servedNs: 'llm-pi-ai',
      namespaces: [{ ns: 'llm-pi-ai', schema: {}, value: {}, revision: 1 }],
    },
    {
      servedNs: 'llm-deepseek',
      namespaces: [{ ns: 'llm-deepseek', schema: {}, value: {}, revision: 1 }],
    },
    {
      servedNs: 'llm-deepseek-account',
      namespaces: [
        { ns: 'llm-deepseek-account', schema: {}, value: {}, revision: 1 },
      ],
    },
  ]) {
    const dom = installDocumentStub()
    try {
      const { react, renderWithHooks, flushEffects } = createStatefulReact()
      const { require } = loadBundle(react)
      const client = require('@local/dsh-advanced-model-editor')
      let providerListCalls = 0
      const registered = []
      const injected = []
      const describe = makeDescribe(scenario.namespaces)
      const ctx = {
        effect: (effect) => effect(),
        remote: {
          $on: () => () => {},
          llm: {
            listProviders: async () => {
              providerListCalls += 1
              return { ok: true, value: [] }
            },
            listConfigurableProviders: async () => ({ ok: true, value: [] }),
            discoverModels: async () => ({ ok: true, value: [] }),
          },
          credentials: {
            describe: async () => ({ ok: true, value: {} }),
            set: async () => ({ ok: true, value: undefined }),
            unset: async () => ({ ok: true, value: undefined }),
          },
        },
        on: () => () => {},
        get: () => undefined,
        configForms: {
          describe: () => describe,
          get: () => ({ mutate: async () => true }),
          whileServed: (_namespaces, register) =>
            register(new Set([scenario.servedNs])),
        },
        settingsSchema: {
          rehydrate: (value) => value,
          nodeAtPath: () => undefined,
        },
        locale: {
          register: () => () => {},
          bind: () => (key) => key,
          subscribe: () => () => {},
        },
        slots: {
          inject: (name, callback) => injected.push({ name, callback }),
          register: (options, component) => {
            registered.push({ options, component })
            return () => {}
          },
        },
      }
      client.apply(ctx, {})
      for (const entry of injected) entry.callback()
      const rowConfig = registered.find(
        (entry) => entry.options.name === 'plugins.row.config',
      )
      assert.ok(
        rowConfig,
        'row config should register for ' + scenario.servedNs,
      )

      let node = renderWithHooks(rowConfig.component, {
        t: locales.translateEnglish,
      })
      let reachedPage = false
      for (let hop = 0; hop < 20; hop += 1) {
        if (node == null || typeof node !== 'object') break
        if (
          typeof node.type === 'function' &&
          node.type.name === 'AdvancedModelsPage'
        ) {
          reachedPage = true
          break
        }
        if (typeof node.type === 'function') {
          node = renderWithHooks(node.type, node.props)
        } else {
          node = node.props?.children ?? null
        }
      }
      assert.equal(reachedPage, true)
      const initial = renderWithHooks(node.type, node.props)
      assert.ok(initial)
      flushEffects()
      await new Promise((resolve) => setTimeout(resolve, 0))
      const settled = renderWithHooks(node.type, node.props)
      const nodes = collectVnodes(settled)
      const hasComponent = (name) =>
        nodes.some(
          (entry) =>
            typeof entry.type === 'function' && entry.type.name === name,
        )
      assert.equal(
        nodes.some((entry) => entry.type?.name === 'SkeletonList'),
        false,
      )
      if (scenario.servedNs === 'llm-pi-ai') {
        assert.equal(hasComponent('EmptyState'), true)
        assert.equal(hasComponent('OfficialProviderEditor'), false)
        assert.equal(providerListCalls, 1)
      } else if (scenario.servedNs === 'llm-deepseek') {
        assert.equal(hasComponent('OfficialProviderEditor'), true)
        assert.equal(hasComponent('AccountProviderEditor'), false)
        assert.equal(providerListCalls, 0)
      } else {
        assert.equal(hasComponent('AccountProviderEditor'), true)
        assert.equal(hasComponent('OfficialProviderEditor'), false)
        assert.equal(providerListCalls, 0)
      }
    } finally {
      dom.restore()
    }
  }
})

test('host half is a no-op plugin node with an empty inject list', () => {
  const text = source('src/index.ts')
  assert.match(text, /export const inject: readonly string\[\] = \[\]/)
  assert.match(text, /export function apply\(/)
  assert.match(text, /from '@deepseek-ai\/cordis'/)
})

test('zh and en dictionaries expose identical leaf paths with no CJK in English', () => {
  const zh = leaves(locales.zh)
  const en = leaves(locales.en)
  assert.deepEqual([...zh.keys()].sort(), [...en.keys()].sort())
  for (const [path, value] of zh) {
    assert.equal(typeof value, 'string', 'zh ' + path)
    assert.equal(typeof en.get(path), 'string', 'en ' + path)
    assert.ok(value.trim().length > 0, 'zh ' + path + ' empty')
    assert.ok(en.get(path).trim().length > 0, 'en ' + path + ' empty')
    assert.doesNotMatch(
      String(en.get(path)),
      /[\u3400-\u9fff]/,
      'en ' + path + ' leaks CJK',
    )
  }
})

test('client sources contain no literal colours, heavy weights, or primitives import', () => {
  for (const file of listClientFiles()) {
    const text = source('src/client/' + file)
    assert.doesNotMatch(
      text,
      /#[0-9a-fA-F]{3,8}\b/,
      file + ' hard-codes a hex colour',
    )
    assert.doesNotMatch(
      text,
      /\brgba?\(|\bhsla?\(/i,
      file + ' hard-codes a colour function',
    )
    assert.doesNotMatch(
      text,
      /font(?:-weight\s*:|Weight\s*:)\s*(?:600|700)\b/,
      file + ' hard-codes a heavy font weight',
    )
    assert.doesNotMatch(
      text,
      /@deepseek-ai\/dsh-client-ui-primitives/,
      file + ' imports the primitives package',
    )
  }
})

test('built lib/client.js only requires whitelisted platform modules', () => {
  const artifact = source(BUNDLE)
  const requested = new Set(
    [...artifact.matchAll(/\brequire\(\s*(['"])([^'"]+)\1\s*\)/g)].map(
      (match) => match[2],
    ),
  )
  assert.ok(requested.size > 0, 'bundle requires nothing at all')
  const unknown = [...requested].filter(
    (specifier) => !PLATFORM_MODULES.includes(specifier),
  )
  assert.deepEqual(
    unknown,
    [],
    'bundle requires a module outside PLATFORM_MODULES',
  )
  assert.deepEqual([...requested].sort(), [
    'react',
    'react-dom',
    'react/jsx-runtime',
  ])
})

test('dist packaging workflow copies runtime JS plus the display metadata', () => {
  const workflow = source('.github/workflows/dist.yml')
  // Verifies that only lib/index.js, lib/client.js and its map are copied
  assert.match(
    workflow,
    /cp lib\/index\.js lib\/client\.js lib\/client\.js\.map \.dist\/lib\//,
  )
  assert.doesNotMatch(workflow, /cp -r lib\/\* \.dist\/lib\//)
  // The localized name and the icon are what make the installed plugin read as
  // 模型高级配置 rather than its package name, so the dist package ships both.
  assert.match(workflow, /cp -r locale \.dist\/locale/)
  assert.match(workflow, /cp [^\n]*icon\.svg[^\n]* \.dist\//)
  assert.match(workflow, /"\.\/locale\/\*\.json": "\.\/locale\/\*\.json"/)
  assert.match(workflow, /"\.\/icon": "\.\/icon\.svg"/)
  assert.match(workflow, /files: \["lib", "locale", "icon\.svg"/)
  // CI and the package's own engines both promise Node 24 or newer.
  assert.match(workflow, /node-version: 26/)
  // Verifies that no .gitignore is written to .dist
  assert.doesNotMatch(workflow, /\.dist\/\.gitignore/)
  // Verifies that dist package.json does not declare types
  assert.doesNotMatch(workflow, /types:\s*pkg\.types/)
})

test('the official editor states its listing posture and offers the way back', () => {
  const editor = source('src/client/providers/official-editor.tsx')
  // The banner is driven by one classifier, never by an ad-hoc comparison in
  // the component.
  assert.match(
    editor,
    /listingStateFor\(namespace, draft\.baseURL, builtInCatalog\)/,
  )
  assert.match(editor, /t\('listing\.' \+ listing\)/)
  // Restoring is the same ordered commit the form uses, so the conflict and
  // credential-failure rules cannot drift between the two paths.
  assert.match(editor, /ops: restoreDefaultOps\(\[\]\)/)
  assert.match(editor, /outcomeMessage\(outcome, t\)/)
  // The listing copy exists in both dictionaries under the same keys.
  for (const key of ['following', 'customized', 'not-applicable', 'restore']) {
    assert.ok(
      locales.en.listing[key] !== undefined,
      'en.listing.' + key + ' missing',
    )
    assert.ok(
      locales.zh.listing[key] !== undefined,
      'zh.listing.' + key + ' missing',
    )
  }
})

test('a protocol with no compat type renders no compat card', () => {
  // A protocol whose compat field list is empty has nothing to offer.
  // Rendering an empty card would still promise switches the adapter never
  // sends, which is the failure mode this card was rewritten to stop.
  const editor = source('src/client/controls/compat-editor.tsx')
  assert.match(editor, /if \(fields\.length === 0\) return null/)
  // The hook must run before that return: a component whose first hook is
  // conditional changes hook order between renders.
  assert.ok(
    editor.indexOf('useState(defaultOpen)') <
      editor.indexOf('fields.length === 0'),
  )
})

test('package manifest matches the DSH 0.4.0-rc.1 plugin contract', () => {
  const manifest = JSON.parse(source('package.json'))
  assert.equal(manifest.engines.dsh, '^0.4.0-rc.1')
  assert.equal(manifest.engines.node, '^24.22.3 || >=26.13.1')
  assert.equal(manifest.dsh?.manifestVersion, 1)
  assert.equal(manifest.icon, 'icon.svg')
  assert.equal(manifest.dsh?.client?.external, undefined)
  assert.equal(manifest.peerDependencies['@deepseek-ai/dsh'], '^0.4.0-rc.1')
  for (const deps of [
    manifest.dependencies,
    manifest.peerDependencies,
    manifest.devDependencies,
    manifest.optionalDependencies,
  ]) {
    if (deps === undefined) continue
    assert.equal(
      Object.keys(deps).some((name) =>
        name.includes('dsh-client-ui-primitives'),
      ),
      false,
      'primitives dependency must be gone',
    )
  }
  for (const name of ['en', 'zh']) {
    const dictionary = JSON.parse(source('locale/' + name + '.json'))
    assert.equal(typeof dictionary.meta?.detail, 'string')
    assert.ok(dictionary.meta.detail.length > 0)
  }
  const icon = source('icon.svg')
  assert.match(icon, /width="36"/)
  assert.match(icon, /height="36"/)
  assert.match(icon, /viewBox="0 0 36 36"/)
  assert.match(icon, /role="img"/)
})

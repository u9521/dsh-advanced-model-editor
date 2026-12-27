# dsh-advanced-model-editor

A DeepSeek Harness WebUI plugin that adds an **Advanced Model Configuration** page through
the Plugin Manager's `plugins.row.config` slot — the component row's inline configuration
page, key `@local/dsh-advanced-model-editor#model-advanced`. It manages LLM provider profiles across
the settings namespaces — the custom provider namespace (`llm-pi-ai`), the official
provider namespace (`llm-deepseek`) and basic support for `llm-deepseek-account` —
including built-in and custom providers, model lists,
reasoning/thinking options, headers, retry policy and more, with the same validation
and conflict rules as the official settings UI.

Reads and writes ride DSH's shared settings services (`ctx.configForms` /
`ctx.settingsSchema`), so this page and the official Models page share one document
mirror and one revision queue instead of racing each other. The entry is mounted on the
bundle row's inline configuration page in the Plugins page, and it shows the provider facts DSH
directory reports — the endpoint a profile inherits (`defaultBaseURL` / `baseURLEnv`),
the route's own authentication (`nativeAuth`, including OAuth) and any catalog
diagnostic — so a keyless route no longer reads as a missing credential.

The official DeepSeek card also shows how its catalog relates to the service's
model listing: whether the route still follows `GET /models`, whether an edited
catalog replaced it, or whether the endpoint is not the official one at all — with
a **Restore defaults** action that clears the override and resumes the listing.

Routes can speak OpenAI Completions, OpenAI Responses, Anthropic Messages or the
Gemini API. The persona editor narrows itself to what each protocol accepts: Gemini
routes offer only the four reasoning levels its implementation recognizes, take
their effort values from the same fixed vocabulary, and show no compatibility
switch at all — pi-ai gives that protocol no compat type, so a switch set on it
would be skipped or refused. Google-compatible routes also expose
`thinkingConfig` and `requiresToolCallId` compatibility switches.

## Requirements

- **DSH** `^0.4.0-rc.1` — only the current release is supported. There is no
  backward-compatibility layer for older DSH versions.
- **Node.js** `^24.22.3 || >=26.13.1`, the version DSH itself now requires.

---

## Quick Install (Recommended / One-Line)

Install directly from the GitHub `dist` branch (pre-built by CI, no manual clone or compilation required):

```sh
dsh plugin --profile web add github:u9521/dsh-advanced-model-editor#dist
```

Then **restart web** (`dsh web`) and **hard-refresh** your browser (Cmd+Shift+R). Open the plugin's bundle on the **Plugins** page, then its `model-advanced` component row's inline configuration page, to enter **Advanced Model Configuration** via `plugins.row.config` (key `@local/dsh-advanced-model-editor#model-advanced`).

### Upgrade (Remote Install)

Use the `dsh plugin update` command to pull the latest dist release:

```sh
# upgrade to the latest dist release
dsh plugin --profile web update @local/dsh-advanced-model-editor

# or re-add the dist branch
dsh plugin --profile web add github:u9521/dsh-advanced-model-editor#dist
```

Then **restart web** and **hard-refresh** your browser.

---

## Local Development & Manual Build

### Prerequisites

- **pnpm installed** — `npx get-pnpm` (see https://pnpm.io/installation; alternatives:
  `corepack enable` or `npm install -g pnpm`). Required both for building and because
  `dsh plugin --profile web add` forwards to pnpm internally.
- **Node.js** `^24.22.3 || >=26.13.1`.

### 1. Clone

Clone the repository into the recommended location:

```sh
git clone https://github.com/u9521/dsh-advanced-model-editor.git ~/.dsh/plugins/dsh-advanced-model-editor
cd ~/.dsh/plugins/dsh-advanced-model-editor
```

### 2. Build

The build output (`lib/`) is not committed to the source branch — build it yourself for local development:

```sh
pnpm install
pnpm run build
```

`pnpm run build` runs `tsc` (type check + emit `lib/types/`) and `tsdown` (bundle
`lib/index.js` + `lib/client.js`) with the project's own dependencies — no DSH source
checkout is needed. The browser half is a self-contained closure factory for the DSH
client module table; the whole platform-module contract lives in `tsdown.config.mjs`.

Verify the build with:

```sh
pnpm test
```

### 3. Local Install

```sh
dsh plugin --profile web add ~/.dsh/plugins/dsh-advanced-model-editor
```

Then **restart web** (`dsh web`) and **hard-refresh** the browser (Cmd+Shift+R).

---

## Development & Maintenance Commands

| Command | Description |
| :--- | :--- |
| `pnpm run build` | Full build (runs `tsc` type check + generates `lib/` bundles) |
| `pnpm run check` | Type check only (`tsc --noEmit`) without emitting files |
| `pnpm test` | Full build, then run the test suite (`node --test`) |
| `pnpm run lint` | ESLint, type check, and Prettier check in one pass (CI gate) |
| `pnpm run lint:fix` | Apply ESLint fixes, then rewrite the files with Prettier |
| `pnpm run fmt` | Format source and config files with Prettier |
| `pnpm run fmt:check` | Check code formatting compliance |

---

## Local Source Upgrade

When installed locally, the plugin is linked via `link:` into the profile. Upgrading local sources only requires **pulling the latest commit and rebuilding** — no need to re-run `dsh plugin add`:

```sh
cd ~/.dsh/plugins/dsh-advanced-model-editor
git pull
pnpm run build
```

*(If dependencies changed, run `pnpm install` before building)*

Then **restart web** (`dsh web`) and **hard-refresh** the browser (Cmd+Shift+R).

---

## Uninstall

Whether installed from GitHub or linked from local sources, uninstall with:

```sh
dsh plugin --profile web remove @local/dsh-advanced-model-editor
```

Restart web and hard-refresh the browser afterwards. If local sources are no longer needed, you can delete the cloned directory:

```sh
rm -rf ~/.dsh/plugins/dsh-advanced-model-editor
```

---

## License

[MIT](LICENSE)

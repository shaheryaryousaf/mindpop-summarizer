# MindPop – Summaries that pop where you read

MindPop is a **Chrome extension (Manifest V3)** that summarizes the page you are reading using **OpenAI’s Chat Completions API**. A floating control on each page extracts readable text locally, sends it to a background service worker, and shows the summary in an on-page popup. Your **OpenAI API key is entered in the extension UI** and stored in **Chrome sync storage**—there is **no server** and **no `.env` file** used when the extension runs in the browser.

---

## Suggested GitHub description (copy-paste)

Use this in the GitHub repository **About** description field (under 350 characters):

> Chrome extension (MV3) that summarizes any webpage with OpenAI. Floating UI on each tab; API key saved in Chrome sync. Vanilla JS, no build step.

Shorter one-liner:

> AI webpage summaries in Chrome—OpenAI-powered, Manifest V3, keys stored locally in sync storage.

---

## What this app is

- A **browser extension** for **Google Chrome** (and other Chromium browsers that support unpacked extensions the same way).
- It adds a **floating sparkles icon** on web pages. Clicking it **extracts text** from the DOM, **calls OpenAI** from the **background service worker**, and displays a **bullet-style summary** overlay.
- A **toolbar popup** (`popup.html`) is the **settings** screen: save, test, or clear your OpenAI API key.

---

## How it works (architecture)

1. **Content script** (`contentScript.js`, injected on `<all_urls>` via `manifest.json`):
   - Injects the floating button and summary UI into the page.
   - On click: runs **text extraction** (article/main selectors, then largest paragraph, then body fallback), enforces a minimum length, then sends a message to the background script.

2. **Background service worker** (`background.js`):
   - Listens for messages with `action: 'summarize'`.
   - Reads the API key from `chrome.storage.sync` (key: `openaiApiKey`).
   - Calls `https://api.openai.com/v1/chat/completions` with `fetch`.
   - Primary model is **`gpt-5`** in code; on model-related errors or empty content it may fall back to **`gpt-4o-mini`**, then **`gpt-3.5-turbo`** with adjusted parameters.

3. **Popup** (`popup.html` + `popup.js`):
   - Persists the key with `chrome.storage.sync.set({ openaiApiKey })`.
   - Validates that the key starts with `sk-`.

4. **Styling** (`styles.css`): Injected with the content script for the floating UI; popup has its own inline styles in `popup.html`.

```mermaid
flowchart LR
  subgraph page[Web page]
    CS[contentScript.js]
  end
  subgraph chrome[Chrome extension]
    BG[background.js service worker]
    POP[popup settings]
    SYNC[(chrome.storage.sync)]
  end
  API[OpenAI Chat Completions API]
  CS -->|runtime.sendMessage summarize| BG
  POP -->|save key| SYNC
  BG -->|read key| SYNC
  BG -->|HTTPS POST| API
  BG -->|summary| CS
```

---

## Environment variables and `.env`

| Topic | Detail |
|--------|--------|
| **Runtime** | The extension **does not read `.env`**. There is no Node process in production use. |
| **Secrets** | Set your **OpenAI API key** in the extension **popup** (toolbar icon). It is stored under the sync key **`openaiApiKey`**. |
| **Optional** | If you later add Node scripts, tests, or a build pipeline, you might use **`OPENAI_API_KEY`** in a **`.env`** file locally. That file is **gitignored**; never commit real keys. |

There is **no** required `.env` file to run MindPop as an unpacked extension today.

---

## Tech stack

| Layer | Technology |
|--------|------------|
| Platform | Chrome **Manifest V3** |
| Languages | **JavaScript** (ES classes), **HTML**, **CSS** |
| APIs | **Chrome Extensions API** (`storage`, `scripting`, `activeTab`, `runtime` messaging) |
| AI | **OpenAI Chat Completions** (`fetch` from the service worker) |
| Build | **None**—load the folder as **Load unpacked** (see below) |
| Package metadata | `package.json` (scripts are placeholders; **no npm dependencies** in this repo) |

Configuration constants also appear in `config.js` (for reference / optional `window.MINDPOP_CONFIG`) and are **duplicated** in `background.js` for the service worker context.

---

## Permissions (`manifest.json`)

- **`activeTab`** – interact with the current tab as needed for the extension action.
- **`storage`** – save and read the API key in sync storage.
- **`scripting`** – extension scripting capabilities as declared.
- **`host_permissions`: `https://api.openai.com/*`** – call OpenAI from the service worker.

---

## Quick start

### Prerequisites

- **Google Chrome** (or compatible Chromium browser).
- An **OpenAI API key** from [OpenAI API keys](https://platform.openai.com/api-keys).

### Install (unpacked)

1. Clone or download this repository.
2. Open `chrome://extensions/`.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the **`mindpop`** project folder (the one containing `manifest.json`).

### Configure

1. Click the **MindPop** icon in the toolbar to open **settings**.
2. Paste your API key (must start with `sk-`), then **Save**.
3. Use **Test connection** if available in your build.
4. Open any article-like page, click the **floating icon**, and wait for the summary.

### Optional: `npm`

```bash
npm install   # only if you add dependencies later; currently none
```

`package.json` includes placeholder `test`, `build`, and `lint` scripts.

---

## Project structure

```
mindpop/
├── manifest.json       # MV3 manifest, permissions, content scripts, background
├── background.js       # Service worker: OpenAI calls, message handler
├── contentScript.js    # Floating UI, text extraction, messaging
├── popup.html          # Settings UI
├── popup.js            # Save / test / clear API key
├── styles.css          # Content-script UI styles
├── config.js           # Shared default constants (not imported by MV3 worker by default)
├── package.json        # Metadata and placeholder scripts
├── icons/              # icon16.svg, icon48.svg, icon128.svg
├── test-page.html      # Local HTML sample for manual testing (optional)
└── README.md
```

**Note:** `manifest.json` references **`icons/icon16.png`**, **`icon48.png`**, and **`icon128.png`**. The repository currently includes **SVG** icons under `icons/`. For Chrome to show toolbar icons correctly, either **add PNG files** at those paths or **update `manifest.json`** to point at assets Chrome accepts for your target sizes.

---

## Configuration (models and limits)

Editable in **`background.js`** (service worker):

- **`OPENAI.MODEL`** – default `gpt-5`.
- **`OPENAI.MAX_COMPLETION_TOKENS`** – completion length cap for the primary request.
- **`OPENAI.TEMPERATURE`** – sampling temperature.
- **`OPENAI.API_URL`** – `https://api.openai.com/v1/chat/completions`.

`config.js` holds similar defaults for **`TEXT`** length hints and **`UI`** dimensions; the content script may use its own limits—check `contentScript.js` for truncation behavior.

---

## Security and privacy

- The **API key** lives in **Chrome sync storage** on Google’s side, scoped to the extension, not in repo files.
- **Page text** is sent to **OpenAI** over HTTPS when you request a summary; review [OpenAI’s policies](https://openai.com/policies) for data handling.
- **No separate backend** is included in this project.

---

## Troubleshooting

| Issue | What to try |
|--------|-------------|
| No summary / “API key not configured” | Open the popup and save a valid `sk-` key. |
| “No readable content” | Page may be too short or mostly non-text; try another page or wait for full load. |
| Model errors | Code may fall back to `gpt-4o-mini` / `gpt-3.5-turbo`; ensure your key has access and billing. |
| Icons missing | Align `manifest.json` icon paths with real **PNG** (or supported) files. |
| Stale code | On `chrome://extensions/`, click **Reload** for MindPop. |

Use **DevTools** → **Console** on the page (content script) and **Service Worker** “Inspect” for `background.js` logs.

---

## Contributing

1. Fork the repository.
2. Create a branch for your change.
3. Test with **Load unpacked** and real pages.
4. Open a pull request with a short description of behavior and risk.

---

## License

This project is marked as **MIT** in `package.json`. Add a **`LICENSE`** file in the repo when you publish if you want the standard GitHub license display.

---

**MindPop** — short summaries where you already read.

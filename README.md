<div align="center">

<img src="public/icon/96.png" alt="" width="96" />

# Prisonsnuggle

**Quality-of-life features for [PrisonStruggle](https://prisonstruggle.com) and [JailStruggle](https://jailstruggle.com), right on the game's own pages.**

[![Build](https://img.shields.io/github/actions/workflow/status/SCP766/PS-WXT/ci.yml?branch=main&label=build)](https://github.com/SCP766/PS-WXT/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/SCP766/PS-WXT)](https://github.com/SCP766/PS-WXT/releases/latest)
[![Mozilla Add-on](https://img.shields.io/amo/v/prisonsnuggle)](https://addons.mozilla.org/en-US/firefox/addon/prisonsnuggle/)
[![Downloads](https://img.shields.io/github/downloads/SCP766/PS-WXT/total)](https://github.com/SCP766/PS-WXT/releases)
[![Last commit](https://img.shields.io/github/last-commit/SCP766/PS-WXT)](https://github.com/SCP766/PS-WXT/commits/main)
[![Issues](https://img.shields.io/github/issues/SCP766/PS-WXT)](https://github.com/SCP766/PS-WXT/issues)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)](#contributing)

[![Chrome](https://img.shields.io/badge/Chrome-Manifest_V3-4285F4?logo=googlechrome&logoColor=white)](#install)
[![Firefox](https://img.shields.io/badge/Firefox-140%2B-FF7139?logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/en-US/firefox/addon/prisonsnuggle/)
[![WXT](https://img.shields.io/badge/WXT-0.21-67D55E?logo=wxt&logoColor=white)](https://wxt.dev)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Tested with Vitest](https://img.shields.io/badge/tested_with-Vitest-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev)

[Features](#features) · [Install](#install) · [Privacy](#privacy) · [Development](#development) · [Contributing](#contributing)

[Report a bug](https://github.com/SCP766/PS-WXT/issues/new) · [Request a feature](https://github.com/SCP766/PS-WXT/issues/new)

<br />

<img src="docs/images/popup.png" alt="The popup, with a switch for each feature. The two features now built into the game are greyed out" width="275" />

<br />
<br />

<img src="docs/images/clues.png" alt="The Shady Hints settings page, listing clues with their answer, cost and location" width="760" />

</div>

## Features

Switch them on from the popup. Changes apply right away, with no refresh.

|     | Feature | Where | What it does |
| :-: | --- | --- | --- |
| 🔍 | **Shady Hints** | `buydrugs.php` | Shows the answer under each drug clue. Comes with 119 clues, and you can add, edit, import and export your own. |
| 🧮 | **PMC Calc** | `inventory.php` | Pick how many of each item to sell and see the total awake and points, at your own rate. |
| 📋 | **Enemy Sorting** | `peeps.php` | Sort your enemy list by any column, mark targets to keep them on top, and hide the ones you can't attack. |

**Retired:** Boss Quick Travel and Bossfight Invite Manager, because the game now
has both built in. Their switches stay in the popup, locked off. The players you
saved are still listed in the settings, with their IDs, so you can add them to a
Guest List in the game.

## Install

<details open>
<summary><b>Chrome, Edge, Brave and other Chromium browsers</b></summary>

1. Download the Chrome zip from the [latest release](https://github.com/SCP766/PS-WXT/releases/latest)
   and extract it to a folder you'll keep.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose that folder.

</details>

<details open>
<summary><b>Firefox 140 or later</b></summary>

Install it from [Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/prisonsnuggle/). Updates
arrive through Firefox once Mozilla has the new version.

</details>

After installing or updating, reload any game tabs that were already open.

## Privacy

Your clues, saved players and settings stay in your browser. The extension has
no server and no tracking. It only runs on the game pages listed above, and
storage is the only permission it asks for.

## Development

You need [Node.js](https://nodejs.org) 22 or later.

```bash
git clone https://github.com/SCP766/PS-WXT.git
cd PS-WXT
npm install
npm run dev
```

Then load `.output/chrome-mv3-dev` as an unpacked extension. It reloads as you
edit. To have the browser open by itself, run `npm install --no-save web-ext`.

| Command | What it does |
| --- | --- |
| `npm run dev` / `dev:firefox` | Development build that reloads on change |
| `npm run build` / `build:firefox` | Production build in `.output/` |
| `npm run zip` / `zip:firefox` | Production build, zipped for a release |
| `npm test` | Runs the tests |
| `npm run test:e2e` | Builds the extension and tests it in Chromium (first run `npx playwright install chromium`) |
| `npm run compile` | Checks the types |

To rebuild a Firefox release exactly, use Node.js 22 or later. Run
`npm ci`, then `npm run zip:firefox`. The result is
`.output/prisonsnuggle-<version>-firefox.zip`.

Built with [WXT](https://wxt.dev), [React 19](https://react.dev),
[TypeScript](https://www.typescriptlang.org),
[Tailwind CSS 4](https://tailwindcss.com) and [Vitest](https://vitest.dev).

### Project structure

```
PS-WXT/
├── entrypoints/          # What the browser loads: content scripts, popup, options page
├── src/
│   ├── components/       # Shared UI (PSButton, PSTable, PSFeatureToggle…)
│   ├── features/         # One folder per feature
│   ├── pages/            # Popup and options pages
│   ├── types/            # Shared types
│   └── utility/          # Storage, page matching, runWhileEnabled
├── tests/                # Vitest tests
├── e2e/                  # Playwright tests of the built extension, on mock game pages
├── docs/                 # Patch notes and images
├── assets/               # Images bundled into the pages
└── public/               # Files copied as they are: icons and font
```

## Contributing

Pull requests are welcome. A feature lives in `src/features/<name>/`:

```
src/features/<name>/
├── constants.ts          # Storage keys
├── content-scripts/      # What it does to the game page
├── utility/              # Storage and helpers
└── pages/                # Popup switch and optional settings page
```

- **Start from `runWhileEnabled(storageKey, enable)`.** The content script exports `setup()`, which calls it. `enable` changes the page and returns a function that undoes every change, so switching off works without a refresh.
- **Never put raw HTML on the page.** Anything from the game or an imported file goes through `sanitizeUserHtml` or is escaped first.
- **Store data with the shared `storage` utility**, not `localStorage`.
- **Give functions explicit return types**, and leave no `console.log` behind.
- **Add a test**, and check that `npm test` and `npm run compile` pass. GitHub runs them on every pull request, along with both builds and the browser tests.

Branch from `main` (`git checkout -b feat/my-feature`), then open a pull
request. Releases are listed in the [changelog](CHANGELOG.md).

## Credits

- **nickka[45]**, also known as SCP766: author and developer
- **kobiadler** and **SmoothFacts**: clue contributors

## License

[GPL-3.0](LICENSE). This is a fan project and isn't affiliated with PrisonStruggle or JailStruggle.

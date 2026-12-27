<div align="center">

<img src="public/icon/96.png" alt="" width="96" />

# Prisonsnuggle

**Quality-of-life features for [PrisonStruggle](https://prisonstruggle.com) and [JailStruggle](https://jailstruggle.com), right on the game's own pages.**

[![Release](https://img.shields.io/github/v/release/SCP766/PS-WXT?style=flat-square&color=96926f&labelColor=434234)](https://github.com/SCP766/PS-WXT/releases/latest)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-96926f?style=flat-square&labelColor=434234)](LICENSE)
![Chrome](https://img.shields.io/badge/Chrome-Manifest_V3-96926f?style=flat-square&labelColor=434234&logo=googlechrome&logoColor=white)
![Firefox](https://img.shields.io/badge/Firefox-140%2B-96926f?style=flat-square&labelColor=434234&logo=firefoxbrowser&logoColor=white)

[Features](#features) · [Install](#install) · [Privacy](#privacy) · [Development](#development) · [Contributing](#contributing)

<br />

<img src="docs/images/popup.png" alt="The popup, with a switch for each of the five features" width="275" />

<br />
<br />

<img src="docs/images/clues.png" alt="The Shady Hints settings page, listing clues with their answer, cost and location" width="760" />

</div>

## Features

Switch each one on from the popup. Changes apply right away, with no refresh.

|     | Feature | Where | What it does |
| :-: | --- | --- | --- |
| 🔍 | **Shady Hints** | `buydrugs.php` | Shows the answer under each drug clue. Comes with 119 clues, and you can add, edit, import and export your own. |
| 🧮 | **PMC Calc** | `inventory.php` | Pick how many of each item to sell and see the total awake and points, at your own rate. |
| 📋 | **Enemy Sorting** | `peeps.php` | Sort your enemy list by any column, and hide the players you can't attack. |
| ⚔️ | **Bossfight Invite Manager** | `boss.php` | Save players as you invite them, then invite your regular crew in one click. Favourites stay on top. |
| 🚌 | **Boss Quick Travel** | `boss.php` | Turns the Police Bus link into instant travel to the boss's prison. |

## Install

Download the zip for your browser from the [latest release](https://github.com/SCP766/PS-WXT/releases/latest).

<details open>
<summary><b>Chrome, Edge, Brave and other Chromium browsers</b></summary>

1. Extract the Chrome zip to a folder you'll keep.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose that folder.

</details>

<details>
<summary><b>Firefox 140 or later</b></summary>

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on** and choose the Firefox zip.

Firefox removes temporary add-ons when it closes, so repeat this after a restart.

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
| `npm run compile` | Checks the types |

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
- **Add a test**, and check that `npm test` and `npm run compile` pass.

Branch from `main` (`git checkout -b feat/my-feature`), then open a pull
request. Releases are listed in the [changelog](CHANGELOG.md).

## Credits

- **nickka[45]**, also known as SCP766: author and developer
- **kobiadler** and **SmoothFacts**: clue contributors

## License

[GPL-3.0](LICENSE). This is a fan project and isn't affiliated with PrisonStruggle or JailStruggle.

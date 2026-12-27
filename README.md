# Prisonsnuggle

A browser extension for [PrisonStruggle](https://prisonstruggle.com) and [JailStruggle](https://jailstruggle.com) that adds quality-of-life features to improve your gameplay experience.

> Built with [WXT](https://wxt.dev), React, TypeScript, and Tailwind CSS.

---

## Features

### 🔍 Shady Hints

Automatically displays answers to drug clues on `buydrugs.php`. Manage your clue database from the settings page — add, edit, delete, import and export clues.

---

### 🧮 PMC Calc

Adds a sell quantity selector and point calculator to your PMC inventory table. Configure your Point per Awake rate from the settings page.

---

### 📋 Enemy Sorting

Makes the enemy list table sortable by any column. Also adds a toggle button to hide non-attackable players.


---

### ⚔️ Bossfight Invite Manager

Adds a Save & Invite button to boss fights so you can quickly re-invite your regular crew. Manage, reorder, and favourite saved users from the settings page.


---

### 🚌 Boss Quick Travel

Replaces Police Bus links on the boss fight page with instant travel — no redirect to `bus.php` required.


---

## Installation

### From Release (recommended)

1. Download the latest `.zip` from the [Releases](https://github.com/SCP766/prisonsnuggle/releases) page.
2. In Chrome, navigate to `chrome://extensions`.
3. Enable **Developer Mode** (top right toggle).
4. Click **Load unpacked** and select the extracted folder.

### Firefox

1. Download the latest `-firefox.zip` from the [Releases](https://github.com/SCP766/prisonsnuggle/releases) page.
2. Navigate to `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on** and select the `.zip` file.

---

## Development Setup

### Prerequisites

- [Node.js](https://nodejs.org) v18 or higher
- npm v9 or higher

### Getting Started

```bash
# Clone the repository
git clone https://github.com/SCP766/prisonsnuggle.git
cd prisonsnuggle

# Install dependencies
npm install

# Start development server (Chrome)
npm run dev

# Start development server (Firefox)
npm run dev:firefox
```

### Building

```bash
# Build for Chrome
npm run build

# Build for Firefox
npm run build:firefox

# Type-check and test
npm run compile
npm test

# Package as zip for distribution
npm run zip
npm run zip:firefox
```

### Project Structure

```
prisonsnuggle/
├── entrypoints/          # WXT entrypoints (content scripts, background, popup, options)
├── src/
│   ├── components/       # Shared UI components (PSButton, PSInput, PSTable, etc.)
│   ├── features/         # Feature modules
│   │   ├── shady-hints/
│   │   ├── pmc-calc/
│   │   ├── enemy-sorting/
│   │   ├── bossfight-quick-invite/
│   │   └── boss-quick-travel/
│   ├── pages/            # Options page routes
│   ├── types/            # Shared TypeScript types
│   └── utility/          # Shared utilities (storage, etc.)
├── assets/               # Images, fonts
├── public/               # Static assets
├── tests/                # Vitest tests (npm test)
├── docs/patch-notes/     # What changed in each release
├── wxt.config.ts         # WXT configuration
└── package.json
```

### Tech Stack

| Tool                                           | Purpose                     |
| ---------------------------------------------- | --------------------------- |
| [WXT](https://wxt.dev)                         | Browser extension framework |
| [React 19](https://react.dev)                  | UI                          |
| [TypeScript 5](https://www.typescriptlang.org) | Type safety                 |
| [Tailwind CSS 4](https://tailwindcss.com)      | Styling                     |
| [React Hook Form](https://react-hook-form.com) | Form management             |
| [TanStack Table](https://tanstack.com/table)   | Data tables                 |
| [Font Awesome](https://fontawesome.com)        | Icons                       |

---

## Contributing

Contributions are welcome! Please follow the existing architecture:

- **Route → Service → Repository** layering where applicable.
- All new features go under `src/features/<feature-name>/` with the following structure:
  ```
  src/features/<feature-name>/
  ├── constants.ts
  ├── types.ts                  (if needed)
  ├── content-scripts/          (DOM injection logic)
  ├── utility/                  (storage, helpers)
  └── pages/                    (toggle + optional settings page)
  ```
- Content scripts export a `setup(): Promise<void>` function and are registered via `entrypoints/<name>.content.ts`.
- `setup()` calls `runWhileEnabled(storageKey, enable)`. `enable` changes the page and returns a function that undoes every change, so the popup toggle works without a refresh.
- HTML that comes from the game or an imported file goes through `sanitizeUserHtml` or is escaped before it reaches the page.
- Use `browser.storage.local` via the shared `storage` utility — never `localStorage`.
- No `print()` / `console.log` in production code.
- All functions must have explicit return types.
- Custom exceptions should never be raised as HTTP exceptions in content scripts.

### Submitting a PR

1. Fork the repository.
2. Create a branch: `git checkout -b feature/my-feature`.
3. Commit your changes: `git commit -m 'feat: add my feature'`.
4. Push to your fork: `git push origin feature/my-feature`.
5. Open a Pull Request against `main`.

---

## License

[GPL-3.0](LICENSE)

---

## Credits

| Name                    | Role               |
| ----------------------- | ------------------ |
| nickka[45] a.k.a SCP766 | Author & Developer |
| kobiadler               | Clue Contributor   |
| SmoothFacts             | Clue Contributor   |

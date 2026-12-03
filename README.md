<div align="center">
  <img src="public/logo.png" alt="AppBox" height="120" />

  <h1>AppBox</h1>

  <p><strong>The toolbox for small jobs.</strong><br />
  43 fast, private utilities in one app — calculators, converters, developer tools, timers, finance and health.<br />
  A static site that deploys anywhere, and a native desktop app from the same codebase.</p>

  <p>
    <a href="https://github.com/shehari007/appbox-multi-toolkit/releases/latest"><img src="https://img.shields.io/github/v/release/shehari007/appbox-multi-toolkit?style=flat-square&color=e65719&label=release" alt="Latest release" /></a>
    <a href="https://choosealicense.com/licenses/mit/"><img src="https://img.shields.io/badge/License-MIT-1e1814?style=flat-square" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/Next.js-16-black?style=flat-square" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/Electron-45-47848F?style=flat-square" alt="Electron 45" />
    <img src="https://img.shields.io/badge/offline-41%2F43%20tools-3f7d4a?style=flat-square" alt="41 of 43 tools work offline" />
  </p>

  <p>
    <a href="https://appbox.msyb.dev"><strong>Open the web app</strong></a> ·
    <a href="https://github.com/shehari007/appbox-multi-toolkit/releases/latest"><strong>Download for Windows, macOS, Linux</strong></a>
  </p>
</div>

---

## What it is

Most single-purpose online tools are the same shape: two inputs, one number out, and
several megabytes of ads around them. AppBox is the opposite trade — one app, no ads,
no analytics, no account, and every calculation runs on your device.

That constraint is what makes the offline story real rather than marketing. 41 of the
43 tools never touch the network, because there is nothing they need a server for. The
two that do — weather and currency — use free, key-less APIs and cache their last result,
so they still show you something useful on a train.

![AppBox home page](screenshots/1-home.webp)

## What's new in 4.0

- **A redesigned interface.** Warm paper and graphite surfaces, hairline rules instead of
  soft shadows, a display face for headings and mono for anything that behaves like data.
  The home page is now a searchable index of every tool, and each category has its own
  colour chip that carries through the sidebar, the index and every tool page.
- **Seven new tools:** Unix timestamp converter, IP subnet (CIDR) calculator, chmod
  calculator, random number generator & picker, Roman numeral converter, aspect ratio
  calculator, and discount & sales tax calculator.
- **Category pages** at `/tools/<category>/`, related-tool links on every tool page, a
  site-wide footer, and a real Open Graph image.
- **Better search presence:** `WebSite`, `WebApplication`, `ItemList`, `CollectionPage` and
  three-level `BreadcrumbList` structured data, sitemap entries for every category, and
  optional Search Console / Bing verification through environment variables.
- **Calculator keyboard fixes:** type anywhere on the page (no need to click the display
  first), `/` divides instead of opening the command palette, and a digit after `=` starts
  a new sum while an operator chains from the result.
- **Updated stack:** Electron 45, Next.js 16.5, React 19.3, Tailwind CSS 4.3, Vite 8.4, and
  every dependency on its latest compatible release. `npm audit` is clear of critical and
  high-severity advisories.

## Screenshots

Light and dark are both first-class, and every category picks up its own colour from a
single attribute.

<table>
  <tr>
    <td width="50%"><img src="screenshots/2-calculator.webp" alt="Calculator with history" /><br /><em>Calculator — basic and scientific, with reusable history</em></td>
    <td width="50%"><img src="screenshots/3-json-formatter.webp" alt="JSON formatter in dark mode" /><br /><em>JSON formatter — validate, sort keys, tree view</em></td>
  </tr>
  <tr>
    <td><img src="screenshots/15-subnet-calculator.webp" alt="IP subnet calculator in dark mode" /><br /><em>Subnet calculator — network, broadcast, host range, binary view</em></td>
    <td><img src="screenshots/16-unix-timestamp.webp" alt="Unix timestamp converter" /><br /><em>Unix timestamps — live epoch clock, both directions</em></td>
  </tr>
  <tr>
    <td><img src="screenshots/5-loan-calculator.webp" alt="Loan calculator with amortization chart" /><br /><em>Loan calculator — amortization chart and full schedule</em></td>
    <td><img src="screenshots/6-compound-interest.webp" alt="Compound interest projection chart" /><br /><em>Compound interest — contributions versus growth</em></td>
  </tr>
  <tr>
    <td><img src="screenshots/8-world-clock.webp" alt="World clock with multiple time zones" /><br /><em>World clock — time zones and a meeting planner</em></td>
    <td><img src="screenshots/7-color-tools.webp" alt="Colour picker with contrast checking" /><br /><em>Colour tools — formats, palettes, WCAG contrast</em></td>
  </tr>
  <tr>
    <td><img src="screenshots/9-regex-tester.webp" alt="Regex tester with live highlighting" /><br /><em>Regex tester — live highlighting and capture groups</em></td>
    <td><img src="screenshots/4-unit-converter.webp" alt="Unit converter with reference table" /><br /><em>Unit converter — 90+ units, both directions</em></td>
  </tr>
  <tr>
    <td><img src="screenshots/10-password-generator.webp" alt="Password generator with entropy meter" /><br /><em>Password generator — real entropy, not a vague meter</em></td>
    <td><img src="screenshots/11-todo-list.webp" alt="Todo list with priorities" /><br /><em>Todo list — priorities, due dates, saved locally</em></td>
  </tr>
</table>

Press <kbd>⌘K</kbd> (or <kbd>Ctrl</kbd>+<kbd>K</kbd>) anywhere to jump between tools:

![Command palette searching across all tools](screenshots/12-command-palette.webp)

It works properly on a phone too:

<table>
  <tr>
    <td width="50%" align="center"><img src="screenshots/13-mobile-home.webp" alt="AppBox home page on mobile" width="320" /></td>
    <td width="50%" align="center"><img src="screenshots/14-mobile-weather.webp" alt="Weather forecast on mobile in dark mode" width="320" /></td>
  </tr>
</table>

## The tools

| Category | Tools |
| --- | --- |
| Calculators | Calculator (basic + scientific), Percentage, Tip & bill split, **Random number generator & picker** |
| Converters | Unit converter (90+ units), Currency, Number base, **Roman numerals** |
| Time | Clock/timer/stopwatch, World clock, Pomodoro, Date calculator, Age calculator |
| Developer | JSON formatter, Base64, JWT decoder, URL encoder, Hash generator, UUID generator, Regex tester, Diff checker, CSV ⇄ JSON, Cron parser, **Unix timestamp converter**, **IP subnet calculator**, **Chmod calculator** |
| Text | Text tools & word counter, Markdown preview, Lorem ipsum |
| Productivity | Todo list, Notes, Password generator, QR codes |
| Design & media | Colour picker & contrast checker, Image compressor, **Aspect ratio calculator** |
| Finance | Loan/EMI calculator, Compound interest, **Discount & sales tax** |
| Health | BMI, Calories & macros, Water intake |
| Weather | 7-day forecast |

New in 4.0 in **bold**.

## Download

Grab the installer for your platform from the
[latest release](https://github.com/shehari007/appbox-multi-toolkit/releases/latest):

| Platform | File |
| --- | --- |
| Windows 10 / 11 | `AppBox-<version>-setup.exe` (x64 + ARM64), or the arch-specific `-x64-` / `-arm64-` installers |
| macOS | `AppBox-<version>-arm64.dmg` (Apple silicon) or `AppBox-<version>-x64.dmg` (Intel) |
| Linux | `AppBox-<version>-x86_64.AppImage` or `AppBox-<version>-amd64.deb` |

The builds are not code-signed. On macOS, right-click the app and choose **Open** the first
time; on Windows, choose **More info → Run anyway** in SmartScreen.

## Architecture

One UI codebase serves two targets:

```text
src/                       Next.js 16 App Router — the renderer
├─ app/
│  ├─ layout.tsx           metadata, fonts, theme, service worker, footer
│  ├─ page.tsx             home (server component + a searchable index)
│  ├─ <slug>/page.tsx      one route per tool, ~17 lines each
│  ├─ tools/[category]/    one landing page per category
│  ├─ sitemap.ts           generated from the tool registry
│  └─ globals.css          Tailwind v4 tokens, light + dark, category accents
├─ components/
│  ├─ tools/               one component per tool
│  ├─ ui/                  buttons, fields, tables, modals, toasts
│  ├─ charts/              hand-rolled inline SVG charts
│  ├─ home/                the home page's searchable index
│  └─ layout/              shell, sidebar, footer, title bar, command palette
├─ lib/                    domain logic, framework-free and unit-testable
│  ├─ tools.ts             THE REGISTRY — single source of truth
│  ├─ expression.ts        arithmetic evaluator (replaces mathjs)
│  ├─ network.ts  permissions.ts  roman.ts  random.ts
│  ├─ finance.ts  units.ts  colors.ts  cron.ts  diff.ts  csv.ts  hash.ts  …
└─ types/
   └─ appbox-bridge.ts     the IPC contract, shared by preload and renderer

electron/                  compiled by Vite → dist-electron/
├─ main.ts                 window, app:// protocol, IPC, hardening
├─ preload.ts              the only bridge into the renderer
└─ menu.ts                 native menu, generated from the registry

out/                       next build → Vercel  AND  → Electron over app://
```

### The registry is the single source of truth

`src/lib/tools.ts` holds every tool's slug, name, description, category, keywords and
icon, plus each category's landing-page title and description. The sidebar, home index,
command palette, category pages, related-tool links, native desktop menu, `sitemap.xml`,
the PWA shortcuts and each route's title, meta description and JSON-LD all read from it.

### Why Next.js and Vite together

They do different jobs. Next.js `output: 'export'` produces real HTML per route, which is
what gives each tool its own title, description, canonical URL and structured data. Vite
compiles the Electron main and preload processes from TypeScript; it never touches the UI.

### Desktop security

The renderer is sandboxed with `contextIsolation: true`, `nodeIntegration: false` and
`sandbox: true`. It reaches the host only through the narrow, typed surface in
`electron/preload.ts`. The packaged app is served from a registered `app://` scheme rather
than `file://`, which gives it a stable origin so `localStorage`, `history.pushState` and
`fetch` behave exactly as they do on the web.

## Design

The 4.0 interface is built from tokens in `src/app/globals.css`, so the whole app changes
shape from one file:

- **Surfaces:** warm paper (light) and graphite (dark), with 1px rules doing the work that
  drop shadows used to. Shadows are reserved for things that float: the palette, toasts and
  the mobile drawer.
- **Type:** Bricolage Grotesque for page headings, Instrument Sans for the interface, and
  JetBrains Mono for labels, counts and results. All three are self-hosted by `next/font`.
- **Colour:** one fixed brand colour (signal orange) plus ten category accents held to
  similar lightness and chroma. A subtree sets `data-accent="cobalt"` and every button, chip
  and focus ring inside follows. This needs `@theme inline` in Tailwind v4 — a plain `@theme`
  freezes the substitution at `:root`.
- **Radii** are overridden at the theme level (`--radius-xl` and friends), so existing
  components tightened without touching their class names.

## Getting started

```bash
git clone https://github.com/shehari007/appbox-multi-toolkit.git
cd appbox-multi-toolkit
npm install
```

### Run it

```bash
npm run dev              # web, at http://localhost:3000
npm run electron:dev     # desktop, with hot reload
npm run electron:preview # desktop, against a production build
```

### Check it

```bash
npm run typecheck        # tsc --noEmit, strict
npm run lint             # eslint
npm run build            # static export into out/
```

### Package the desktop app

```bash
npm run package:win      # NSIS installer (x64 + arm64)
npm run package:mac      # DMG (x64 + arm64)
npm run package:linux    # AppImage + .deb
```

Installers land in `release/`. After changing the brand mark, run `npm run icons` to
regenerate every app icon, favicon, PWA icon and the Open Graph card from one source.

## Deploying the web build

Push it and Vercel handles the rest. Its Next.js preset understands `output: 'export'`
on its own, so `vercel.json` only adds what the framework does not: cache headers and a
Content-Security-Policy matching the desktop one.

Do not set `outputDirectory` to `out` there. It reads as "look for the Next build in
`out/`", and the deploy fails with a missing `routes-manifest.json` — that file lives in
`.next/`, which is exactly where the preset already looks.

Any static host works too: `npm run build`, then serve `out/`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical domain for URLs, the sitemap and structured data |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console meta-tag verification (optional) |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Bing Webmaster Tools verification (optional) |

## Offline behaviour

| | Web | Desktop |
| --- | --- | --- |
| 41 offline tools | Service worker caches every route after one visit | Files are on disk |
| Weather, Currency | Cached result, with its age shown | Same |
| Saved data | `localStorage`, on your device | Same |
| Fonts | Self-hosted by `next/font` — no request to Google | Same |

## Privacy

There is no analytics script, no cookie banner and no third-party embed on any page.
Todos, notes, history, saved cities and preferences are written to your browser's local
storage and never leave the device. The only outbound requests the app ever makes are the
weather and currency lookups, and only when you open those tools. `/about` has an export
button and a clear-everything button for the data it holds.

## Notable implementation choices

- No charting library. The four chart forms the app needs are ~500 lines of inline SVG in
  `components/charts/`, with a fixed, colourblind-validated series palette that is
  deliberately independent of the per-category accent.
- No `mathjs`. `lib/expression.ts` is a tokeniser plus shunting-yard evaluator with
  degree/radian trig, postfix factorial and implicit multiplication — a few hundred lines
  instead of a 500KB dependency.
- Fair randomness. The random picker uses `crypto.getRandomValues` with rejection sampling,
  so `n` outcomes are exactly equally likely rather than skewed by `value % n`.
- Unsigned subnet maths. `lib/network.ts` keeps IPv4 addresses as unsigned 32-bit integers
  (`>>> 0` after every bitwise step), and handles /31 and /32 per RFC 3021.
- MD5 is hand-written. Web Crypto deliberately excludes it, and verifying a download
  against a published checksum is exactly the legacy case people still need it for.
- Rendered Markdown is sanitised. Both the Markdown tool and Notes run output through
  DOMPurify before it reaches the DOM.

## Contributing

Issues and pull requests are welcome. To add a tool:

1. Add an entry to `TOOLS` in `src/lib/tools.ts`.
2. Create `src/components/tools/YourTool.tsx`.
3. Create `src/app/your-slug/page.tsx` (copy any existing one — they are identical bar two names).

Navigation, search, the category page, the desktop menu, the sitemap and metadata all pick
it up automatically.

## Credits

Built and maintained by **Muhammad Sheharyar Butt** —
[@shehari007](https://github.com/shehari007) · [msyb.dev](https://msyb.dev) ·
[Buy me a coffee](https://www.buymeacoffee.com/shehari007)

Powered by **[Systronium Technologies](https://www.systronium.com)**.

## License

MIT — see [LICENSE](LICENSE).

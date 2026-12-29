# Noa Sudoku homepage verification · 2026-12-29

Baseline [0479d75](https://github.com/noa-sudoku/noa-sudoku.github.io/commit/0479d75c795741184d220e1dc6c7e8123379f320), after the Duo layout change. Scope covers the static site and its macOS illustration generator. App code, Store metadata and shipped artwork are unchanged.

## Search update after PR #12

The measurements below describe the earlier template implementation. The new build uses one [HTML shell](../../index.html) and emits 12 localized files from [the route table](../../src/site.tsx). Each contains its own visible page, canonical URL and alternate links. English is the fallback for unmatched search languages. A shared URL retains its language even when device settings differ.

Direct language links work without scripts. With scripts, a temporary fragment carries the open menu, release anchor, theme and preview selections across page loads, including when storage is denied. The destination consumes it before restoring focus. Wait for the final URL when testing. Check a 320px window with a different browser language for overlap with the shortcut.

After deployment compare the 12 URLs with the public sitemap, check all three App Store badge destinations, then check ownership and submit the sitemap in Search Console. A successful Pages run and HTTP 200 responses do not establish indexing or AI citations.

## Maintenance

- React renders one translation per URL at build time. Browser code only mounts the interactive device preview and controls. Use Vite to preview a source checkout.
- Do not cache or bundle all mockups. The opposite screen starts decoding on a primary press. A cancelled press may fetch that image but leaves both the current screen and accessibility state alone. Keyboard activation follows the same click path.
- Keep the mode decision on a single named container. A physical fold overrides the aspect-ratio fallback. Use the content width on both sides of each breakpoint. A negative query for an unsupported viewport feature failed in WebKit. Do not mix the viewport width with the container width at 560px.
- The Swift script decodes each of six bases once. Keep the premultiplied channel rounding order. Compare old and new generators on the same machine because installed fonts change label pixels. Never run comparison builds directly over the shipping assets.

## Building and testing

Use Node 24. Vite turns the shared document and [localized JSX](../../src/pages.tsx) into static pages at build time. Edit [copy](../../src/content.ts) for translations and [main.ts](../../src/main.ts) for browser interactions. Use `npm run dev` or serve the built `dist/` directory.

```sh
npm ci
npm run build
npm test
npm run preview
```

The [Pages workflow](../../.github/workflows/deploy-pages.yml) checks the built routes, local assets and preferences before uploading. Run the following checks locally after changes to interactions, CSS or illustrations.

- `npm run test:webkit` runs against a temporary local preview of `dist/`. Use a local Playwright installation or set `PW` to its absolute module path. Set `SEED` to replay a window-size sample.
- `npm run test:proofs` uses Python 3.9+ with `z3-solver` in the active environment. It checks the [layout model](../../tests/prove_layout.py). The browser suite separately checks text wrapping, images and touch targets.
- `npm run test:artwork` requires macOS and Swift. It checks every reachable matte table entry and renders all 18 illustrations in a temporary directory.

To keep Playwright separate from the site dependencies, run these commands after building.

```sh
qa=$(mktemp -d)
npm install --prefix "$qa" playwright
"$qa/node_modules/.bin/playwright" install webkit
PW="$qa/node_modules/playwright" npm run test:webkit
```

## Regression map

| History or failure | Property checked |
|---|---|
| `5acfb4c` | Each route has a favicon and touch icon. Declared PNG dimensions match the delivered files. |
| `a67a5c3`, `8f0759f` | Japanese uses natural line breaking. A list of any length has borders between rows only. |
| `a65d781`, `af3c829` | Locale, saved preference, theme, store country, release data, localized screens and number size agree. All 12 routes carry the expected metadata and assets. |
| `3e5b510` through `2dd364f` | Six illustrations per locale retain their aspect, transparent area, visible ink, white outlines and dark appearance. The Swift oracle covers all 32,896 reachable pairs of minimum and channel bytes. |
| `46dc695` | Preview choices have 72 states with 684 available single steps. The DOM test checks each step and its inverse, including the hidden Duo swap state. Hover does not request the other screen. For the six pairs of 2853 × 2007 captures the board moves from (44, 258) to (976, 258). The inner 1572px square must match exactly. Four pixels around the edge allow a channel delta of four. Recheck the crop if the screenshots change. |
| `0479d75` | Split, book, stand, folded and full viewports preserve a usable hero, gaps, control placement and swap state. Browser tests include seeded intermediate sizes. |
| Failures found during verification | Denied storage used to leave a blank page. Language prefixes could match unrelated locales. A delayed font stylesheet blocked the first interaction. Closing or rotating a menu releases focus and background controls. |

## Measurements

WebKit 26.6, Node 24.22.1, production builds on loopback. One warm-up pair per size, then 19 fresh pairs with alternating order, identical fallback fonts and Korean light appearance. Times are medians in ms. Layout uses the first animation frame with a sized swap control. Ready also waits for visible images to decode and the next frame. Neither measures physical display latency.

| CSS pixels | Layout before → after | Ready before → after | Initial response body bytes before → after |
|---|---|---|---|
| 382 × 580 | 59 → 42 | 152 → 119 | 1,265,131 → 1,028,377 |
| 951 × 537 | 61 → 46 | 173 → 143 | 1,265,131 → 1,101,446 |
| 1280 × 830 | 66 → 45 | 156 → 143 | 1,265,131 → 1,196,746 |

- With a separate artificial 3s stylesheet delay, layout took 3,043 → 39 ms over five pairs. This stress case does not represent normal traffic. Normal page load did not reach 100×.
- At 951 × 537 an 80ms press to decoded frame took 133 → 85 ms across 13 pairs. At 382 × 580 instantaneous programmatic swaps took 48 → 52 ms in the first 19 pairs and 54 → 50 ms in 51 follow-ups. The combined median paired saving was 1 ms.
- Browser JS fell from 227,750 to 2,876 uncompressed bytes. Home HTML grew from 1,104 to 19,929 bytes. Product files (`src`, four entries, Vite config and Swift) went from 3,298 to 1,597 physical lines and 93,561 to 75,961 bytes. Of these, 2,951 → 1,532 lines were nonblank. Counting tests, project configs and CI gives 3,417 → 2,436 lines and 96,114 → 113,019 bytes. Excludes locks, documentation, dependencies, assets and generated output.
- Seven alternating optimized generator pairs after warm-up produced 18 identical PNGs on this Mac. Median wall time was 1.29 → 0.92 s and peak memory footprint from `/usr/bin/time -l` was 439.6 → 56.4 MiB.

## Verification boundaries and next steps

The [commands above](#building-and-testing) run on the built output. The fast checks run in the Pages build. The WebKit, Z3 and macOS suites are separate. To check the older arithmetic, run `git show 0479d75:src/styles.css > "$tmp/before.css"` with a fresh temporary directory, then `python3 tests/prove_layout.py "$tmp/before.css"`. Five of fourteen obligations fail there. Fractional widths (640.5px), conflicting segment and orientation queries, and a scrollbar gutter are explicit witnesses.

The real-arithmetic model assumes viewport dimensions of at least 320px, a gutter up to 24px, at most one fold axis and the component bounds in the script. It checks the selected media rules, stage dimensions and modeled gaps. It cannot prove font shaping, arbitrary browser chrome, other engines or all application behavior. A browser test must accompany changes to these assumptions.

WebKit comparison covered 36 rendered states and 40 screenshot pairs, with no changes to the checked content or pixels. The in-app browser also checked classic scrollbars and closing an open menu on resize. The Duo Safari simulator was used for fold, rotation, swap and the release anchor before the final scrollbar and press optimizations. The final build was checked in WebKit and the in-app browser. A simulator shell restart interrupted one attempt. A fresh link opened correctly and the large number choice worked. This was a local check, with no physical-device or live Pages run. Before publishing, recheck the diff against the current main branch and repeat the documented checks after any changes.

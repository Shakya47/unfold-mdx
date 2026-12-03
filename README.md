# @unfold-mdx/react

**Show what changed in your explanation and code with every click.** Unfold MDX adds reader-paced walkthroughs to React and MDX. Write each step as a full snapshot. The first step gives readers a clean baseline, then each click highlights the sentences and code that changed together.

![Four cache-aside steps show a cache lookup, a hit, a database fallback, and a cache fill. Each advance highlights the new explanation and matching JavaScript.](./demo.gif)

[Open the examples playground](https://shakya47.github.io/unfold-mdx/) · [Try the first two steps from the clip](#quick-start)

## Installation

This README describes the 0.1.0 checkout. See [npm](https://www.npmjs.com/package/%40unfold-mdx/react) for the latest published version.

```bash
npm install @unfold-mdx/react
# or
pnpm add @unfold-mdx/react
# or
yarn add @unfold-mdx/react
```

### Peer Dependencies

| Package | Version | Required? |
|---|---|---|
| `react` | ≥ 18 | Yes |
| `react-dom` | ≥ 18 | Yes |
| `shiki` | ^1.0.0 | Optional |

---

## Quick Start

Each step pairs a `DepthLevel` with a `DepthCode`. To teach cache-aside, start with a cache lookup, then add the early return for a hit. Step 2 repeats the full first snapshot and adds one sentence and one line. Click **Next** to see both additions highlighted. The clip continues through the database fallback and cache fill.

### 1. Standard (Prose + Code) Walkthrough

```tsx
import { Depth, DepthCode, DepthLevel } from "@unfold-mdx/react";
import "@unfold-mdx/react/theme.css";

export function CacheWalkthrough() {
  return (
    <Depth>
      <DepthLevel label="Check the cache">
        Look for the product in the cache.
      </DepthLevel>
      <DepthCode lang="js" label="Check the cache">
        {`async function getProduct(id) {
  const cached = await cache.get(id);
}`}
      </DepthCode>

      <DepthLevel label="Return on a hit">
        Look for the product in the cache. Return immediately if it is there.
      </DepthLevel>
      <DepthCode lang="js" label="Return on a hit">
        {`async function getProduct(id) {
  const cached = await cache.get(id);
  if (cached) return cached;
}`}
      </DepthCode>
    </Depth>
  );
}
```

### 2. Code-Only or Prose-Only Walkthrough

- **Code-only:** Set `show="code"` and provide `<DepthCode>` steps.
- **Prose-only:** Set `show="prose"` and provide `<DepthLevel>` steps.

### 3. Multi-Pane Grid (`2-left-1-right`) with `<DepthSlot>` & `<DepthVisual>`

```tsx
import {
  Depth,
  DepthLevel,
  DepthCode,
  DepthSlot,
  DepthVisual,
  VisualSnapshot,
  VisualRegion,
} from "@unfold-mdx/react";

export function ArchitectureWalkthrough() {
  return (
    <Depth gridLayout="2-left-1-right" indicators>
      <DepthLevel label="Client request">The browser sends a request to the edge cache.</DepthLevel>
      <DepthLevel label="Origin fallback">The browser sends a request to the edge cache. On a cache miss, the edge fetches from the origin.</DepthLevel>

      <DepthCode lang="ts">{`const cached = await cache.match(req);`}</DepthCode>
      <DepthCode lang="ts">{`const cached = await cache.match(req);
if (!cached) return fetch(originUrl);`}</DepthCode>

      <DepthSlot area="right">
        <DepthVisual
          targetLabels={{
            0: "Edge cache receives the incoming browser request.",
            1: "Origin server handles the cache miss.",
          }}
        >
          <VisualSnapshot>
            <img src="/arch-diagram.png" alt="Request flow from browser to edge cache and origin" />
            <VisualRegion step={0} bounds={{ x: 0.12, y: 0.25, width: 0.28, height: 0.3 }} label="Edge cache" />
            <VisualRegion step={1} bounds={{ x: 0.58, y: 0.25, width: 0.3, height: 0.3 }} label="Origin server" />
          </VisualSnapshot>
        </DepthVisual>
      </DepthSlot>
    </Depth>
  );
}
```

### 4. Custom Control Placement (`useDepth()` + Headless Triggers)

```tsx
import { Depth, DepthLevel, DepthPrev, DepthNext, DepthIndicators, useDepth } from "@unfold-mdx/react";

function HeaderBar() {
  const { selectedIndex, totalSteps, labels } = useDepth();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <span>{selectedIndex + 1} / {totalSteps}: {labels[selectedIndex]}</span>
      <DepthPrev>Back</DepthPrev>
      <DepthIndicators />
      <DepthNext>Forward</DepthNext>
    </div>
  );
}

export function CustomControlsDemo() {
  return (
    <Depth controls={false}>
      <HeaderBar />
      <DepthLevel label="Intro">First step.</DepthLevel>
      <DepthLevel label="Details">First step. Second step.</DepthLevel>
    </Depth>
  );
}
```

---

## Features

- **Sentence-level prose diffing** — detects added, modified, and equal sentences between steps
- **Line & token-level code diffing** — detects added lines, changed lines (with inline token diffs), and equal lines
- **Opt-in Shiki syntax highlighting** — `@unfold-mdx/react/shiki` adapter colors your code with any Shiki theme
- **Multi-pane grid & custom slots** — `gridLayout="2-left-1-right"` / `"1-left-2-right"` with `<DepthSlot>` and configurable `paneOrder`
- **Progressive visual highlights** — `<DepthVisual>`, `<VisualSnapshot>`, and `<VisualRegion>` for images, screenshots, and Mermaid/SVG diagrams
- **Draggable split-pane divider** — `resizable` prop adds a pointer & keyboard `role="separator"` handle
- **Headless triggers & `useDepth()`** — compose `<DepthPrev>`, `<DepthNext>`, and `<DepthIndicators>` or build controls from the shared step state
- **Flexible styling** — headless `data-unfold-*` attributes, `className` / `style` / `classNames` props (Tailwind & CSS Modules ready), plus optional `@unfold-mdx/react/theme.css`
- **Accessible & SSR-ready** — WAI-ARIA `tablist` keyboard navigation, `aria-live` step announcements, `prefers-reduced-motion`, and SSR fallback
- **AI-agent friendly** — ships `llms.txt` and `AGENTS.md` inside the npm package

---

## Adding Shiki Syntax Highlighting

```tsx
import { Depth, DepthLevel, DepthCode } from "@unfold-mdx/react";
import { createShikiHighlighter } from "@unfold-mdx/react/shiki";
import "@unfold-mdx/react/theme.css";

const highlighter = createShikiHighlighter({
  theme: "vitesse-dark",
  langs: ["typescript"],
});

export default function Demo() {
  return (
    <Depth show="both" highlighter={highlighter} indicators>
      {/* ...steps... */}
    </Depth>
  );
}
```

Shiki loads asynchronously. Before it is ready, code renders with raw diff tokens; once loaded, the component re-renders with full syntax coloring without layout shift.

---

## API Reference

### `<Depth>` Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `selectedIndex` | `number` | — | Controlled mode: current step index (0-based). |
| `defaultIndex` | `number` | `0` | Uncontrolled mode: initial step index. |
| `onChange` | `(i: number) => void` | — | Callback when the step changes. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Pane layout direction. |
| `paneOrder` | `"prose-code" \| "code-prose"` | `"prose-code"` | Reading and visual order of prose vs. code panes. |
| `gridLayout` | `"auto" \| "2-left-1-right" \| "1-left-2-right"` | `"auto"` | Multi-pane CSS Grid preset when using `<DepthSlot>`. |
| `ratio` | `number` | `0.5` | Prose share of a two-pane split, or left column share of a grid (0–1). Exposed as `--unfold-ratio`. |
| `resizable` | `boolean` | `false` | Add a pointer- and keyboard-accessible divider for a two-pane split or a grid with content on both sides. The theme hides the grid divider when the columns stack. |
| `minRatio` | `number` | `0.2` | Minimum split ratio when `resizable` is enabled. |
| `maxRatio` | `number` | `0.8` | Maximum split ratio when `resizable` is enabled. |
| `onRatioChange` | `(ratio: number) => void` | — | Callback fired when panes are resized. |
| `show` | `"both" \| "prose" \| "code"` | `"both"` | Which built-in panes to render. |
| `indicators` | `boolean` | `false` | Show clickable step-indicator dots. |
| `buttonVariant` | `"text" \| "arrow" \| "chevron" \| "minimal"` | `"text"` | Navigation button label style. |
| `controls` | `boolean \| ((ctx) => ReactNode)` | `true` | `false` hides default controls; or pass a custom render function. |
| `animate` | `boolean` | `true` | Set `data-enter="true"` for one frame on new elements. |
| `highlight` | `boolean` | `true` | Highlight added/changed items on steps after Step 1 (`index > 0`). |
| `diffScope` | `"both" \| "code" \| "prose" \| "none"` | `"both"` | Restrict diff highlights to specific panes. |
| `ignoreWhitespace` | `boolean` | `true` | Ignore indentation and trailing-whitespace changes while preserving the new formatting. |
| `highlighter` | `ShikiHighlighter` | — | Shiki adapter instance from `createShikiHighlighter()`. |
| `className` | `string` | — | Class applied to `[data-unfold-root]`. |
| `style` | `CSSProperties` | — | Inline styles merged onto `[data-unfold-root]`. |
| `classNames` | `DepthClassNames` | — | Slot classes: `{ root, panes, prose, code, controls, resizer }`. |

### Additional Exports

- `<DepthLevel label="...">` — Prose snapshot for one step (plain sentences).
- `<DepthCode lang="..." label="...">` — Code snapshot string for one step.
- `<DepthSlot area="...">` — Custom pane (`"left-top"`, `"left-bottom"`, `"right"`, `"left"`, `"right-top"`, `"right-bottom"`) accepting JSX or `(ctx) => ReactNode`.
- `<DepthVisual targets={...} targetLabels={...} containerRef={...}>`, `<VisualSnapshot>`, `<VisualRegion step={...} bounds={...} label="..." />` — Step-synced highlights for Mermaid/SVG IDs and normalized `0..1` image regions.
- `<DepthPrev />`, `<DepthNext />`, `<DepthIndicators />`, `useDepth()` — Headless triggers and hook for custom control layouts.

---

## Styling

### Headless (default)

`@unfold-mdx/react` renders semantic HTML with stable `data-unfold-*` attributes (or pass `className` / `classNames` directly):

```css
/* Prose highlights */
[data-sentence="added"]  { border-left: 2px solid #3b82f6; padding-left: 8px; }
[data-sentence="equal"]  { /* normal text */ }

/* Code line highlights */
[data-code-line="added"],
[data-code-line="changed"] { background: rgba(59, 130, 246, 0.08); }
[data-code-line="equal"]   { /* normal code */ }

/* Controls */
[data-unfold-controls] { display: flex; gap: 12px; margin-top: 16px; }
[data-unfold-dot][data-active="true"] { background: #3b82f6; }

/* Enter animation */
[data-enter="true"] { animation: flash 0.4s ease-out; }
@keyframes flash {
  from { background-color: rgba(59, 130, 246, 0.15); }
  to   { background-color: transparent; }
}
```

### Opinionated Theme

```tsx
import "@unfold-mdx/react/theme.css";
```

Override any design token with CSS custom properties:

| Variable | Default | Description |
|---|---|---|
| `--unfold-ratio` | `0.5` | Prose share or grid left column share |
| `--unfold-vertical-size` | `28rem` | Height of a resizable vertical split, with independently scrollable panes |
| `--unfold-prose-color` | `#e2e8f0` | Prose text color |
| `--unfold-code-bg` | `#0d1117` | Code pane background |
| `--unfold-code-border` | `rgba(56,189,248,0.15)` | Code pane border |
| `--unfold-code-text` | `#c9d1d9` | Code fallback text |
| `--unfold-highlight` | `rgba(56,189,248,0.5)` | Highlight border color |
| `--unfold-highlight-bg` | `rgba(56,189,248,0.06)` | Highlight background |
| `--unfold-btn-bg` | `rgba(255,255,255,0.06)` | Button background |
| `--unfold-btn-border` | `rgba(255,255,255,0.12)` | Button border |
| `--unfold-btn-text` | `#e2e8f0` | Button text |
| `--unfold-btn-hover-bg` | `rgba(255,255,255,0.12)` | Button hover background |
| `--unfold-dot-bg` | `rgba(255,255,255,0.15)` | Inactive dot |
| `--unfold-dot-active` | `#38bdf8` | Active dot |

---

## Standalone Diff Utilities

The diff engine is available as a separate entry point for use outside of React:

```ts
import { sentenceDiff, codeDiff, tokenize } from "@unfold-mdx/react/diff";

const prose = sentenceDiff(
  "The sky is blue.",
  "The sky is blue. The grass is green."
);
// => [{ kind: "equal", sentence: "The sky is blue." },
//     { kind: "added", sentence: "The grass is green." }]

const code = codeDiff(
  "const x = 1;",
  "const x = 1;\nconst y = 2;"
);
// => [{ kind: "equal", line: "const x = 1;" },
//     { kind: "added", tokens: [...] }]
```

---

## AI Agent Support

For AI coding assistants (Cursor, Claude Code, Codex, Antigravity, etc.), the package ships [llms.txt](./llms.txt) and [AGENTS.md](./AGENTS.md) with cumulative snapshot rules, image/diagram highlight usage, and canonical recipes.

---

## License

[MIT](./LICENSE)

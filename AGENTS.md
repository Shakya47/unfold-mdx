# AGENTS.md — `@unfold-mdx/react` (v0.1.0)

This repository and npm package include [llms.txt](./llms.txt) with full implementation recipes, content-authoring rules, image/diagram highlight usage, and styling selectors.

When asked to **implement `@unfold-mdx/react`** or **create step-by-step walkthrough content**:
1. Read [llms.txt](./llms.txt) first.
2. Write **cumulative snapshots** in `<DepthLevel>` (plain sentences only, ending with `.`/`!`/`?`) and `<DepthCode>` (full code so far, single `lang`).
3. Keep `<DepthLevel>` and `<DepthCode>` paired **1:1** with short, purpose-based `label` props.
4. For **images/screenshots**, use `<DepthVisual>` + `<VisualSnapshot>` + `<VisualRegion>` with normalized `0..1` `bounds` and accessible `label`s. For **Mermaid/SVG**, pass `targets` and `targetLabels` to `<DepthVisual>`.
5. For **multi-pane layouts**, use `gridLayout="2-left-1-right"` (or `"1-left-2-right"`) with `<DepthSlot area="...">`, `paneOrder="code-prose"` if code comes first, and `resizable` for client-draggable dividers.
6. For **custom button placement**, pass `controls={false}` and compose `<DepthPrev />`, `<DepthNext />`, `<DepthIndicators />`, and `useDepth()`.

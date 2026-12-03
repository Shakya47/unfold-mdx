export { tokenize, sentenceDiff, codeDiff, tokenizeLines, tokenizeCodeLine } from "./diff/index.js";
export type { SentenceDiff, CodeToken, CodeLineDiff, CodeDiffOptions } from "./diff/index.js";
export { useDepth } from "./context/index.js";
export type { DepthContextValue } from "./context/index.js";
export {
  Depth,
  DepthLevel,
  DepthCode,
  DepthSlot,
  DepthPane,
  DepthVisual,
  VisualSnapshot,
  VisualRegion,
  DepthPrev,
  DepthNext,
  DepthIndicators,
} from "./components/index.js";
export type {
  DepthProps,
  DepthClassNames,
  DepthLevelProps,
  DepthCodeProps,
  DepthSlotProps,
  DepthSlotArea,
  DepthPaneClassNames,
  DepthVisualProps,
  VisualSnapshotProps,
  VisualRegionProps,
  VisualBounds,
  ButtonVariant,
  DepthTriggerProps,
  DepthIndicatorsProps,
} from "./components/index.js";

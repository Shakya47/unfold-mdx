import { createContext, useContext } from "react";

export interface DepthContextValue {
  /** Zero-based index of the currently active step. */
  selectedIndex: number;
  /** Total number of steps in this `<Depth>` walkthrough. */
  totalSteps: number;
  /** Step labels (one per step). */
  labels: string[];
  /** `true` when on the first step (`selectedIndex === 0`). */
  isFirst: boolean;
  /** `true` when on the last step (`selectedIndex === totalSteps - 1`). */
  isLast: boolean;
  /** Which built-in panes are displayed. */
  show: "both" | "prose" | "code";
  /** Current pane orientation. */
  orientation: "horizontal" | "vertical";
  /** Reading and visual order of prose and code panes. */
  paneOrder: "prose-code" | "code-prose";
  /** Current split ratio (`0`–`1`) between the primary and secondary panes. */
  ratio: number;
  /** Updates the split ratio when `resizable` is enabled. */
  setRatio?: (ratio: number) => void;
  /** Jump to a specific zero-based step index. */
  goTo: (index: number) => void;
  /** Advance to the next step (no-op on the last step). */
  advance: () => void;
  /** Go back to the previous step (no-op on the first step). */
  back: () => void;
  /** Which panes receive diff highlights. */
  diffScope: "both" | "code" | "prose" | "none";
  /** Whether whitespace-only code changes are ignored. */
  ignoreWhitespace: boolean;
}

export const DepthContext = createContext<DepthContextValue | null>(null);

/**
 * Access the nearest `<Depth>` walkthrough state and navigation triggers.
 *
 * @example
 * ```tsx
 * function CustomStepBadge() {
 *   const { selectedIndex, totalSteps, advance, isLast } = useDepth();
 *   return <button onClick={advance} disabled={isLast}>{selectedIndex + 1} / {totalSteps}</button>;
 * }
 * ```
 */
export function useDepth(): DepthContextValue {
  const ctx = useContext(DepthContext);
  if (!ctx) {
    throw new Error(
      "useDepth() must be used inside a <Depth> provider. Wrap your trigger or slot component in <Depth>...</Depth>."
    );
  }
  return ctx;
}

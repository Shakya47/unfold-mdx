import React from "react";
import { DepthContextValue, useDepth } from "../context/DepthContext.js";

export type DepthSlotArea =
  | "left-top"
  | "left-bottom"
  | "right"
  | "left"
  | "right-top"
  | "right-bottom"
  | (string & {});

export interface DepthSlotProps {
  /**
   * Grid area name when used with `gridLayout` (e.g. `"left-top"`, `"left-bottom"`, `"right"`).
   * @default "right"
   */
  area?: DepthSlotArea;
  /** Optional CSS class applied to the slot wrapper. */
  className?: string;
  /** Optional inline styles applied to the slot wrapper. */
  style?: React.CSSProperties;
  /** Static React content or a render function receiving the active `DepthContextValue`. */
  children: React.ReactNode | ((ctx: DepthContextValue) => React.ReactNode);
}

/**
 * Custom content pane inside `<Depth>` that stays synchronized with the active step.
 * Ideal for diagrams, dry-run tables, live previews, or `<DepthVisual>` alongside prose/code.
 *
 * @example
 * ```tsx
 * <Depth gridLayout="2-left-1-right">
 *   <DepthLevel label="Step 1">...</DepthLevel>
 *   <DepthCode lang="ts">...</DepthCode>
 *   <DepthSlot area="right">
 *     {({ selectedIndex }) => <Diagram step={selectedIndex} />}
 *   </DepthSlot>
 * </Depth>
 * ```
 */
export function DepthSlot({
  area = "right",
  className,
  style,
  children,
}: DepthSlotProps) {
  const ctx = useDepth();
  const content = typeof children === "function" ? children(ctx) : children;

  return (
    <div
      data-unfold-pane="slot"
      data-unfold-area={area}
      className={className}
      style={style}
    >
      {content}
    </div>
  );
}

DepthSlot.unfoldType = "slot";

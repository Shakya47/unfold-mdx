import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DepthContext } from "../context/DepthContext.js";
import { isProductionEnv, SR_ONLY_STYLE } from "./shared.js";

interface VisualStepContextValue {
  step: number;
}

const VisualStepContext = createContext<VisualStepContextValue>({ step: 0 });

export interface VisualBounds {
  /** Normalized horizontal offset (`0` to `1`). */
  x: number;
  /** Normalized vertical offset (`0` to `1`). */
  y: number;
  /** Normalized width (`0` to `1`). */
  width: number;
  /** Normalized height (`0` to `1`). */
  height: number;
}

export interface DepthVisualProps {
  /** Explicit step index override (defaults to nearest `<Depth>` `selectedIndex`). */
  step?: number;
  /**
   * Map of step index -> stable target IDs (e.g., Mermaid node IDs or SVG element IDs)
   * to highlight inside this visual container.
   */
  targets?: Record<number, string[]>;
  /** Accessible description of the highlighted change for each step. */
  targetLabels?: Record<number, string>;
  /** Optional external container ref to scan for target IDs instead of the default wrapper. */
  containerRef?: React.RefObject<HTMLElement>;
  /** CSS class applied to `[data-unfold-visual]`. */
  className?: string;
  /** Inline styles applied to `[data-unfold-visual]`. */
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export interface VisualSnapshotProps {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export interface VisualRegionProps {
  /** Step index (or array of step indices) when this region is highlighted. */
  step: number | number[];
  /** Normalized `0..1` coordinates relative to `<VisualSnapshot>`. */
  bounds: VisualBounds;
  /** Accessible description of what changed in this region. */
  label: string;
  className?: string;
  style?: React.CSSProperties;
}

function findTargetElements(container: HTMLElement, targetId: string): Element[] {
  const escaped = CSS.escape(targetId);
  const exact = container.querySelectorAll(
    `[id="${escaped}"], [data-unfold-target="${escaped}"]`
  );
  if (exact.length > 0) return Array.from(exact);

  // Mermaid flowchart nodes use IDs like "flowchart-A-0" or "...-flowchart-A-0"
  const mermaidNodeMatch = container.querySelectorAll(
    `[id^="flowchart-${escaped}-"], [id*="-flowchart-${escaped}-"], [id^="node-${escaped}-"]`
  );
  return Array.from(mermaidNodeMatch);
}

/**
 * Synchronizes visual highlights (Mermaid/SVG targets or `<VisualRegion>` overlays)
 * with the current `<Depth>` step.
 */
export function DepthVisual({
  step,
  targets,
  targetLabels,
  containerRef: externalContainerRef,
  className,
  style,
  children,
}: DepthVisualProps) {
  const depthCtx = useContext(DepthContext);
  const activeStep = step ?? depthCtx?.selectedIndex ?? 0;
  const internalRef = useRef<HTMLDivElement>(null);
  const [missingTargets, setMissingTargets] = useState<string[]>([]);

  const stepTargets = useMemo(
    () => (targets ? targets[activeStep] ?? [] : []),
    [targets, activeStep]
  );

  useEffect(() => {
    const container = externalContainerRef?.current ?? internalRef.current;
    if (!container) return;

    const applyHighlights = () => {
      container
        .querySelectorAll("[data-unfold-visual-highlight]")
        .forEach((el) => el.removeAttribute("data-unfold-visual-highlight"));

      if (stepTargets.length === 0) {
        setMissingTargets([]);
        return;
      }

      const missing: string[] = [];
      for (const id of stepTargets) {
        const matches = findTargetElements(container, id);
        if (matches.length === 0) {
          missing.push(id);
        } else {
          matches.forEach((el) => el.setAttribute("data-unfold-visual-highlight", "true"));
        }
      }

      setMissingTargets(missing);
      if (missing.length > 0 && !isProductionEnv()) {
        console.warn(
          `[unfold-mdx] <DepthVisual> could not find target(s) [${missing.join(", ")}] for step ${activeStep}.`
        );
      }
    };

    applyHighlights();

    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => {
      applyHighlights();
    });
    observer.observe(container, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [activeStep, stepTargets, externalContainerRef]);

  const statusText = targetLabels?.[activeStep] ?? "";

  return (
    <VisualStepContext.Provider value={{ step: activeStep }}>
      <div
        ref={internalRef}
        data-unfold-visual
        data-unfold-visual-step={activeStep}
        data-unfold-visual-fallback={missingTargets.length > 0 ? "missing-target" : undefined}
        className={className}
        style={style}
      >
        {children}
        <div data-unfold-visual-status aria-live="polite" style={SR_ONLY_STYLE}>
          {statusText}
        </div>
      </div>
    </VisualStepContext.Provider>
  );
}

/**
 * Container for an image, screenshot, or custom visual paired with `<VisualRegion>` overlays.
 */
export function VisualSnapshot({ className, style, children }: VisualSnapshotProps) {
  return (
    <div
      data-unfold-snapshot
      className={className}
      style={{ position: "relative", display: "inline-block", width: "100%", ...style }}
    >
      {children}
    </div>
  );
}

/**
 * Normalized (`0..1`) highlight overlay for `<VisualSnapshot>`, aligned across responsive sizes.
 */
export function VisualRegion({
  step,
  bounds,
  label,
  className,
  style,
}: VisualRegionProps) {
  const { step: activeStep } = useContext(VisualStepContext);
  const steps = Array.isArray(step) ? step : [step];
  const isActive = steps.includes(activeStep);

  if (!isActive) return null;

  return (
    <div
      role="note"
      aria-label={label}
      data-unfold-region
      data-unfold-region-active="true"
      className={className}
      style={{
        position: "absolute",
        left: `${bounds.x * 100}%`,
        top: `${bounds.y * 100}%`,
        width: `${bounds.width * 100}%`,
        height: `${bounds.height * 100}%`,
        boxSizing: "border-box",
        pointerEvents: "none",
        ...style,
      }}
    >
      <span style={SR_ONLY_STYLE}>{label}</span>
    </div>
  );
}

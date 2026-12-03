import React, { useState, useEffect, useMemo, useRef } from "react";
import { DepthContext, DepthContextValue } from "../context/DepthContext.js";
import { sentenceDiff, SentenceDiff } from "../diff/index.js";
import { codeDiff, CodeLineDiff } from "../diff/codeDiff.js";
import { DepthLevel } from "./DepthLevel.js";
import { DepthCode } from "./DepthCode.js";
import { DepthSlot } from "./DepthSlot.js";
import { DepthPane, DepthPaneClassNames } from "./DepthPane.js";
import { Controls, ButtonVariant } from "./controls/Controls.js";
import { isProductionEnv, SR_ONLY_STYLE } from "./shared.js";
import type { ShikiHighlighter } from "../shiki/index.js";

export interface DepthClassNames extends DepthPaneClassNames {
  /** Class applied to `[data-unfold-root]`. */
  root?: string;
  /** Class applied to `[data-unfold-controls]`. */
  controls?: string;
}

export interface DepthProps {
  /** Controlled active step index (0-based). Pair with `onChange`. */
  selectedIndex?: number;
  /** Initial step index in uncontrolled mode. @default 0 */
  defaultIndex?: number;
  /** Callback fired whenever the active step changes. */
  onChange?: (i: number) => void;
  /** Pane arrangement direction. @default "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** Reading and visual order of prose vs. code panes. @default "prose-code" */
  paneOrder?: "prose-code" | "code-prose";
  /**
   * Multi-pane grid preset when combining prose/code with `<DepthSlot>` children.
   * @default "auto"
   */
  gridLayout?: "auto" | "2-left-1-right" | "1-left-2-right";
  /** Prose share of a two-pane split, or left column share of a grid (`0`–`1`). @default 0.5 */
  ratio?: number;
  /** Enable a draggable/keyboard-accessible `role="separator"` divider between panes. @default false */
  resizable?: boolean;
  /** Minimum split ratio when `resizable` is enabled. @default 0.2 */
  minRatio?: number;
  /** Maximum split ratio when `resizable` is enabled. @default 0.8 */
  maxRatio?: number;
  /** Callback fired when the user resizes panes. */
  onRatioChange?: (ratio: number) => void;
  /** Which built-in panes to render. @default "both" */
  show?: "both" | "prose" | "code";
  /** Show step indicator dots in the default control bar. @default false */
  indicators?: boolean;
  /** Preset label style for default Prev/Next buttons. @default "text" */
  buttonVariant?: ButtonVariant;
  /**
   * Controls rendering: `true` renders default `<Controls />`, `false` hides them
   * (use `useDepth()`, `<DepthPrev />`, `<DepthNext />`, `<DepthIndicators />`),
   * or pass a render function `(ctx) => ReactNode`.
   * @default true
   */
  controls?: boolean | ((ctx: DepthContextValue) => React.ReactNode);
  /** Animate newly revealed sentences and code lines. @default true */
  animate?: boolean;
  /** Highlight added/changed items. @default true */
  highlight?: boolean;
  /** Optional Shiki highlighter instance from `@unfold-mdx/react/shiki`. */
  highlighter?: ShikiHighlighter;
  /** Restrict diff highlights to specific panes. @default "both" */
  diffScope?: "both" | "code" | "prose" | "none";
  /** Ignore changes to indentation and trailing whitespace. @default true */
  ignoreWhitespace?: boolean;
  /** CSS class applied to `[data-unfold-root]`. */
  className?: string;
  /** Inline styles merged onto `[data-unfold-root]` (alongside `--unfold-ratio`). */
  style?: React.CSSProperties;
  /** Granular class overrides for internal slots (ideal for Tailwind / CSS Modules). */
  classNames?: DepthClassNames;
  children: React.ReactNode;
}

const VALID_GRID_AREAS = new Set([
  "left-top",
  "left-bottom",
  "right",
  "left",
  "right-top",
  "right-bottom",
]);

/**
 * Extracts text content recursively from React nodes.
 */
function getTextContent(node: React.ReactNode): string {
  if (node === null || node === undefined) {
    return "";
  }
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(getTextContent).join("");
  }
  if (React.isValidElement(node)) {
    return getTextContent(node.props.children);
  }
  return "";
}

function joinClasses(...classes: Array<string | undefined>): string | undefined {
  const filtered = classes.filter(Boolean);
  return filtered.length > 0 ? filtered.join(" ") : undefined;
}

export function Depth({
  selectedIndex,
  defaultIndex,
  onChange,
  orientation = "horizontal",
  paneOrder = "prose-code",
  gridLayout = "auto",
  ratio = 0.5,
  resizable = false,
  minRatio = 0.2,
  maxRatio = 0.8,
  onRatioChange,
  show = "both",
  indicators = false,
  buttonVariant = "text",
  controls = true,
  animate = true,
  highlight = true,
  highlighter,
  diffScope = "both",
  ignoreWhitespace = true,
  className,
  style,
  classNames,
  children,
}: DepthProps) {
  const isControlled = selectedIndex !== undefined && onChange !== undefined;

  const [internalIndex, setInternalIndex] = useState(defaultIndex ?? 0);
  const requestedIndex = isControlled ? selectedIndex : internalIndex;

  const [internalRatio, setInternalRatio] = useState(ratio);
  useEffect(() => {
    setInternalRatio(ratio);
  }, [ratio]);

  const activeRatio = resizable ? internalRatio : ratio;
  const handleRatioChange = (nextRatio: number) => {
    setInternalRatio(nextRatio);
    onRatioChange?.(nextRatio);
  };

  // Hydration tracking
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Level data & slot extraction
  const parsedChildren = useMemo(() => {
    const proseLevels: { label: string; text: string }[] = [];
    const codeLevels: { lang: string; label: string; text: string }[] = [];
    const slots: React.ReactElement[] = [];
    // Custom children keep their JSX position relative to the panes:
    // anything authored before the first level/code/slot renders above them.
    const leadingChildren: React.ReactNode[] = [];
    const trailingChildren: React.ReactNode[] = [];
    let seenPaneChild = false;

    React.Children.forEach(children, (child) => {
      if (React.isValidElement(child)) {
        const type = (child.type as any)?.unfoldType || child.type;
        if (type === "level" || type === DepthLevel) {
          seenPaneChild = true;
          proseLevels.push({
            label: child.props.label || "",
            text: getTextContent(child.props.children),
          });
        } else if (type === "code" || type === DepthCode) {
          seenPaneChild = true;
          codeLevels.push({
            lang: child.props.lang || "",
            label: child.props.label || "",
            text: getTextContent(child.props.children),
          });
        } else if (type === "slot" || type === DepthSlot) {
          seenPaneChild = true;
          slots.push(child);
        } else {
          (seenPaneChild ? trailingChildren : leadingChildren).push(child);
        }
      }
    });
    return { proseLevels, codeLevels, slots, leadingChildren, trailingChildren };
  }, [children]);

  const totalSteps = Math.max(
    parsedChildren.proseLevels.length,
    parsedChildren.codeLevels.length,
    1
  );
  // Keep out-of-range `defaultIndex` / `selectedIndex` values inside the walkthrough.
  const currentIndex = Math.min(
    Math.max(0, Math.trunc(Number.isFinite(requestedIndex) ? requestedIndex : 0)),
    totalSteps - 1
  );

  // Dev-mode diagnostics for AX (Agent & Developer Experience)
  const warnedRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (isProductionEnv()) return;
    const warnOnce = (key: string, msg: string) => {
      if (!warnedRef.current.has(key)) {
        warnedRef.current.add(key);
        console.warn(`[unfold-mdx] ${msg}`);
      }
    };

    if (minRatio >= maxRatio) {
      warnOnce(
        "ratio-bounds",
        `minRatio (${minRatio}) must be less than maxRatio (${maxRatio}).`
      );
    }
    if (ratio < 0 || ratio > 1) {
      warnOnce(
        "ratio-range",
        `ratio (${ratio}) should be between 0 and 1 (e.g. 0.5 for an even split).`
      );
    }
    if (
      parsedChildren.proseLevels.length > 0 &&
      parsedChildren.codeLevels.length > 0 &&
      parsedChildren.proseLevels.length !== parsedChildren.codeLevels.length
    ) {
      warnOnce(
        "level-mismatch",
        `<Depth> received ${parsedChildren.proseLevels.length} <DepthLevel> items and ${parsedChildren.codeLevels.length} <DepthCode> items. The shorter pane will clamp at its final snapshot.`
      );
    }
    if (gridLayout !== "auto") {
      parsedChildren.slots.forEach((slot, idx) => {
        const area = slot.props.area ?? "right";
        if (!VALID_GRID_AREAS.has(area)) {
          warnOnce(
            `slot-area-${area}-${idx}`,
            `<DepthSlot area="${area}"> is not a recognized gridLayout area. Valid areas: ${Array.from(VALID_GRID_AREAS).join(", ")}.`
          );
        }
      });
    }
  }, [minRatio, maxRatio, ratio, parsedChildren, gridLayout]);

  // Pre-computed diff tables
  const proseDiffTable = useMemo(() => {
    const table: SentenceDiff[][] = [];
    if (parsedChildren.proseLevels.length > 0) {
      table.push(sentenceDiff("", parsedChildren.proseLevels[0].text));
      for (let i = 1; i < parsedChildren.proseLevels.length; i++) {
        table.push(
          sentenceDiff(
            parsedChildren.proseLevels[i - 1].text,
            parsedChildren.proseLevels[i].text
          )
        );
      }
    }
    return table;
  }, [parsedChildren.proseLevels]);

  const codeDiffTable = useMemo(() => {
    const table: CodeLineDiff[][] = [];
    if (parsedChildren.codeLevels.length > 0) {
      table.push(codeDiff("", parsedChildren.codeLevels[0].text, { ignoreWhitespace }));
      for (let i = 1; i < parsedChildren.codeLevels.length; i++) {
        table.push(
          codeDiff(
            parsedChildren.codeLevels[i - 1].text,
            parsedChildren.codeLevels[i].text,
            { ignoreWhitespace }
          )
        );
      }
    }
    return table;
  }, [parsedChildren.codeLevels, ignoreWhitespace]);

  // Transition tracking for enter animation
  const [justEntered, setJustEntered] = useState(false);
  const prevIndexRef = useRef<number | null>(null);

  useEffect(() => {
    if (prevIndexRef.current !== null && currentIndex !== prevIndexRef.current) {
      setJustEntered(true);
    }
    prevIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    if (justEntered) {
      const animFrameId = requestAnimationFrame(() => {
        setJustEntered(false);
      });
      return () => cancelAnimationFrame(animFrameId);
    }
  }, [justEntered]);

  const goTo = (index: number) => {
    if (index >= 0 && index < totalSteps) {
      if (!isControlled) {
        setInternalIndex(index);
      }
      onChange?.(index);
    }
  };

  const handleBack = () => goTo(currentIndex - 1);
  const handleNext = () => goTo(currentIndex + 1);

  const maxLabels = Math.max(
    parsedChildren.proseLevels.length,
    parsedChildren.codeLevels.length
  );
  const labels = Array.from({ length: maxLabels }).map((_, i) => {
    return (
      parsedChildren.proseLevels[i]?.label ||
      parsedChildren.codeLevels[i]?.label ||
      `Step ${i + 1}`
    );
  });

  const contextValue: DepthContextValue = {
    selectedIndex: currentIndex,
    totalSteps,
    labels,
    isFirst: currentIndex === 0,
    isLast: currentIndex === totalSteps - 1,
    show,
    orientation,
    paneOrder,
    ratio: activeRatio,
    setRatio: resizable ? handleRatioChange : undefined,
    goTo,
    advance: handleNext,
    back: handleBack,
    diffScope,
    ignoreWhitespace,
  };

  const rootClassName = joinClasses(className, classNames?.root);
  const rootStyle = {
    ...style,
    "--unfold-ratio": activeRatio,
  } as React.CSSProperties;

  // SSR Fallback or Hydration Phase (isMounted is false)
  if (!isMounted) {
    const defaultLastIndex = totalSteps - 1;
    let proseCount = 0;
    let codeCount = 0;
    const maxProse = parsedChildren.proseLevels.length;
    const maxCode = parsedChildren.codeLevels.length;

    const ssrLevels: React.ReactNode[] = [];
    const ssrCodes: React.ReactNode[] = [];
    const ssrSlots: React.ReactNode[] = [];
    const ssrLeading: React.ReactNode[] = [];
    const ssrTrailing: React.ReactNode[] = [];
    let ssrSeenPaneChild = false;

    React.Children.forEach(children, (child) => {
      if (React.isValidElement(child)) {
        const type = (child.type as any)?.unfoldType || child.type;
        if (type === "level" || type === DepthLevel || type === "code" || type === DepthCode || type === "slot" || type === DepthSlot) {
          ssrSeenPaneChild = true;
        }
        if (type === "slot" || type === DepthSlot) {
          ssrSlots.push(child);
          return;
        }
        if (type === "level" || type === DepthLevel) {
          const isDeepest = proseCount === Math.max(0, maxProse - 1);
          proseCount++;
          ssrLevels.push(
            React.cloneElement(child, {
              key: child.key ?? `ssr-level-${proseCount}`,
              "data-unfold-active": isDeepest ? "true" : undefined,
            } as any)
          );
          return;
        } else if (type === "code" || type === DepthCode) {
          const isDeepest = codeCount === Math.max(0, maxCode - 1);
          codeCount++;
          ssrCodes.push(
            React.cloneElement(child, {
              key: child.key ?? `ssr-code-${codeCount}`,
              "data-unfold-active": isDeepest ? "true" : undefined,
            } as any)
          );
          return;
        }
      }
      (ssrSeenPaneChild ? ssrTrailing : ssrLeading).push(child);
    });

    const ssrPanes =
      paneOrder === "code-prose" ? [...ssrCodes, ...ssrLevels] : [...ssrLevels, ...ssrCodes];
    const ssrOrdered = [...ssrLeading, ...ssrPanes, ...ssrSlots, ...ssrTrailing];

    return (
      <DepthContext.Provider value={contextValue}>
        <div
          data-unfold-root
          data-orientation={orientation}
          data-pane-order={paneOrder}
          data-grid-layout={gridLayout}
          data-show={show}
          className={rootClassName}
          style={rootStyle}
          data-level={defaultLastIndex}
          data-total-levels={totalSteps}
          role="region"
          aria-label={labels[defaultLastIndex]}
        >
          {ssrOrdered}
        </div>
      </DepthContext.Provider>
    );
  }

  // Interactive Client-Side Phase
  const clampedProseIndex = Math.min(currentIndex, proseDiffTable.length - 1);
  const clampedCodeIndex = Math.min(currentIndex, codeDiffTable.length - 1);

  const currentProseDiff = clampedProseIndex >= 0 ? proseDiffTable[clampedProseIndex] : [];
  const currentCodeDiff = clampedCodeIndex >= 0 ? codeDiffTable[clampedCodeIndex] : [];

  const currentCodeLang =
    clampedCodeIndex >= 0 ? parsedChildren.codeLevels[clampedCodeIndex]?.lang : undefined;
  const currentCodeText =
    clampedCodeIndex >= 0 ? parsedChildren.codeLevels[clampedCodeIndex]?.text : undefined;

  return (
    <DepthContext.Provider value={contextValue}>
      <div
        data-unfold-root
        data-orientation={orientation}
        data-pane-order={paneOrder}
        data-grid-layout={gridLayout}
        data-show={show}
        className={rootClassName}
        style={rootStyle}
        data-level={currentIndex}
        data-total-levels={totalSteps}
        role="region"
        aria-label={labels[currentIndex]}
      >
        <div data-unfold-announcer aria-live="polite" style={SR_ONLY_STYLE}>
          {`Step ${currentIndex + 1} of ${totalSteps}: ${labels[currentIndex] || `Step ${currentIndex + 1}`}`}
        </div>
        {parsedChildren.leadingChildren}
        <DepthPane
          show={show}
          paneOrder={paneOrder}
          orientation={orientation}
          gridLayout={gridLayout}
          diffScope={diffScope}
          proseDiff={currentProseDiff}
          codeDiff={currentCodeDiff}
          justEntered={justEntered}
          animate={animate}
          codeLang={currentCodeLang}
          codeText={currentCodeText}
          highlighter={highlighter}
          highlight={highlight && currentIndex > 0}
          classNames={classNames}
          slots={parsedChildren.slots}
          resizable={resizable}
          ratio={activeRatio}
          minRatio={minRatio}
          maxRatio={maxRatio}
          defaultRatio={ratio}
          onRatioChange={handleRatioChange}
        />
        {parsedChildren.trailingChildren}
        {typeof controls === "function"
          ? controls(contextValue)
          : controls && (
              <Controls
                buttonVariant={buttonVariant}
                indicators={indicators}
                className={classNames?.controls}
              />
            )}
      </div>
    </DepthContext.Provider>
  );
}

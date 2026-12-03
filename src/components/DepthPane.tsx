import React, { useSyncExternalStore } from "react";
import { SentenceDiff } from "../diff/index.js";
import { CodeLineDiff } from "../diff/codeDiff.js";
import type { ShikiHighlighter } from "../shiki/index.js";
import type { DepthProps } from "./Depth.js";
import { DepthResizer } from "./DepthResizer.js";

export interface DepthPaneClassNames {
  panes?: string;
  prose?: string;
  code?: string;
  resizer?: string;
}

interface DepthPaneProps {
  show: "both" | "prose" | "code";
  paneOrder?: "prose-code" | "code-prose";
  orientation?: "horizontal" | "vertical";
  gridLayout?: DepthProps["gridLayout"];
  diffScope?: "both" | "code" | "prose" | "none";
  proseDiff: SentenceDiff[];
  codeDiff: CodeLineDiff[];
  justEntered: boolean;
  animate: boolean;
  codeLang?: string;
  codeText?: string;
  highlighter?: ShikiHighlighter;
  highlight?: boolean;
  classNames?: DepthPaneClassNames;
  slots?: React.ReactElement[];
  resizable?: boolean;
  ratio?: number;
  minRatio?: number;
  maxRatio?: number;
  defaultRatio?: number;
  onRatioChange?: (ratio: number) => void;
}

// Dummy subscribe for when highlighter is not provided
const noopSubscribe = () => () => {};

export function DepthPane({
  show,
  paneOrder = "prose-code",
  orientation = "horizontal",
  gridLayout = "auto",
  diffScope = "both",
  proseDiff,
  codeDiff,
  justEntered,
  animate,
  codeLang,
  codeText,
  highlighter,
  highlight = true,
  classNames,
  slots,
  resizable = false,
  ratio = 0.5,
  minRatio = 0.2,
  maxRatio = 0.8,
  defaultRatio = 0.5,
  onRatioChange,
}: DepthPaneProps) {
  const showProse = show === "both" || show === "prose";
  const showCode = show === "both" || show === "code";

  // When animating, we set data-enter on newly revealed tokens for one frame.
  const enterState = animate && justEntered ? "true" : undefined;

  // Status calculation
  const getPaneItemStatus = (
    pane: "prose" | "code",
    itemKind: "added" | "equal" | "modified" | "changed"
  ) => {
    if (!highlight || itemKind === "equal") return "equal";
    if (diffScope !== "both" && diffScope !== pane) return "equal";
    return "added";
  };

  // Subscribe to highlighter state if provided
  useSyncExternalStore(
    highlighter?.subscribe ?? noopSubscribe,
    () => highlighter?.getSnapshot() ?? 0,
    () => highlighter?.getSnapshot() ?? 0
  );

  let finalCodeDiff = codeDiff;
  if (highlighter && codeText !== undefined && codeLang !== undefined) {
    const highlighted = highlighter.highlight(codeText, codeLang, codeDiff);
    if (highlighted) {
      finalCodeDiff = highlighted;
    }
  }

  const prosePane = showProse ? (
    <div
      key="prose"
      data-unfold-pane="prose"
      data-unfold-area={paneOrder === "prose-code" ? "primary" : "secondary"}
      className={classNames?.prose}
    >
      {proseDiff
        .filter((item) => item.kind !== "removed")
        .map((item, index) => {
          const status = getPaneItemStatus("prose", item.kind);
          const sentenceText = item.kind === "modified" ? item.after : item.sentence;

          return (
            <span
              key={`prose-${index}`}
              data-sentence={status}
              data-enter={status === "added" ? enterState : undefined}
            >
              {sentenceText}{" "}
            </span>
          );
        })}
    </div>
  ) : null;

  const codePane = showCode ? (
    <div
      key="code"
      data-unfold-pane="code"
      data-unfold-area={paneOrder === "prose-code" ? "secondary" : "primary"}
      className={classNames?.code}
    >
      <pre data-lang={codeLang}>
        <code>
          {finalCodeDiff.map((lineDiff, lineIndex) => {
            const lineText = lineDiff.tokens
              ? lineDiff.tokens.map((t) => t.text).join("")
              : (lineDiff as any).line || "";
            const isWhitespaceOnly = lineText.trim() === "";
            const lineStatus = isWhitespaceOnly
              ? "equal"
              : getPaneItemStatus("code", lineDiff.kind);

            if (lineDiff.kind === "equal" && !lineDiff.tokens) {
              return (
                <span key={`line-${lineIndex}`} data-code-line="equal">
                  {lineDiff.line}
                  {"\n"}
                </span>
              );
            }

            return (
              <span
                key={`line-${lineIndex}`}
                data-code-line={lineStatus}
                data-enter={lineStatus === "added" ? enterState : undefined}
              >
                {lineDiff.tokens?.map((token, tokenIndex) => {
                  const tokenStatus = getPaneItemStatus("code", token.kind);
                  return (
                    <span
                      key={`token-${tokenIndex}`}
                      data-code-token={isWhitespaceOnly ? "equal" : tokenStatus}
                      style={token.color ? { color: token.color } : undefined}
                    >
                      {token.text}
                    </span>
                  );
                })}
                {"\n"}
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  ) : null;

  const orderedBuiltIn =
    paneOrder === "code-prose" ? [codePane, prosePane] : [prosePane, codePane];

  const isGrid = gridLayout !== "auto";
  const slotAreas = slots?.map((slot) => slot.props.area ?? "right") ?? [];
  const hasLeftColumn = Boolean(orderedBuiltIn[0]) || (gridLayout === "2-left-1-right"
    ? Boolean(orderedBuiltIn[1]) || slotAreas.includes("left-top") || slotAreas.includes("left-bottom")
    : slotAreas.includes("left"));
  const hasRightColumn = slotAreas.includes("right") || (gridLayout === "1-left-2-right" && (
    Boolean(orderedBuiltIn[1]) || slotAreas.includes("right-top") || slotAreas.includes("right-bottom")
  ));
  const showResizer = resizable && Boolean(onRatioChange) && (isGrid
    ? hasLeftColumn && hasRightColumn
    : showProse && showCode && slotAreas.length === 0);

  return (
    <div data-unfold-panes data-unfold-resizable={showResizer ? "true" : undefined} className={classNames?.panes}>
      {orderedBuiltIn[0]}
      {showResizer && onRatioChange && (
        <DepthResizer
          orientation={isGrid ? "horizontal" : orientation}
          ratio={ratio}
          minRatio={minRatio}
          maxRatio={maxRatio}
          defaultRatio={defaultRatio}
          onRatioChange={onRatioChange}
          invert={!isGrid && paneOrder === "code-prose"}
          className={classNames?.resizer}
        />
      )}
      {orderedBuiltIn[1]}
      {slots && slots.map((slot, idx) => React.cloneElement(slot, { key: slot.key ?? `slot-${idx}` }))}
    </div>
  );
}

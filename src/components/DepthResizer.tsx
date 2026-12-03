import React, { useRef, useState } from "react";

export interface DepthResizerProps {
  orientation: "horizontal" | "vertical";
  ratio: number;
  minRatio: number;
  maxRatio: number;
  defaultRatio: number;
  onRatioChange: (nextRatio: number) => void;
  invert?: boolean;
  className?: string;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function DepthResizer({
  orientation,
  ratio,
  minRatio,
  maxRatio,
  defaultRatio,
  onRatioChange,
  invert = false,
  className,
}: DepthResizerProps) {
  const [dragging, setDragging] = useState(false);
  const resizerRef = useRef<HTMLDivElement>(null);
  const pointerOffset = useRef(0);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const handle = resizerRef.current;
    const container = handle?.parentElement;
    if (!handle || !container) return;
    const rect = container.getBoundingClientRect();
    const handleRect = handle.getBoundingClientRect();
    const css = getComputedStyle(container);
    const isHorizontal = orientation === "horizontal";
    const handleSize = isHorizontal ? handleRect.width : handleRect.height;
    const gap = parseFloat(isHorizontal ? css.columnGap : css.rowGap) || 0;
    const gutter = handleSize + 2 * gap;
    const size = (isHorizontal ? rect.width : rect.height) - gutter;
    if (size <= 0) return;

    const position = isHorizontal ? clientX - rect.left : clientY - rect.top;
    const raw = (position - pointerOffset.current - gutter / 2) / size;
    const oriented = invert ? 1 - raw : raw;
    onRatioChange(Number(clamp(oriented, minRatio, maxRatio).toFixed(3)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    pointerOffset.current = orientation === "horizontal"
      ? e.clientX - rect.left - rect.width / 2
      : e.clientY - rect.top - rect.height / 2;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = invert ? -0.05 : 0.05;
    let next: number | null = null;
    if (
      (orientation === "horizontal" && e.key === "ArrowLeft") ||
      (orientation === "vertical" && e.key === "ArrowUp")
    ) {
      next = ratio - step;
    } else if (
      (orientation === "horizontal" && e.key === "ArrowRight") ||
      (orientation === "vertical" && e.key === "ArrowDown")
    ) {
      next = ratio + step;
    } else if (e.key === "Home") {
      next = minRatio;
    } else if (e.key === "End") {
      next = maxRatio;
    }

    if (next !== null) {
      e.preventDefault();
      onRatioChange(Number(clamp(next, minRatio, maxRatio).toFixed(3)));
    }
  };

  return (
    <div
      ref={resizerRef}
      role="separator"
      tabIndex={0}
      aria-label="Resize panes"
      aria-orientation={orientation === "horizontal" ? "vertical" : "horizontal"}
      aria-valuemin={Math.round(minRatio * 100)}
      aria-valuemax={Math.round(maxRatio * 100)}
      aria-valuenow={Math.round(ratio * 100)}
      data-unfold-resizer
      data-dragging={dragging ? "true" : undefined}
      className={className}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      onDoubleClick={() => onRatioChange(clamp(defaultRatio, minRatio, maxRatio))}
    />
  );
}

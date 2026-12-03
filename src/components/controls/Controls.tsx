import React, { useContext, useRef } from "react";
import { DepthContext } from "../../context/DepthContext.js";

export type ButtonVariant = "text" | "arrow" | "chevron" | "minimal";

export interface DepthTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Built-in label preset when `children` is omitted. @default "text" */
  variant?: ButtonVariant;
}

export interface DepthIndicatorsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional custom render function for each step indicator button. */
  renderDot?: (props: {
    index: number;
    label: string;
    active: boolean;
    select: () => void;
  }) => React.ReactNode;
}

export interface ControlsProps {
  buttonVariant: ButtonVariant;
  indicators: boolean;
  className?: string;
}

const BUTTON_LABELS: Record<ButtonVariant, { prev: string; next: string }> = {
  text: { prev: "Prev", next: "Next" },
  arrow: { prev: "← Prev", next: "Next →" },
  chevron: { prev: "‹ Prev", next: "Next ›" },
  minimal: { prev: "‹", next: "›" },
};

function DepthTriggerButton({
  dataAttr,
  disabled,
  ariaLabel,
  defaultLabel,
  children,
  onClick,
  action,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  dataAttr: "prev" | "next";
  disabled: boolean;
  ariaLabel?: string;
  defaultLabel: string;
  action: () => void;
}) {
  return (
    <button
      type="button"
      {...(dataAttr === "prev" ? { "data-unfold-prev": "" } : { "data-unfold-next": "" })}
      aria-disabled={disabled ? "true" : "false"}
      aria-label={ariaLabel}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) {
          action();
        }
      }}
      {...rest}
    >
      {children ?? defaultLabel}
    </button>
  );
}

/**
 * Headless "Previous step" trigger button wired to `<Depth>` context.
 * Can be placed anywhere inside `<Depth>` when building custom control bars.
 */
export function DepthPrev({
  variant = "text",
  children,
  onClick,
  ...rest
}: DepthTriggerProps) {
  const context = useContext(DepthContext);
  if (!context) return null;

  const { selectedIndex, isFirst, back, labels } = context;
  const defaultLabel = (BUTTON_LABELS[variant] || BUTTON_LABELS.text).prev;

  return (
    <DepthTriggerButton
      dataAttr="prev"
      disabled={isFirst}
      ariaLabel={!isFirst ? `Go back to step: ${labels[selectedIndex - 1]}` : undefined}
      defaultLabel={defaultLabel}
      action={back}
      onClick={onClick}
      {...rest}
    >
      {children}
    </DepthTriggerButton>
  );
}

/**
 * Headless "Next step" trigger button wired to `<Depth>` context.
 * Can be placed anywhere inside `<Depth>` when building custom control bars.
 */
export function DepthNext({
  variant = "text",
  children,
  onClick,
  ...rest
}: DepthTriggerProps) {
  const context = useContext(DepthContext);
  if (!context) return null;

  const { selectedIndex, isLast, advance, labels } = context;
  const defaultLabel = (BUTTON_LABELS[variant] || BUTTON_LABELS.text).next;

  return (
    <DepthTriggerButton
      dataAttr="next"
      disabled={isLast}
      ariaLabel={!isLast ? `Advance to step: ${labels[selectedIndex + 1]}` : undefined}
      defaultLabel={defaultLabel}
      action={advance}
      onClick={onClick}
      {...rest}
    >
      {children}
    </DepthTriggerButton>
  );
}

/**
 * Headless step indicator dots (`role="tablist"`) with WAI-ARIA keyboard
 * navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
 */
export function DepthIndicators({ renderDot, onKeyDown, ...rest }: DepthIndicatorsProps) {
  const context = useContext(DepthContext);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  if (!context) return null;

  const { selectedIndex, totalSteps, goTo, labels } = context;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;

    let targetIndex: number | null = null;
    if (e.key === "ArrowRight") {
      targetIndex = (selectedIndex + 1) % totalSteps;
    } else if (e.key === "ArrowLeft") {
      targetIndex = (selectedIndex - 1 + totalSteps) % totalSteps;
    } else if (e.key === "Home") {
      targetIndex = 0;
    } else if (e.key === "End") {
      targetIndex = totalSteps - 1;
    }

    if (targetIndex !== null) {
      e.preventDefault();
      goTo(targetIndex);
      tabRefs.current[targetIndex]?.focus();
    }
  };

  return (
    <div
      data-unfold-indicators
      role="tablist"
      aria-label="Walkthrough steps"
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {Array.from({ length: totalSteps }).map((_, i) => {
        const active = i === selectedIndex;
        const label = labels[i] || `Step ${i + 1}`;
        if (renderDot) {
          return (
            <React.Fragment key={i}>
              {renderDot({ index: i, label, active, select: () => goTo(i) })}
            </React.Fragment>
          );
        }

        return (
          <button
            key={i}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            tabIndex={active ? 0 : -1}
            aria-selected={active}
            data-unfold-dot
            data-active={active ? "true" : undefined}
            aria-label={`Go to step: ${label}`}
            onClick={() => goTo(i)}
          />
        );
      })}
    </div>
  );
}

export function Controls({ buttonVariant, indicators, className }: ControlsProps) {
  const context = useContext(DepthContext);
  if (!context) return null;

  return (
    <div data-unfold-controls data-button-variant={buttonVariant} className={className}>
      <DepthPrev variant={buttonVariant} />
      {indicators && <DepthIndicators />}
      <DepthNext variant={buttonVariant} />
    </div>
  );
}

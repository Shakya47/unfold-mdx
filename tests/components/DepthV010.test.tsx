import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, fireEvent, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import {
  Depth,
  DepthLevel,
  DepthCode,
  DepthSlot,
  DepthVisual,
  VisualSnapshot,
  VisualRegion,
  DepthPrev,
  DepthNext,
  DepthIndicators,
  useDepth,
} from "../../src/index.js";

describe("@unfold-mdx/react v0.1.0 features", () => {
  it("supports className, style (preserving --unfold-ratio), and classNames", () => {
    const { container } = render(
      <Depth
        ratio={0.6}
        className="custom-root"
        style={{ backgroundColor: "rgb(10, 20, 30)" }}
        classNames={{
          root: "slot-root",
          panes: "slot-panes",
          prose: "slot-prose",
          code: "slot-code",
          controls: "slot-controls",
        }}
      >
        <DepthLevel label="One">Hello world.</DepthLevel>
        <DepthCode lang="ts">{"const x = 1;"}</DepthCode>
      </Depth>
    );

    const root = container.querySelector("[data-unfold-root]") as HTMLElement;
    expect(root).toHaveClass("custom-root", "slot-root");
    expect(root.style.backgroundColor).toBe("rgb(10, 20, 30)");
    expect(root.style.getPropertyValue("--unfold-ratio")).toBe("0.6");
    expect(container.querySelector("[data-unfold-panes]")).toHaveClass("slot-panes");
    expect(container.querySelector('[data-unfold-pane="prose"]')).toHaveClass("slot-prose");
    expect(container.querySelector('[data-unfold-pane="code"]')).toHaveClass("slot-code");
    expect(container.querySelector("[data-unfold-controls]")).toHaveClass("slot-controls");
  });

  it("throws a clear error when useDepth() is called outside <Depth>", () => {
    function Broken() {
      useDepth();
      return null;
    }
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Broken />)).toThrow(/useDepth\(\) must be used inside a <Depth>/);
    spy.mockRestore();
  });

  it("supports custom controls placement via controls={false}, useDepth(), and headless triggers", async () => {
    const user = userEvent.setup();
    function TopBar() {
      const { selectedIndex, totalSteps, labels } = useDepth();
      return (
        <div data-testid="top-bar">
          <span data-testid="status">{`${selectedIndex + 1}/${totalSteps}: ${labels[selectedIndex]}`}</span>
          <DepthPrev>Back</DepthPrev>
          <DepthIndicators />
          <DepthNext>Forward</DepthNext>
        </div>
      );
    }

    const { getByTestId, container } = render(
      <Depth controls={false} defaultIndex={0}>
        <TopBar />
        <DepthLevel label="Intro">First step.</DepthLevel>
        <DepthLevel label="Middle">First step. Second step.</DepthLevel>
        <DepthLevel label="End">First step. Second step. Third step.</DepthLevel>
      </Depth>
    );

    expect(container.querySelector("[data-unfold-controls]")).not.toBeInTheDocument();
    expect(getByTestId("status")).toHaveTextContent("1/3: Intro");

    await user.click(container.querySelector("[data-unfold-next]")!);
    expect(getByTestId("status")).toHaveTextContent("2/3: Middle");

    // Keyboard navigation on tablist
    const tabs = container.querySelectorAll('[role="tab"]');
    (tabs[1] as HTMLElement).focus();
    fireEvent.keyDown(container.querySelector('[role="tablist"]')!, { key: "End" });
    expect(getByTestId("status")).toHaveTextContent("3/3: End");

    fireEvent.keyDown(container.querySelector('[role="tablist"]')!, { key: "ArrowLeft" });
    expect(getByTestId("status")).toHaveTextContent("2/3: Middle");
  });

  it("supports paneOrder='code-prose' (T11) in DOM and data attribute", () => {
    const { container } = render(
      <Depth paneOrder="code-prose" orientation="horizontal">
        <DepthLevel label="Step 1">Prose content.</DepthLevel>
        <DepthCode lang="js">{"console.log(1);"}</DepthCode>
      </Depth>
    );

    const root = container.querySelector("[data-unfold-root]");
    expect(root).toHaveAttribute("data-pane-order", "code-prose");

    const panes = container.querySelectorAll("[data-unfold-pane]");
    expect(panes[0]).toHaveAttribute("data-unfold-pane", "code");
    expect(panes[1]).toHaveAttribute("data-unfold-pane", "prose");
  });

  it("supports T11 paneOrder in vertical, single-pane, default, and SSR modes", () => {
    const { container: vertical } = render(
      <Depth paneOrder="code-prose" orientation="vertical">
        <DepthLevel label="Step 1">Prose content.</DepthLevel>
        <DepthCode lang="js">{"console.log(1);"}</DepthCode>
      </Depth>
    );
    const vPanes = vertical.querySelectorAll("[data-unfold-pane]");
    expect(vPanes[0]).toHaveAttribute("data-unfold-pane", "code");
    expect(vPanes[1]).toHaveAttribute("data-unfold-pane", "prose");

    const { container: singleProse } = render(
      <Depth paneOrder="code-prose" show="prose">
        <DepthLevel label="Step 1">Prose only.</DepthLevel>
        <DepthCode lang="js">{"console.log(1);"}</DepthCode>
      </Depth>
    );
    expect(singleProse.querySelectorAll("[data-unfold-pane]")).toHaveLength(1);
    expect(singleProse.querySelector('[data-unfold-pane="prose"]')).toBeInTheDocument();

    const ssrHtml = renderToString(
      <Depth paneOrder="code-prose">
        <DepthLevel label="Step 1">Prose content.</DepthLevel>
        <DepthCode lang="js">{"console.log(1);"}</DepthCode>
      </Depth>
    );
    expect(ssrHtml.indexOf("<pre")).toBeLessThan(ssrHtml.indexOf("data-depth-level"));
  });

  it("supports gridLayout='2-left-1-right' with <DepthSlot> synced to step", async () => {
    const user = userEvent.setup();
    const { container, getByTestId } = render(
      <Depth gridLayout="2-left-1-right">
        <DepthLevel label="One">Step one.</DepthLevel>
        <DepthLevel label="Two">Step one. Step two.</DepthLevel>
        <DepthCode lang="ts">{"let a = 1;"}</DepthCode>
        <DepthCode lang="ts">{"let a = 1;\nlet b = 2;"}</DepthCode>
        <DepthSlot area="right">
          {({ selectedIndex }) => <div data-testid="diagram">{`Diagram step ${selectedIndex}`}</div>}
        </DepthSlot>
      </Depth>
    );

    expect(container.querySelector("[data-unfold-root]")).toHaveAttribute(
      "data-grid-layout",
      "2-left-1-right"
    );
    expect(container.querySelector('[data-unfold-area="right"]')).toBeInTheDocument();
    expect(getByTestId("diagram")).toHaveTextContent("Diagram step 0");

    await user.click(container.querySelector("[data-unfold-next]")!);
    expect(getByTestId("diagram")).toHaveTextContent("Diagram step 1");
  });

  it("supports resizable split-pane divider with keyboard and double-click reset", () => {
    const onRatioChange = vi.fn();
    const { container } = render(
      <Depth resizable ratio={0.5} minRatio={0.25} maxRatio={0.75} onRatioChange={onRatioChange}>
        <DepthLevel label="One">Prose.</DepthLevel>
        <DepthCode lang="ts">{"const x = 1;"}</DepthCode>
      </Depth>
    );

    const separator = container.querySelector('[role="separator"]')!;
    expect(separator).toBeInTheDocument();
    expect(separator).toHaveAttribute("aria-valuenow", "50");

    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(onRatioChange).toHaveBeenLastCalledWith(0.55);
    expect(separator).toHaveAttribute("aria-valuenow", "55");

    fireEvent.keyDown(separator, { key: "End" });
    expect(onRatioChange).toHaveBeenLastCalledWith(0.75);

    fireEvent.doubleClick(separator);
    expect(onRatioChange).toHaveBeenLastCalledWith(0.5);
  });

  it.each(["2-left-1-right", "1-left-2-right"] as const)("resizes the left column in the %s grid", (gridLayout) => {
    const { container } = render(
      <Depth gridLayout={gridLayout} orientation="vertical" paneOrder="code-prose" resizable>
        <DepthLevel label="One">Prose.</DepthLevel>
        <DepthCode lang="ts" label="One">{"const x = 1;"}</DepthCode>
        <DepthSlot area="right">Diagram</DepthSlot>
      </Depth>
    );

    const separator = within(container).getByRole("separator");
    expect(separator).toHaveAttribute("aria-orientation", "vertical");
    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(container.querySelector<HTMLElement>("[data-unfold-root]")?.style.getPropertyValue("--unfold-ratio")).toBe("0.55");
  });

  it("resizes stacked prose and code with the up and down keys", () => {
    const { container } = render(
      <Depth orientation="vertical" resizable>
        <DepthLevel label="One">Prose.</DepthLevel>
        <DepthCode lang="ts" label="One">{"const x = 1;"}</DepthCode>
      </Depth>
    );

    const separator = within(container).getByRole("separator");
    expect(separator).toHaveAttribute("aria-orientation", "horizontal");
    fireEvent.keyDown(separator, { key: "ArrowDown" });
    expect(container.querySelector<HTMLElement>("[data-unfold-root]")?.style.getPropertyValue("--unfold-ratio")).toBe("0.55");
  });

  it("supports DepthVisual, VisualSnapshot, VisualRegion, and SVG target highlights (T12)", async () => {
    const user = userEvent.setup();
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const { container } = render(
      <Depth>
        <DepthLevel label="Init">Start.</DepthLevel>
        <DepthLevel label="Route">Start. Route added.</DepthLevel>
        <DepthSlot area="right">
          <DepthVisual
            targets={{ 0: ["nodeA"], 1: ["missingNode"] }}
            targetLabels={{ 0: "Node A active", 1: "Route edge active" }}
          >
            <VisualSnapshot>
              <svg>
                <g id="flowchart-nodeA-0" />
                <path id="L-nodeA-nodeB-0" />
              </svg>
              <VisualRegion
                step={1}
                bounds={{ x: 0.2, y: 0.3, width: 0.4, height: 0.25 }}
                label="Highlighted route region"
              />
            </VisualSnapshot>
          </DepthVisual>
        </DepthSlot>
      </Depth>
    );

    const visual = container.querySelector("[data-unfold-visual]")!;
    expect(visual.querySelector("#flowchart-nodeA-0")).toHaveAttribute(
      "data-unfold-visual-highlight",
      "true"
    );
    expect(visual.querySelector("#L-nodeA-nodeB-0")).not.toHaveAttribute(
      "data-unfold-visual-highlight"
    );
    expect(container.querySelector("[data-unfold-visual-status]")).toHaveTextContent(
      "Node A active"
    );
    expect(container.querySelector("[data-unfold-region]")).not.toBeInTheDocument();

    // Advance to step 1 -> VisualRegion activates, missingNode triggers fallback + dev warning
    await user.click(container.querySelector("[data-unfold-next]")!);
    const region = container.querySelector("[data-unfold-region]") as HTMLElement;
    expect(region).toBeInTheDocument();
    expect(region).toHaveAttribute("aria-label", "Highlighted route region");
    expect(region.style.left).toBe("20%");
    expect(region.style.top).toBe("30%");
    expect(visual).toHaveAttribute("data-unfold-visual-fallback", "missing-target");
    expect(warnSpy).toHaveBeenCalled();

    warnSpy.mockRestore();
  });
});

describe("Release fixes", () => {
  function StepBar({ id }: { id: string }) {
    const { selectedIndex, totalSteps } = useDepth();
    return (
      <div data-testid={id}>
        {selectedIndex + 1}/{totalSteps}
        <DepthNext />
      </div>
    );
  }

  const childOrder = (root: Element) =>
    Array.from(root.children)
      .map((el) =>
        el.getAttribute("data-testid") ??
        (el.hasAttribute("data-unfold-announcer") ? "announcer" :
          el.hasAttribute("data-unfold-panes") ? "panes" : el.tagName.toLowerCase())
      )
      .filter((name) => name !== "announcer");

  it("renders custom children in their JSX position relative to the panes", () => {
    const { container } = render(
      <Depth controls={false}>
        <StepBar id="header" />
        <DepthLevel label="A">One.</DepthLevel>
        <DepthLevel label="B">One. Two.</DepthLevel>
        <DepthCode lang="js">{"a"}</DepthCode>
        <DepthCode lang="js">{"a\nb"}</DepthCode>
        <StepBar id="footer" />
      </Depth>
    );
    const root = container.querySelector("[data-unfold-root]")!;
    expect(childOrder(root)).toEqual(["header", "panes", "footer"]);
  });

  it("keeps custom children in JSX position in the server fallback", () => {
    const html = renderToString(
      <Depth controls={false}>
        <StepBar id="header" />
        <DepthLevel label="A">One.</DepthLevel>
        <DepthCode lang="js">{"a"}</DepthCode>
        <StepBar id="footer" />
      </Depth>
    );
    const host = document.createElement("div");
    host.innerHTML = html;
    const root = host.querySelector("[data-unfold-root]")!;
    const order = Array.from(root.children).map(
      (el) => el.getAttribute("data-testid") ?? (el.hasAttribute("data-depth-level") ? "level" : el.tagName.toLowerCase())
    );
    expect(order).toEqual(["header", "level", "pre", "footer"]);
  });

  it("clamps out-of-range defaultIndex and selectedIndex", () => {
    const { container, rerender } = render(
      <Depth defaultIndex={5}>
        <DepthLevel label="A">One.</DepthLevel>
        <DepthLevel label="B">One. Two.</DepthLevel>
      </Depth>
    );
    const root = container.querySelector("[data-unfold-root]")!;
    expect(root).toHaveAttribute("data-level", "1");
    expect(root).toHaveAttribute("aria-label", "B");
    expect(container.querySelector("[data-unfold-announcer]")).toHaveTextContent("Step 2 of 2: B");

    rerender(
      <Depth selectedIndex={-3} onChange={() => {}}>
        <DepthLevel label="A">One.</DepthLevel>
        <DepthLevel label="B">One. Two.</DepthLevel>
      </Depth>
    );
    expect(container.querySelector("[data-unfold-root]")).toHaveAttribute("data-level", "0");
  });
});

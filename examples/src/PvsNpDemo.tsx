import { useEffect, useId, useRef, useState } from "react";
import { Depth, DepthLevel } from "@unfold-mdx/react";
import { renderMermaidDiagram } from "./mermaidRender.ts";

type ViewMode = "graph" | "prose";
type Orientation = "horizontal" | "vertical";
type DiagramSide = "left" | "right";
type ButtonVariant = "arrow" | "text" | "chevron" | "minimal";
type NodeId = "SAT" | "VERIFY" | "SEARCH" | "P" | "NP" | "QUESTION";

interface ComplexityStep {
  label: string;
  activeNodes: NodeId[];
  activeEdges: number[];
  complete?: boolean;
}

const narrative = [
  "3-SAT asks whether an assignment can satisfy every clause. This toy formula is (x ∨ y ∨ z) ∧ (¬x ∨ y ∨ z) ∧ (x ∨ ¬y ∨ z).",
  "Try x=true, y=false, z=true. All three clauses are true, so this assignment is a short certificate.",
  "Checking the clauses takes polynomial time. P contains problems solvable in polynomial time; NP contains problems whose yes-answers have certificates verifiable in polynomial time. NP does not mean “not polynomial.”",
  "Finding a certificate is different: brute force may test 2ⁿ assignments. That is a brute-force upper bound, not proof every algorithm needs exponential time.",
  "3-SAT is NP-complete. A polynomial-time solver for it would put every NP problem in P; P is already a subset of NP.",
  "So, does P equal NP? We do not know. P ≠ NP remains unproved; this walkthrough explains the question, not its answer.",
];

const stepData: ComplexityStep[] = [
  { label: "Meet the 3-SAT problem", activeNodes: ["SAT"], activeEdges: [] },
  { label: "Verify a candidate", activeNodes: ["VERIFY"], activeEdges: [0] },
  { label: "Connect verification to NP", activeNodes: ["NP"], activeEdges: [1] },
  { label: "Compare finding with checking", activeNodes: ["SEARCH"], activeEdges: [2] },
  { label: "See why 3-SAT matters", activeNodes: ["SAT", "P", "NP"], activeEdges: [3, 4] },
  { label: "State the open question", activeNodes: ["QUESTION"], activeEdges: [5, 6], complete: true },
];

const buildGraph = (step: ComplexityStep) => {
  const lines = [
    "flowchart TB",
    '    SAT["3-SAT<br/>NP-complete"]',
    '    VERIFY["VERIFY<br/>check assignment"]',
    '    SEARCH["FIND<br/>2^n brute force"]',
    '    P["P<br/>solve fast"]',
    '    NP["NP<br/>verify fast"]',
    '    QUESTION["P = NP?<br/>OPEN"]',
    "    SAT --> VERIFY",
    "    VERIFY --> NP",
    "    SAT --> SEARCH",
    '    SEARCH -. "if poly-time" .-> P',
    "    P -->|subset| NP",
    "    P --> QUESTION",
    "    NP --> QUESTION",
    "    classDef current fill:#dce9cf,stroke:#6f8b51,stroke-width:2px,color:#34432d;",
    "    classDef open fill:#fff2d8,stroke:#c6a05a,stroke-width:2px,color:#6b542b;",
    "    class QUESTION open;",
    step.activeNodes.length > 0 ? `    class ${step.activeNodes.join(",")} current;` : "",
    step.activeEdges.length > 0
      ? `    linkStyle ${step.activeEdges.join(",")} stroke:#718d55,stroke-width:2px;`
      : "",
  ];

  return lines.filter(Boolean).join("\n");
};

const steps = stepData.map((step, index) => ({
  ...step,
  prose: narrative.slice(0, index + 1).join(" "),
  graph: buildGraph(step),
}));

export default function PvsNpDemo() {
  const [configVisible, setConfigVisible] = useState(false);
  const [view, setView] = useState<ViewMode>("graph");
  const [orientation, setOrientation] = useState<Orientation>("horizontal");
  const [diagramSide, setDiagramSide] = useState<DiagramSide>("right");
  const [ratio, setRatio] = useState<"50" | "60">("50");
  const [buttonVariant, setButtonVariant] = useState<ButtonVariant>("arrow");
  const [indicators, setIndicators] = useState(true);
  const [animate, setAnimate] = useState(true);
  const [highlight, setHighlight] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [diagramSvg, setDiagramSvg] = useState("");
  const [diagramError, setDiagramError] = useState(false);
  const [diagramReady, setDiagramReady] = useState(false);
  const diagramRef = useRef<HTMLDivElement>(null);
  const reactId = useId().replace(/:/g, "");

  useEffect(() => {
    if (view !== "graph") return;
    const element = diagramRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setDiagramReady(true);
        observer.disconnect();
      }
    }, { rootMargin: "120px" });

    observer.observe(element);
    return () => observer.disconnect();
  }, [view]);

  useEffect(() => {
    if (!diagramReady) return;
    let cancelled = false;
    setDiagramError(false);

    void renderMermaidDiagram(
      `pvsnp-graph-${reactId}-${selectedIndex}`,
      steps[selectedIndex].graph,
    )
      .then((svg) => {
        if (!cancelled) setDiagramSvg(svg);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("Unable to render the P vs NP concept map.", error);
        setDiagramError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [diagramReady, reactId, selectedIndex]);

  return (
    <div className="demo-card complexity-demo">
      <div className="demo-header">
        <div>
          <span className="demo-eyebrow">COMPUTATIONAL COMPLEXITY · OPEN PROBLEM</span>
          <h2>What does P vs NP ask?</h2>
        </div>
        <button
          className="config-toggle"
          type="button"
          aria-expanded={configVisible}
          aria-controls="pvsnp-config"
          onClick={() => setConfigVisible((visible) => !visible)}
        >
          <span aria-hidden="true">☷</span>
          {configVisible ? "Hide props" : "Props"}
          <span className="config-demo-label" aria-hidden="true">DEMO ONLY</span>
          <span className="toggle-chevron" aria-hidden="true">{configVisible ? "−" : "+"}</span>
        </button>
      </div>
      <p className="demo-desc">
        See why a proposed solution can be quick to check while finding one may be harder—and why P vs NP is still open.
      </p>

      <div className="config-panel" id="pvsnp-config" hidden={!configVisible}>
        <p className="config-note">
          These controls preview <code>Depth</code> props and surrounding diagram layout. The panel itself is not part of the package.
        </p>
        <div className="config-group">
          <label className="config-label">What to show</label>
          <div className="config-row">
            <label className="config-item">
              <span className="item-label">View</span>
              <select className="cfg-select" value={view} onChange={(event) => setView(event.target.value as ViewMode)}>
                <option value="graph">Prose + concept map</option>
                <option value="prose">Prose only</option>
              </select>
            </label>
            <label className="config-item">
              <span className="item-label">Layout</span>
              <select className="cfg-select" value={orientation} onChange={(event) => setOrientation(event.target.value as Orientation)}>
                <option value="horizontal">Side by side</option>
                <option value="vertical">Stacked</option>
              </select>
            </label>
            <label className="config-item">
              <span className="item-label">Map side</span>
              <select
                className="cfg-select"
                value={diagramSide}
                disabled={orientation === "vertical" || view === "prose"}
                onChange={(event) => setDiagramSide(event.target.value as DiagramSide)}
              >
                <option value="right">Right</option>
                <option value="left">Left</option>
              </select>
            </label>
            <label className="config-item">
              <span className="item-label">Pane ratio</span>
              <select
                className="cfg-select"
                value={ratio}
                disabled={orientation === "vertical" || view === "prose"}
                onChange={(event) => setRatio(event.target.value as "50" | "60")}
              >
                <option value="50">Even split</option>
                <option value="60">More prose</option>
              </select>
            </label>
          </div>
        </div>

        <div className="config-group">
          <label className="config-label">Navigation & effects</label>
          <div className="config-row">
            <label className="config-item">
              <span className="item-label">Button style</span>
              <select className="cfg-select" value={buttonVariant} onChange={(event) => setButtonVariant(event.target.value as ButtonVariant)}>
                <option value="arrow">Arrow</option>
                <option value="chevron">Chevron</option>
                <option value="text">Text</option>
                <option value="minimal">Minimal</option>
              </select>
            </label>
            <div className="config-item checkboxes-row">
              <label className="checkbox-label">
                <input type="checkbox" checked={indicators} onChange={(event) => setIndicators(event.target.checked)} />
                Step indicators
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={animate} onChange={(event) => setAnimate(event.target.checked)} />
                Animation
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={highlight} onChange={(event) => setHighlight(event.target.checked)} />
                Diff highlights
              </label>
            </div>
          </div>
        </div>
      </div>

      <div
        className="algorithm-layout"
        data-layout={orientation}
        data-view={view}
        data-diagram-side={diagramSide}
        data-ratio={ratio}
      >
        <div className="algorithm-prose">
          <div className="algorithm-pane-label"><span>THE EXPLANATION</span><span>{String(selectedIndex + 1).padStart(2, "0")} / {steps.length}</span></div>
          <div className="algorithm-depth">
            <Depth
              selectedIndex={selectedIndex}
              onChange={setSelectedIndex}
              show="prose"
              orientation={orientation}
              indicators={indicators}
              buttonVariant={buttonVariant}
              animate={animate}
              highlight={highlight}
            >
              {steps.map((step) => <DepthLevel key={step.label} label={step.label}>{step.prose}</DepthLevel>)}
            </Depth>
          </div>
        </div>

        {view === "graph" && (
          <div className="algorithm-graph">
            <div className="algorithm-pane-label"><span>FIND VS VERIFY</span><span className="mermaid-badge">MERMAID</span></div>
            <div className="graph-stage" ref={diagramRef} aria-label={`P versus NP concept map, step ${selectedIndex + 1} of ${steps.length}`}>
              {diagramError ? (
                <p className="diagram-error" role="alert">The concept map could not be rendered.</p>
              ) : diagramSvg ? (
                <div className="graph-render" role="img" aria-label="Concept map comparing polynomial-time solving and verification, ending with the open P versus NP question" dangerouslySetInnerHTML={{ __html: diagramSvg }} />
              ) : (
                <p className="diagram-loading" role="status">Drawing the concept map…</p>
              )}
            </div>
            <div className="graph-caption">
              <span className="diagram-caption-dot" />
              {steps[selectedIndex].complete
                ? "P = NP? remains open; P ≠ NP has not been proved."
                : "Highlighted nodes follow the current idea."}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

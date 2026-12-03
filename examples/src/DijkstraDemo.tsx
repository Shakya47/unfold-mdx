import { useEffect, useId, useRef, useState } from "react";
import { Depth, DepthCode, DepthLevel, DepthVisual } from "@unfold-mdx/react";
import { renderMermaidDiagram } from "./mermaidRender.ts";

export default function DijkstraDemo() {
  const [configVisible, setConfigVisible] = useState(false);
  const [view, setView] = useState<ViewMode>("graph");
  const [orientation, setOrientation] = useState<Orientation>("horizontal");
  const [graphDirection, setGraphDirection] = useState<GraphDirection>("TB");
  const [diagramSide, setDiagramSide] = useState<DiagramSide>("right");
  const [paneOrder, setPaneOrder] = useState<PaneOrder>("prose-code");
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
    const narrowScreen = window.matchMedia("(max-width: 680px)");
    const updateDirection = () => setGraphDirection("TB");
    updateDirection();
    narrowScreen.addEventListener("change", updateDirection);
    return () => narrowScreen.removeEventListener("change", updateDirection);
  }, []);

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
      `dijkstra-graph-${reactId}-${selectedIndex}-${graphDirection}`,
      buildGraph(stepData[selectedIndex], graphDirection),
    )
      .then((svg) => {
        if (!cancelled) setDiagramSvg(svg);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("Unable to render the Dijkstra graph.", error);
        setDiagramError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [diagramReady, graphDirection, reactId, selectedIndex]);

  return (
    <div className="demo-card algorithm-demo">
      <div className="demo-header">
        <div>
          <span className="demo-eyebrow">ALGORITHM WALKTHROUGH · COMPUTER SCIENCE</span>
          <h2>How does Dijkstra find a shortest path?</h2>
        </div>
        <button
          className="config-toggle"
          type="button"
          aria-expanded={configVisible}
          aria-controls="dijkstra-config"
          onClick={() => setConfigVisible((visible) => !visible)}
        >
          <span aria-hidden="true">☷</span>
          {configVisible ? "Hide props" : "Props"}
          <span className="config-demo-label" aria-hidden="true">DEMO ONLY</span>
          <span className="toggle-chevron" aria-hidden="true">{configVisible ? "−" : "+"}</span>
        </button>
      </div>
      <p className="demo-desc">
        Find the quickest way across a neighborhood map. Each step explains one decision and shows
        how the travel times change.
      </p>

      <div className="config-panel" id="dijkstra-config" hidden={!configVisible}>
        <p className="config-note">
          These demo controls preview <code>Depth</code> props and the surrounding diagram layout. The panel itself is not part of the package.
        </p>
        <div className="config-group">
          <label className="config-label">Demo wrapper layout</label>
          <div className="config-row">
            <label className="config-item">
              <span className="item-label">View</span>
              <select className="cfg-select" value={view} onChange={(event) => setView(event.target.value as ViewMode)}>
                <option value="graph">Prose + dry run + map</option>
                <option value="prose">Prose + dry run</option>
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
              <span className="item-label">Split ratio</span>
              <select
                className="cfg-select"
                value={ratio}
                disabled={orientation === "vertical" || view === "prose"}
                onChange={(event) => setRatio(event.target.value as "50" | "60")}
              >
                <option value="50">50 / 50</option>
                <option value="60">60 / 40</option>
              </select>
            </label>
          </div>
        </div>

        <div className="config-group">
          <label className="config-label">&lt;Depth&gt; props</label>
          <div className="config-row">
            <label className="config-item">
              <span className="item-label"><code>orientation</code></span>
              <select className="cfg-select" value={orientation} onChange={(event) => setOrientation(event.target.value as Orientation)}>
                <option value="horizontal">horizontal</option>
                <option value="vertical">vertical</option>
              </select>
            </label>
            <label className="config-item">
              <span className="item-label"><code>paneOrder</code></span>
              <select
                className="cfg-select"
                value={paneOrder}
                onChange={(event) => setPaneOrder(event.target.value as PaneOrder)}
              >
                <option value="prose-code">prose-code</option>
                <option value="code-prose">code-prose</option>
              </select>
            </label>
            <label className="config-item">
              <span className="item-label"><code>buttonVariant</code></span>
              <select className="cfg-select" value={buttonVariant} onChange={(event) => setButtonVariant(event.target.value as ButtonVariant)}>
                <option value="arrow">arrow</option>
                <option value="chevron">chevron</option>
                <option value="text">text</option>
                <option value="minimal">minimal</option>
              </select>
            </label>
            <div className="config-item checkboxes-row">
              <label className="checkbox-label">
                <input type="checkbox" checked={indicators} onChange={(event) => setIndicators(event.target.checked)} />
                <code>indicators</code>
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={animate} onChange={(event) => setAnimate(event.target.checked)} />
                <code>animate</code>
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={highlight} onChange={(event) => setHighlight(event.target.checked)} />
                <code>highlight</code>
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
          <div className="algorithm-pane-label"><span>EXPLANATION + DRY RUN TABLE</span><span>{String(selectedIndex + 1).padStart(2, "0")} / {steps.length}</span></div>
          <div className="algorithm-depth">
            <Depth
              selectedIndex={selectedIndex}
              onChange={setSelectedIndex}
              show={selectedIndex === 0 ? "prose" : "both"}
              orientation={orientation}
              paneOrder={paneOrder}
              indicators={indicators}
              buttonVariant={buttonVariant}
              animate={animate}
              highlight={highlight && selectedIndex > 0}
            >
              {steps.flatMap((step) => [
                <DepthLevel key={step.label} label={step.label}>{step.prose}</DepthLevel>,
                <DepthCode key={`${step.label}-dry-run`} label={step.label} lang="text">{step.dryRun}</DepthCode>,
              ])}
            </Depth>
          </div>
        </div>

        {view === "graph" && (
          <div className="algorithm-graph">
            <div className="algorithm-pane-label"><span>NEIGHBORHOOD MAP</span><span className="mermaid-badge">MERMAID</span></div>
            <DepthVisual
              step={selectedIndex}
              targets={Object.fromEntries(
                stepData.map((s, idx) => [idx, s.active ? [s.active] : []])
              )}
              targetLabels={Object.fromEntries(
                stepData.map((s, idx) => [idx, s.insight])
              )}
            >
              <div
                className="graph-stage"
                ref={diagramRef}
                aria-label={`Neighborhood map, step ${selectedIndex + 1} of ${steps.length}`}
              >
                {diagramError ? (
                  <p className="diagram-error" role="alert">The neighborhood map could not be rendered.</p>
                ) : diagramSvg ? (
                  <div
                    className="graph-render"
                    role="img"
                    aria-label={`Neighborhood road map. Road labels show travel minutes; place labels show the best known travel time from Home. ${steps[selectedIndex].insight}`}
                    dangerouslySetInnerHTML={{ __html: diagramSvg }}
                  />
                ) : (
                  <p className="diagram-loading" role="status">Drawing the map…</p>
                )}
              </div>
            </DepthVisual>
            <div className="graph-caption" aria-live="polite">
              <span className="diagram-caption-dot" aria-hidden="true" />
              <span className="graph-caption-label">{steps[selectedIndex].complete ? "FASTEST ROUTE" : "THIS STEP"}</span>
              <span>{steps[selectedIndex].insight}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Types, Data & Helpers ── */

type ViewMode = "graph" | "prose";
type Orientation = "horizontal" | "vertical";
type GraphDirection = "LR" | "TB";
type DiagramSide = "left" | "right";
type PaneOrder = "prose-code" | "code-prose";
type ButtonVariant = "arrow" | "text" | "chevron" | "minimal";
type PlaceId = "H" | "P" | "C" | "M" | "K" | "L";

interface AlgorithmStep {
  label: string;
  explanation: string;
  insight: string;
  dryRun: string;
  distances: Record<PlaceId, string>;
  settled: PlaceId[];
  active: PlaceId | null;
  activeEdges: number[];
  complete?: boolean;
}

const places: PlaceId[] = ["H", "P", "C", "M", "K", "L"];
const fastestRoute: PlaceId[] = ["H", "P", "C", "M", "L"];
const placeNames: Record<PlaceId, string> = {
  H: "Home",
  P: "Park",
  C: "Cafe",
  M: "Museum",
  K: "Market",
  L: "Library",
};
const roads: [PlaceId, PlaceId, number][] = [
  ["H", "P", 1],
  ["H", "C", 4],
  ["P", "C", 2],
  ["P", "M", 5],
  ["C", "M", 1],
  ["C", "L", 7],
  ["M", "L", 3],
  ["P", "K", 4],
  ["K", "L", 3],
];

function formatDryRunRow(from: string, to: string, candidate: string, previous: string, result: string) {
  return `${from.padEnd(8)}${to.padEnd(10)}${candidate.padEnd(10)}${previous.padEnd(10)}${result}`;
}

const dryRunSections = {
  home: [
    formatDryRunRow("Home", "Park", "1", "-", "Set"),
    formatDryRunRow("Home", "Cafe", "4", "-", "Set"),
  ],
  park: [
    formatDryRunRow("Park", "Cafe", "3", "4", "Improve"),
    formatDryRunRow("Park", "Museum", "6", "-", "Set"),
    formatDryRunRow("Park", "Market", "5", "-", "Set"),
  ],
  cafe: [
    formatDryRunRow("Cafe", "Museum", "4", "6", "Improve"),
    formatDryRunRow("Cafe", "Library", "10", "-", "Set"),
  ],
  museum: [
    formatDryRunRow("Museum", "Library", "7", "10", "Improve"),
  ],
  market: [
    formatDryRunRow("Market", "Library", "8", "7", "Keep 7"),
  ],
};

function buildDryRunTable(...sections: string[][]) {
  return [
    formatDryRunRow("From", "To", "Try (min)", "Old (min)", "Result"),
    formatDryRunRow("----", "--", "---------", "---------", "------"),
    ...sections.flat(),
  ].join("\n");
}

function buildGraph(step: AlgorithmStep, direction: GraphDirection) {
  const nodeLines = places.map((place) =>
    `    ${place}["${placeNames[place]}<br/>${step.distances[place] === "?" ? "?" : `${step.distances[place]} min`}"]`,
  );
  const edgeLines = roads.map(([from, to, minutes]) => `    ${from} ---|${minutes} min| ${to}`);
  const classes = [
    step.settled.length > 0 ? `    class ${step.settled.join(",")} settled;` : "",
    step.active ? `    class ${step.active} active;` : "",
    step.complete ? `    class ${fastestRoute.join(",")} route;` : "",
  ];
  const highlightedRoads = step.complete ? [0, 2, 4, 6] : step.activeEdges;

  return [
    `flowchart ${direction}`,
    ...nodeLines,
    ...edgeLines,
    "    classDef settled fill:#edf3e6,stroke:#9caf86,color:#35432f;",
    "    classDef active fill:#dce9cf,stroke:#6f8b51,stroke-width:2px,color:#34432d;",
    "    classDef route fill:#e2edcf,stroke:#5f8249,stroke-width:2px,color:#34432d;",
    ...classes,
    highlightedRoads.length > 0
      ? `    linkStyle ${highlightedRoads.join(",")} stroke:${step.complete ? "#5f8249" : "#c38b3c"},stroke-width:${step.complete ? 3 : 2}px;`
      : "",
  ].filter(Boolean).join("\n");
}

const stepData: AlgorithmStep[] = [
  {
    label: "Set up the map",
    explanation: "Our goal is to get from Home to the Library in the fewest minutes. Road labels are travel times; each place shows the quickest total from Home found so far. ? means we have not found a route yet. The darker place is next; pale green places are finished. On each turn, pick the unfinished place with the lowest time, then see if its roads give neighbors a quicker arrival. Travel times are nonnegative, so Dijkstra applies. The table records each road check: Try is the candidate time and Old is the best known time. We'll compare the alternate route via Market with the route through Cafe and Museum.",
    insight: "Start at Home: 0 min. No routes to the other places are known yet.",
    dryRun: buildDryRunTable(),
    distances: { H: "0", P: "?", C: "?", M: "?", K: "?", L: "?" },
    settled: [],
    active: "H",
    activeEdges: [],
  },
  {
    label: "Check roads from Home",
    explanation: "Home is the only place with a known time, so visit it first. Park is 0 + 1 = 1 minute away; Cafe is 0 + 4 = 4 minutes away. Save both times and remember that Home is where each route came from. Park (1) is now the closest unfinished place.",
    insight: "From Home: Park = 1 min, Cafe = 4 min. Next: Park.",
    dryRun: buildDryRunTable(dryRunSections.home),
    distances: { H: "0", P: "1", C: "4", M: "?", K: "?", L: "?" },
    settled: ["H"],
    active: "P",
    activeEdges: [0, 1],
  },
  {
    label: "Try a quicker route via Park",
    explanation: "Park (1) is now the closest unfinished place. Through Park, Cafe takes 1 + 2 = 3 minutes, better than 4. Museum takes 1 + 5 = 6 minutes, and Market takes 1 + 4 = 5. Save those times; Cafe (3) is next.",
    insight: "Via Park: Cafe = 3 min, Museum = 6 min, Market = 5 min. Next: Cafe.",
    dryRun: buildDryRunTable(dryRunSections.home, dryRunSections.park),
    distances: { H: "0", P: "1", C: "3", M: "6", K: "5", L: "?" },
    settled: ["H", "P"],
    active: "C",
    activeEdges: [2, 3, 7],
  },
  {
    label: "Compare routes via Cafe",
    explanation: "Now use Cafe's best time: 3 minutes. Via Cafe, Museum takes 3 + 1 = 4 minutes, beating its old time of 6. The road to Library gives 3 + 7 = 10 minutes. Museum (4) is next.",
    insight: "Via Cafe: Museum improves from 6 to 4 min; Library is reached in 10 min. Next: Museum.",
    dryRun: buildDryRunTable(dryRunSections.home, dryRunSections.park, dryRunSections.cafe),
    distances: { H: "0", P: "1", C: "3", M: "4", K: "5", L: "10" },
    settled: ["H", "P", "C"],
    active: "M",
    activeEdges: [4, 5],
  },
  {
    label: "Find a quicker way to the Library",
    explanation: "Museum is next at 4 minutes. From there, the Library takes 4 + 3 = 7 minutes, beating the 10-minute route through Cafe. Save 7 and remember Museum. Don't stop yet: Market's 5 minutes is less than Library's 7, so check Market first. A destination isn't final until we check every place with a lower time.",
    insight: "Via Museum: Library improves from 10 to 7 min. Next: Market (5 min).",
    dryRun: buildDryRunTable(dryRunSections.home, dryRunSections.park, dryRunSections.cafe, dryRunSections.museum),
    distances: { H: "0", P: "1", C: "3", M: "4", K: "5", L: "7" },
    settled: ["H", "P", "C", "M"],
    active: "K",
    activeEdges: [6],
  },
  {
    label: "Check the alternate route",
    explanation: "Market is 5 minutes from Home. From there, the Library would take 5 + 3 = 8 minutes. Since 8 is more than the best time, 7, keep the route through Museum; don't change cameFrom[Library]. The Library is now the closest unfinished place, so its 7 minutes can be finalized.",
    insight: "Via Market: Library would take 8 min, so keep 7 min via Museum. Next: Library.",
    dryRun: buildDryRunTable(dryRunSections.home, dryRunSections.park, dryRunSections.cafe, dryRunSections.museum, dryRunSections.market),
    distances: { H: "0", P: "1", C: "3", M: "4", K: "5", L: "7" },
    settled: ["H", "P", "C", "M", "K"],
    active: "L",
    activeEdges: [8],
  },
  {
    label: "Trace the quickest route",
    explanation: "The Library is reached in 7 minutes, and every place is now settled. Market was checked, but it is not part of the quickest route: its alternate took 8 minutes. Follow cameFrom backward from Library, then reverse the list: Home → Park → Cafe → Museum → Library. The road times add up to 1 + 2 + 1 + 3 = 7 minutes.",
    insight: "Home → Park → Cafe → Museum → Library. Total travel time: 7 min.",
    dryRun: buildDryRunTable(
      dryRunSections.home,
      dryRunSections.park,
      dryRunSections.cafe,
      dryRunSections.museum,
      dryRunSections.market,
      ["RESULT  Home -> Park -> Cafe -> Museum -> Library | 7 min"],
    ),
    distances: { H: "0", P: "1", C: "3", M: "4", K: "5", L: "7" },
    settled: places,
    active: null,
    activeEdges: [],
    complete: true,
  },
];

const steps = stepData.map((step) => ({
  ...step,
  prose: step.explanation,
}));

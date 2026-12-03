import { useEffect, useId, useState } from "react";
import { Depth, DepthLevel } from "@unfold-mdx/react";
import { renderMermaidDiagram } from "./mermaidRender.ts";

export default function HeroWalkthrough() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [diagramSvg, setDiagramSvg] = useState("");
  const [diagramError, setDiagramError] = useState(false);
  const reactId = useId().replace(/:/g, "");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setTimeout(() => {
      setSelectedIndex((index) => (index + 1) % steps.length);
    }, stepDuration);
    return () => window.clearTimeout(timer);
  }, [selectedIndex]);

  useEffect(() => {
    let cancelled = false;
    setDiagramError(false);
    setDiagramSvg("");

    void renderMermaidDiagram(
      `payment-sequence-${reactId}-${selectedIndex}`,
      buildPaymentSequence(selectedIndex),
    )
      .then((svg) => {
        if (!cancelled) setDiagramSvg(svg);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("Unable to render the payment sequence diagram.", error);
        setDiagramError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [reactId, selectedIndex]);

  return (
    <div className="hero-art" aria-label="Animated vertical walkthrough of a contactless card payment">
      <div className="art-glow" />
      <div className="art-callouts">
        <div className="art-callout-item"><span>✦</span> prose + diagram, in sync</div>
        <div className="art-callout-item art-callout-second"><span>↕</span> vertical layout</div>
      </div>
      <div className="art-window">
        <div className="art-window-bar">
          <div className="window-dots"><b /><b /><b /></div>
          <span>contactless-payment.mdx</span>
          <div className="art-window-actions">
            <a
              className="demo-source-btn"
              href="https://github.com/Shakya47/unfold-mdx/blob/main/examples/src/HeroWalkthrough.tsx"
              target="_blank"
              rel="noreferrer"
            >
              View code ↗
            </a>
            <span className="live-tag"><i /> LIVE</span>
          </div>
        </div>
        <div className="art-body">
          <div className="hero-depth">
            <Depth
              selectedIndex={selectedIndex}
              onChange={setSelectedIndex}
              orientation="vertical"
              show="prose"
              buttonVariant="arrow"
            >
              {steps.map((step) => (
                <DepthLevel key={step.label} label={step.label}>{step.prose}</DepthLevel>
              ))}
            </Depth>
          </div>
          <div className="art-diagram-pane">
            <span className="art-kicker">PAYMENT FLOW · $24.00</span>
            <div className="art-sequence-stage">
              {diagramError ? (
                <p className="art-sequence-error" role="alert">The payment sequence could not be rendered.</p>
              ) : diagramSvg ? (
                <div
                  className="art-sequence"
                  role="img"
                  aria-label={`Contactless payment sequence, step ${selectedIndex + 1} of ${steps.length}`}
                  dangerouslySetInnerHTML={{ __html: diagramSvg }}
                />
              ) : (
                <p className="art-sequence-loading" role="status">Drawing payment sequence…</p>
              )}
            </div>
          </div>
          <div className="art-progress">
            <span className="art-step-count" aria-live="polite">
              Step {selectedIndex + 1} of {steps.length}
            </span>
            <span className="art-progress-track" aria-hidden="true">
              <span
                key={selectedIndex}
                className="art-progress-fill"
                style={{ animationDuration: `${stepDuration}ms` }}
              />
            </span>
          </div>
        </div>
      </div>
      <div className="art-caption">Follow a contactless payment from tap to approval.</div>
    </div>
  );
}

/* ── Data & Helpers ── */

const stepDuration = 10_000;
const firstSentence = "At checkout, you tap your card on the payment terminal.";

const steps = [
  {
    label: "Tap to pay",
    prose: firstSentence,
  },
  {
    label: "Request authorization",
    prose: `${firstSentence} The terminal sends a secure $24 authorization request through the payment network.`,
  },
  {
    label: "Check with your bank",
    prose: `${firstSentence} The terminal sends a secure $24 authorization request through the payment network. Your bank checks the account and returns an approval.`,
  },
  {
    label: "Confirm the payment",
    prose: `${firstSentence} The terminal sends a secure $24 authorization request through the payment network. Your bank checks the account and returns an approval. The terminal confirms the payment, and checkout continues.`,
  },
];

const paymentEvents = [
  ["You->>Terminal: Tap card"],
  ["Terminal->>Network: Authorize $24"],
  ["Network->>Bank: Check account", "Bank-->>Network: Approved"],
  ["Network-->>Terminal: Approved", "Terminal-->>You: Payment complete"],
];

function buildPaymentSequence(selectedIndex: number) {
  return [
    "sequenceDiagram",
    "    participant You",
    "    participant Terminal",
    "    participant Network",
    "    participant Bank",
    ...paymentEvents.flatMap((events, index) => {
      if (index !== selectedIndex) return events.map((event) => `    ${event}`);
      return [
        "    rect rgb(220, 233, 207)",
        ...events.map((event) => `        ${event}`),
        "    end",
      ];
    }),
  ].join("\n");
}

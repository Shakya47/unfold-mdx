import { useState } from "react";
import DijkstraDemo from "./DijkstraDemo.tsx";
import DijkstraCodeDemo from "./DijkstraCodeDemo.tsx";
import HeroWalkthrough from "./HeroWalkthrough.tsx";
import "./App.css";

const logoUrl = `${import.meta.env.BASE_URL}logo.svg`;

export default function App() {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const copyInstallCommand = async () => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API is unavailable.");
      await navigator.clipboard.writeText("npm install @unfold-mdx/react");
      setCopyState("copied");
    } catch (error) {
      console.error("Unable to copy the install command.", error);
      setCopyState("error");
    }
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="unfold-mdx home">
          <img className="brand-logo" src={logoUrl} alt="" width={28} height={28} />
          <span>unfold-mdx</span>
        </a>
        <nav className="header-nav" aria-label="Main navigation">
          <a href="#playground">Playground</a>
          <a href="#how-it-works">How it works</a>
          <a href="#docs">Docs</a>
        </nav>
        <SocialLinks />
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> Progressive docs · React + MDX</div>
            <h1>Make every<br />step of the<br />story <em>click.</em></h1>
            <p className="hero-lede">
              Progressive explanations for React and MDX. Reveal prose and code a little at a time,
              so readers can focus on what changed — and why.
            </p>
            <div className="hero-actions">
              <a className="button button-dark" href="#playground">Explore the playground <span aria-hidden="true">↓</span></a>
              <a className="text-link" href="#docs">Read the quick start <span aria-hidden="true">↗</span></a>
            </div>
            <div className="hero-install">
              <code><span aria-hidden="true">$</span> npm install @unfold-mdx/react</code>
              <button type="button" aria-label="Copy install command" onClick={copyInstallCommand}>
                {copyState === "copied" ? "Copied" : "⧉"}
              </button>
            </div>
            <div className="hero-proof">
              <span className="proof-icon">✳</span>
              <span>Sentence-aware prose</span><i />
              <span>Line-aware code</span><i />
              <span>Reader-paced</span>
            </div>
          </div>

          <HeroWalkthrough />
        </section>

        <section className="intro-strip" aria-label="Package highlights">
          <span>BUILT FOR EXPLANATIONS THAT UNFOLD</span>
          <div><b>01</b> Reveal progressively</div>
          <div><b>02</b> Diff what’s new</div>
          <div><b>03</b> Keep readers in control</div>
        </section>

        <section className="section playground-section" id="playground">
          <div className="section-heading">
            <div>
              <div className="eyebrow">THE PLAYGROUND</div>
              <h2>Big ideas, made<br /><em>easy to follow.</em></h2>
            </div>
            <p>For computer-science learners: follow Dijkstra as it finds the quickest route across a neighborhood map. The hero shows a familiar checkout flow.</p>
          </div>
          <div className="playground-card" id="how-it-works">
            <div className="playground-topline">
              <div className="playground-label"><span className="playground-live" /> LIVE COMPONENT</div>
              <div className="playground-topline-right">
                <span className="algorithm-topic-tag">ALGORITHM WALKTHROUGH · COMPUTER SCIENCE</span>
                <a
                  className="demo-source-btn"
                  href="https://github.com/Shakya47/unfold-mdx/blob/main/examples/src/DijkstraDemo.tsx"
                  target="_blank"
                  rel="noreferrer"
                >
                  View code ↗
                </a>
              </div>
            </div>
            <DijkstraDemo />
          </div>
          <div className="playground-card code-playground-card">
            <div className="playground-topline">
              <div className="playground-label"><span className="playground-live" /> TYPESCRIPT + SHIKI + RESIZABLE</div>
              <div className="playground-topline-right">
                <span className="algorithm-topic-tag">IMPLEMENTATION WALKTHROUGH · TYPESCRIPT</span>
                <a
                  className="demo-source-btn"
                  href="https://github.com/Shakya47/unfold-mdx/blob/main/examples/src/DijkstraCodeDemo.tsx"
                  target="_blank"
                  rel="noreferrer"
                >
                  View code ↗
                </a>
              </div>
            </div>
            <DijkstraCodeDemo />
          </div>
          <div className="demo-footnote"><span>✳</span> Depth syncs the explanation and incremental dry-run table; Mermaid highlights the map and fastest route.</div>
        </section>

        <section className="feature-band">
          <div className="feature-intro">
            <div className="eyebrow">MADE FOR LEARNING</div>
            <h2>Less noise.<br /><em>More “aha”.</em></h2>
            <p>Not another accordion. A focused, guided walkthrough where every new sentence and code line has a reason to be there.</p>
          </div>
          <div className="feature-list">
            <article><span>01</span><div><h3>Prose that remembers</h3><p>Write full snapshots. New sentences are found automatically, with no manual annotations.</p></div></article>
            <article><span>02</span><div><h3>Code that keeps up</h3><p>Line and token diffs keep the implementation in sync with the explanation.</p></div></article>
            <article><span>03</span><div><h3>Designed to fit your docs</h3><p>Use the headless components as-is, or start with the included theme and make it yours.</p></div></article>
          </div>
        </section>

        <section className="section docs-section" id="docs">
          <div className="section-heading docs-heading">
            <div>
              <div className="eyebrow">UP AND RUNNING</div>
              <h2>A small API.<br /><em>A lot to teach.</em></h2>
            </div>
            <p>Install the package, write your steps as snapshots, and let unfold-mdx handle the transitions.</p>
          </div>
          <div className="docs-grid">
            <div className="docs-code-card">
              <div className="code-card-header"><span>01 / QUICK START</span><span>JSX</span></div>
              <pre><code><span className="syntax-muted">import</span> {'{ Depth, DepthLevel }'}{'\n'}  <span className="syntax-muted">from</span> <span className="syntax-string">"@unfold-mdx/react"</span>;{'\n\n'}<span className="syntax-muted">import</span> <span className="syntax-string">"@unfold-mdx/react/theme.css"</span>;{'\n\n'}&lt;<span className="syntax-tag">Depth</span> <span className="syntax-attr">show</span>=<span className="syntax-string">"prose"</span> <span className="syntax-attr">indicators</span>&gt;{'\n'}  &lt;<span className="syntax-tag">DepthLevel</span> <span className="syntax-attr">label</span>=<span className="syntax-string">"Request"</span>&gt;{'\n'}    A browser checks its cache first.{'\n'}  &lt;/<span className="syntax-tag">DepthLevel</span>&gt;{'\n'}  &lt;<span className="syntax-tag">DepthLevel</span> <span className="syntax-attr">label</span>=<span className="syntax-string">"Fetch"</span>&gt;{'\n'}    A browser checks its cache first. If needed, the server sends a fresh copy.{'\n'}  &lt;/<span className="syntax-tag">DepthLevel</span>&gt;{'\n'}&lt;/<span className="syntax-tag">Depth</span>&gt;</code></pre>
              <div className="code-card-footer"><span>Full snapshots in, guided steps out.</span><a href="https://github.com/Shakya47/unfold-mdx#readme" target="_blank" rel="noreferrer">Full documentation ↗</a></div>
            </div>
            <div className="api-card">
              <div className="api-card-kicker">THE ESSENTIALS</div>
              <h3>Everything you need.<br />Nothing you don’t.</h3>
              <div className="api-row"><code>&lt;Depth&gt;</code><span>Layout, diffing, navigation &amp; animation</span></div>
              <div className="api-row"><code>&lt;DepthLevel&gt;</code><span>One prose snapshot and its label</span></div>
              <div className="api-row"><code>&lt;DepthCode&gt;</code><span>One code snapshot with a language hint</span></div>
              <div className="api-row"><code>&lt;DepthSlot&gt; / &lt;DepthVisual&gt;</code><span>Multi-pane grid slots &amp; visual highlights</span></div>
              <div className="api-row"><code>useDepth() &amp; resizable</code><span>Custom triggers, paneOrder &amp; draggable split panes</span></div>
              <div className="install-box">
                <span>INSTALL WITH</span>
                <code>npm install @unfold-mdx/react</code>
                <span className="copy-status" role="status">{copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : ""}</span>
                <button aria-label="Copy install command" onClick={copyInstallCommand}>⧉</button>
              </div>
              <p className="api-note">React 18+ · Shiki syntax highlighting is optional · Ships with llms.txt for AI agents</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand" href="#"><img className="brand-logo" src={logoUrl} alt="" width={24} height={24} /><span>unfold-mdx</span></a>
        <span>Made for explanations worth following.</span>
        <SocialLinks />
      </footer>
    </div>
  );
}

function SocialLinks() {
  return (
    <div className="social-links">
      <a
        className="social-link"
        href="https://github.com/shakya47"
        target="_blank"
        rel="noreferrer"
        aria-label="GitHub profile"
        title="GitHub (@shakya47)"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.06.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
        </svg>
      </a>
      <a
        className="social-link"
        href="https://x.com/escape_shakya"
        target="_blank"
        rel="noreferrer"
        aria-label="X profile"
        title="X (@escape_shakya)"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </a>
      <a className="npm-link" href="https://www.npmjs.com/package/@unfold-mdx/react" target="_blank" rel="noreferrer" aria-label="npm package">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.113z" />
        </svg>
        <span>npm</span>
      </a>
    </div>
  );
}

import { useMemo } from "react";
import { Depth, DepthCode, DepthLevel } from "@unfold-mdx/react";
import { createShikiHighlighter } from "@unfold-mdx/react/shiki";

export default function DijkstraCodeDemo() {
  const highlighter = useMemo(
    () => createShikiHighlighter({ theme: "github-dark", langs: ["ts"] }),
    []
  );

  return (
    <div className="demo-card code-walkthrough-demo">
      <div className="demo-header">
        <div>
          <span className="demo-eyebrow">CODE WALKTHROUGH · TYPESCRIPT + SHIKI</span>
          <h2>Implement Dijkstra step by step</h2>
        </div>
        <span className="config-demo-label" aria-hidden="true">DRAG DIVIDER TO RESIZE</span>
      </div>
      <p className="demo-desc">
        Follow how the same algorithm translates into TypeScript. Drag the divider between prose and code, or step through with Prev / Next and arrow keys.
      </p>

      <Depth
        orientation="horizontal"
        ratio={0.42}
        resizable
        indicators
        buttonVariant="arrow"
        highlighter={highlighter}
      >
        {tsSteps.flatMap((step) => [
          <DepthLevel key={step.label} label={step.label}>
            {step.prose}
          </DepthLevel>,
          <DepthCode key={`${step.label}-ts`} label={step.label} lang="ts">
            {step.code}
          </DepthCode>,
        ])}
      </Depth>
    </div>
  );
}

/* ── Step Snapshots ── */

const tsSteps = [
  {
    label: "Types & signature",
    prose:
      "Represent the weighted neighborhood map as an adjacency list where each place maps to [neighbor, minutes] pairs. Our function takes the graph, a start place, and a goal, and returns the shortest distance and route.",
    code: `type Edge = [neighbor: string, minutes: number];
type Graph = Record<string, Edge[]>;

export function shortestPath(graph: Graph, start: string, goal: string) {
}`,
  },
  {
    label: "Initialize distances",
    prose:
      "Represent the weighted neighborhood map as an adjacency list where each place maps to [neighbor, minutes] pairs. Our function takes the graph, a start place, and a goal, and returns the shortest distance and route. Create a dist map initialized to Infinity for every node, a prev map to remember how we arrived, and an unvisited set. Set the start distance to 0.",
    code: `type Edge = [neighbor: string, minutes: number];
type Graph = Record<string, Edge[]>;

export function shortestPath(graph: Graph, start: string, goal: string) {
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const unvisited = new Set(Object.keys(graph));

  for (const node of unvisited) {
    dist[node] = Infinity;
    prev[node] = null;
  }
  dist[start] = 0;
}`,
  },
  {
    label: "Pick closest node",
    prose:
      "Represent the weighted neighborhood map as an adjacency list where each place maps to [neighbor, minutes] pairs. Our function takes the graph, a start place, and a goal, and returns the shortest distance and route. Create a dist map initialized to Infinity for every node, a prev map to remember how we arrived, and an unvisited set. Set the start distance to 0. On each iteration, pick the unvisited node with the smallest known distance and mark it settled. If we reached the goal or no reachable nodes remain, stop early.",
    code: `type Edge = [neighbor: string, minutes: number];
type Graph = Record<string, Edge[]>;

export function shortestPath(graph: Graph, start: string, goal: string) {
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const unvisited = new Set(Object.keys(graph));

  for (const node of unvisited) {
    dist[node] = Infinity;
    prev[node] = null;
  }
  dist[start] = 0;

  while (unvisited.size > 0) {
    let current: string | null = null;
    for (const node of unvisited) {
      if (current === null || dist[node] < dist[current]) current = node;
    }
    if (current === null || dist[current] === Infinity || current === goal) break;
    unvisited.delete(current);
  }
}`,
  },
  {
    label: "Relax neighbors",
    prose:
      "Represent the weighted neighborhood map as an adjacency list where each place maps to [neighbor, minutes] pairs. Our function takes the graph, a start place, and a goal, and returns the shortest distance and route. Create a dist map initialized to Infinity for every node, a prev map to remember how we arrived, and an unvisited set. Set the start distance to 0. On each iteration, pick the unvisited node with the smallest known distance and mark it settled. If we reached the goal or no reachable nodes remain, stop early. For every outgoing road from current, compute the candidate total time. Whenever the candidate beats the best known distance, update both dist and prev.",
    code: `type Edge = [neighbor: string, minutes: number];
type Graph = Record<string, Edge[]>;

export function shortestPath(graph: Graph, start: string, goal: string) {
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const unvisited = new Set(Object.keys(graph));

  for (const node of unvisited) {
    dist[node] = Infinity;
    prev[node] = null;
  }
  dist[start] = 0;

  while (unvisited.size > 0) {
    let current: string | null = null;
    for (const node of unvisited) {
      if (current === null || dist[node] < dist[current]) current = node;
    }
    if (current === null || dist[current] === Infinity || current === goal) break;
    unvisited.delete(current);

    for (const [neighbor, minutes] of graph[current] ?? []) {
      const candidate = dist[current] + minutes;
      if (candidate < dist[neighbor]) {
        dist[neighbor] = candidate;
        prev[neighbor] = current;
      }
    }
  }
}`,
  },
  {
    label: "Reconstruct path",
    prose:
      "Represent the weighted neighborhood map as an adjacency list where each place maps to [neighbor, minutes] pairs. Our function takes the graph, a start place, and a goal, and returns the shortest distance and route. Create a dist map initialized to Infinity for every node, a prev map to remember how we arrived, and an unvisited set. Set the start distance to 0. On each iteration, pick the unvisited node with the smallest known distance and mark it settled. If we reached the goal or no reachable nodes remain, stop early. For every outgoing road from current, compute the candidate total time. Whenever the candidate beats the best known distance, update both dist and prev. If the goal is unknown or unreachable, return Infinity with an empty route. Otherwise, walk backward from goal through prev to rebuild the fastest route and return it alongside the total minutes.",
    code: `type Edge = [neighbor: string, minutes: number];
type Graph = Record<string, Edge[]>;

export function shortestPath(graph: Graph, start: string, goal: string) {
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const unvisited = new Set(Object.keys(graph));

  for (const node of unvisited) {
    dist[node] = Infinity;
    prev[node] = null;
  }
  dist[start] = 0;

  while (unvisited.size > 0) {
    let current: string | null = null;
    for (const node of unvisited) {
      if (current === null || dist[node] < dist[current]) current = node;
    }
    if (current === null || dist[current] === Infinity || current === goal) break;
    unvisited.delete(current);

    for (const [neighbor, minutes] of graph[current] ?? []) {
      const candidate = dist[current] + minutes;
      if (candidate < dist[neighbor]) {
        dist[neighbor] = candidate;
        prev[neighbor] = current;
      }
    }
  }

  if (!(goal in dist) || dist[goal] === Infinity) {
    return { distance: Infinity, path: [] };
  }

  const path: string[] = [];
  for (let step: string | null = goal; step != null; step = prev[step]) {
    path.unshift(step);
  }
  return { distance: dist[goal], path };
}`,
  },
];

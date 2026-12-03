let mermaidInitPromise: Promise<typeof import("mermaid")["default"]> | null = null;

function getMermaid() {
  if (!mermaidInitPromise) {
    mermaidInitPromise = import("mermaid").then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        themeVariables: {
          fontFamily: "DM Sans, sans-serif",
          fontSize: "18px",
          primaryColor: "#fffefa",
          primaryTextColor: "#394338",
          primaryBorderColor: "#b9c5ae",
          lineColor: "#87977a",
          secondaryColor: "#edf3e6",
          tertiaryColor: "#f3f5ed",
          tertiaryTextColor: "#455343",
        },
        sequence: {
          actorMargin: 18,
          messageMargin: 18,
          width: 80,
          height: 34,
        },
        flowchart: {
          useMaxWidth: true,
          nodeSpacing: 20,
          rankSpacing: 18,
          padding: 10,
        },
      });
      return mermaid;
    });
  }
  return mermaidInitPromise;
}

export async function renderMermaidDiagram(id: string, definition: string): Promise<string> {
  const mermaid = await getMermaid();
  const { svg } = await mermaid.render(id, definition);
  return svg;
}

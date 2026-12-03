import type React from "react";

export const SR_ONLY_STYLE: React.CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
};

export function isProductionEnv(): boolean {
  return (
    typeof globalThis !== "undefined" &&
    (globalThis as any).process?.env?.NODE_ENV === "production"
  );
}

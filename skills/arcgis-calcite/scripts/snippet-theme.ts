// snippet-theme.ts — light/dark with color-scheme (calcite-mode-* classes are deprecated in Calcite 5.2).
// Measured: color-scheme: dark gives the same tokens as .calcite-mode-dark (foreground-1 = rgb(43,43,43)).
export type Scheme = "light" | "dark" | "light dark";

export function setScheme(scheme: Scheme, el: HTMLElement = document.documentElement): void {
  el.style.colorScheme = scheme;
}

/** Resolves a Calcite token to a real color in the context of `scope`. */
export function tokenColor(token: string, scope: HTMLElement = document.body): string {
  const probe = document.createElement("div");
  probe.style.background = `var(${token})`;
  scope.appendChild(probe);
  const color = getComputedStyle(probe).backgroundColor;
  probe.remove();
  return color;
}

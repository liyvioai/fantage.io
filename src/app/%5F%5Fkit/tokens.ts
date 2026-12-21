/** Expected values. The e2e tests check that the rendered tokens match them. */
export const BRIEF_COLORS = [
  { name: "bg", value: "#070809", use: "Page background", className: "bg-bg" },
  {
    name: "band",
    value: "#0A0D0D",
    use: "Alternating section band",
    className: "bg-band",
  },
  { name: "surface", value: "#0C0F10", use: "Cards", className: "bg-surface" },
  {
    name: "surface-2",
    value: "#121817",
    use: "Inner panels, image slots",
    className: "bg-surface-2",
  },
  { name: "line", value: "#1A2020", use: "Card borders", className: "bg-line" },
  {
    name: "line-soft",
    value: "#151A1A",
    use: "Section dividers",
    className: "bg-line-soft",
  },
  { name: "text", value: "#F2F5F3", use: "Headings", className: "bg-text" },
  {
    name: "text-body",
    value: "#ECEFED",
    use: "Body on dark",
    className: "bg-text-body",
  },
  { name: "muted", value: "#A3ADA9", use: "Paragraphs", className: "bg-muted" },
  { name: "dim", value: "#7E8A86", use: "Mono labels", className: "bg-dim" },
  {
    name: "quiet",
    value: "#66726E",
    use: "Large type only, 30px and up",
    className: "bg-quiet",
  },
  {
    name: "emerald",
    value: "#10B981",
    use: "Brand, primary buttons",
    className: "bg-emerald",
  },
  {
    name: "emerald-2",
    value: "#34D399",
    use: "Eyebrows, stat numbers",
    className: "bg-emerald-2",
  },
  {
    name: "mint",
    value: "#6EE7B7",
    use: "Highlights, focus ring",
    className: "bg-mint",
  },
  {
    name: "ink",
    value: "#04110B",
    use: "Text on emerald",
    className: "bg-ink",
  },
  {
    name: "amber",
    value: "#F5A524",
    use: "Without Fantage only",
    className: "bg-amber",
  },
] as const;

export const DESIGN_COLORS = [
  { name: "nav", value: "#AEB7B4", use: "Ghost button", className: "bg-nav" },
  { name: "chip", value: "#C3CBC8", use: "Chip text", className: "bg-chip" },
  {
    name: "chip-icon",
    value: "#7FE3BF",
    use: "Chip icon",
    className: "bg-chip-icon",
  },
  {
    name: "chip-ink",
    value: "#0A0C0D",
    use: "Active chip text",
    className: "bg-chip-ink",
  },
  {
    name: "chip-dashed",
    value: "#B9C2BF",
    use: "Something else text",
    className: "bg-chip-dashed",
  },
  {
    name: "track",
    value: "#101415",
    use: "Switch track",
    className: "bg-track",
  },
  {
    name: "amber-soft",
    value: "#FCD9A0",
    use: "Text on amber tint",
    className: "bg-amber-soft",
  },
] as const;

export const LOGO_COLORS = [
  {
    name: "logo-green",
    value: "#007358",
    use: "Logo only",
    className: "bg-logo-green",
  },
  {
    name: "logo-grey",
    value: "#DDDDDD",
    use: "Logo only",
    className: "bg-logo-grey",
  },
] as const;

export const RADII = [
  { name: "pill", value: "999px", className: "rounded-pill" },
  { name: "card", value: "28px", className: "rounded-card" },
  { name: "panel", value: "36px", className: "rounded-panel" },
  { name: "inner", value: "20px", className: "rounded-inner" },
] as const;

export const SHADOWS = [
  { name: "button-sm", className: "shadow-button-sm bg-emerald" },
  { name: "button", className: "shadow-button bg-emerald" },
  { name: "button-hover", className: "shadow-button-hover bg-emerald" },
  { name: "thumb", className: "shadow-thumb bg-emerald" },
  { name: "switch", className: "shadow-switch bg-track" },
  { name: "chip", className: "shadow-chip bg-text" },
] as const;

export const EASINGS = [
  { name: "out-soft", use: "Hovers, hero intro", className: "ease-out-soft" },
  { name: "spring", use: "Magnetic spring-back", className: "ease-spring" },
  { name: "jelly", use: "Button wobble, chip pop", className: "ease-jelly" },
  { name: "thumb", use: "Switch slide", className: "ease-thumb" },
  { name: "flow", use: "Dot on a flow line", className: "ease-flow" },
  { name: "slide", use: "Button arrow slide", className: "ease-slide" },
] as const;

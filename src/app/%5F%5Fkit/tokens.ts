/** Expected values. The e2e tests check that the rendered tokens match them. */
export const PAGE_COLORS = [
  { name: "night", value: "#051017", use: "Night", className: "bg-night" },
  {
    name: "night-2",
    value: "#0B2029",
    use: "Panels at night",
    className: "bg-night-2",
  },
  { name: "mist", value: "#EDF3F2", use: "Day", className: "bg-mist" },
  {
    name: "mist-2",
    value: "#DFE9E7",
    use: "Panels by day",
    className: "bg-mist-2",
  },
  {
    name: "ink-deep",
    value: "#0C2320",
    use: "Headings by day",
    className: "bg-ink-deep",
  },
  {
    name: "viridian",
    value: "#007358",
    use: "Brand by day",
    className: "bg-viridian",
  },
  {
    name: "lamp",
    value: "#FFCF9A",
    use: "Lamplight, missed messages",
    className: "bg-lamp",
  },
  {
    name: "emerald",
    value: "#10B981",
    use: "Primary buttons",
    className: "bg-emerald",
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
] as const;

export const CONTROL_COLORS = [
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
  { name: "out-soft", use: "Hovers, steps", className: "ease-out-soft" },
  { name: "spring", use: "Magnetic spring-back", className: "ease-spring" },
  { name: "jelly", use: "Button wobble, chip pop", className: "ease-jelly" },
  { name: "thumb", use: "Switch slide", className: "ease-thumb" },
  { name: "flow", use: "Line of a chain", className: "ease-flow" },
  { name: "slide", use: "Button arrow slide", className: "ease-slide" },
] as const;

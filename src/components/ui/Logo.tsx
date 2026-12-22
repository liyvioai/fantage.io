import { cn } from "@/lib/cn";

/** The mark: also used by the share image. */
export const MARK = {
  green:
    "M0 13.3H77.14L69.44 26.62H23L30.69 39.94H61.76L54.06 53.27H38.38L46.22 66.84L38.68 79.91Z",
  grey: "M23.22 0H100.42L92.73 13.3H30.91ZM38.6 26.65H85.04L77.35 39.97H46.29ZM53.98 53.29H69.66L61.82 66.87Z",
};

/** Shapes traced from the vectors in the brand guide. */
export const LETTERS = [
  "M120.1 37.6L138 37.6L138 43L120.1 43ZM109.4 57.7L109.4 22.3L139.4 22.3L139.4 28.5L115.5 28.5L115.5 57.7Z",
  "M175.9 57.7L170.6 48.8L153.8 48.8L156.8 43.8L167.6 43.8L159.7 30.5L143.7 57.7L136.6 57.7L157 23.8C157.7 22.6 158.6 21.8 160 21.8C161.3 21.8 162.2 22.6 163 23.8L183.4 57.7Z",
  "M192.9 31.8L192.9 57.7L187 57.7L187 25.5C187 23.3 188.2 21.8 190.2 21.8C191.1 21.8 191.9 22.2 192.8 23.1L217.8 47.9L217.8 22L223.7 22L223.7 54.4C223.7 56.8 222.4 58.1 220.6 58.1C219.6 58.1 218.7 57.7 217.8 56.8Z",
  "M241 57.7L241 28.5L227.6 28.5L227.6 22.3L260.6 22.3L260.6 28.5L247.2 28.5L247.2 57.7Z",
  "M295 57.7L289.7 48.8L272.9 48.8L275.8 43.8L286.7 43.8L278.8 30.5L262.7 57.7L255.7 57.7L276 23.8C276.8 22.6 277.7 21.8 279 21.8C280.4 21.8 281.3 22.6 282 23.8L302.4 57.7Z",
  "M317.7 57.7C307.8 57.7 300.5 49.9 300.5 39.6C300.5 29.2 307.8 22.3 317.7 22.3L336.8 22.3L336.8 28.5L317.7 28.5C311.3 28.5 306.7 33.2 306.7 39.9C306.7 46.6 311.3 51.5 317.7 51.5L332.8 51.5L332.8 42.3L316.8 42.3L316.8 37.1L339 37.1L339 57.7Z",
  "M355.4 37.1L375 37.1L375 42.3L355.4 42.3ZM344.7 57.7L344.7 22.3L376.3 22.3L376.3 28.5L350.9 28.5L350.9 51.5L376.4 51.5L376.4 57.7Z",
].join("");

/** The horizontal logo for dark backgrounds. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      role="img"
      aria-label="Fantage"
      viewBox="0 0 376.4 80"
      className={cn("logo", className)}
    >
      <path className="fill-logo-green" d={MARK.green} />
      <path className="fill-logo-grey" d={MARK.grey} />
      <path className="logo-letters fill-logo-grey" d={LETTERS} />
    </svg>
  );
}

/** Only the mark. Decorative. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100.42 79.91" className={className}>
      <path className="fill-logo-green" d={MARK.green} />
      <path className="fill-logo-grey" d={MARK.grey} />
    </svg>
  );
}

/** Only the letters, in the current text colour. Decorative. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="109.4 21.8 267 36.3"
      fill="currentColor"
      className={className}
    >
      <path d={LETTERS} />
    </svg>
  );
}

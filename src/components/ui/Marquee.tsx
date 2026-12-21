type MarqueeProps = { items: readonly string[] };

/** Two copies of the list, so the loop has no seam. */
export function Marquee({ items }: MarqueeProps) {
  return (
    <div className="group overflow-hidden">
      <div className="flex w-max animate-marquee group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]">
        {[false, true].map((copy) => (
          <ul key={String(copy)} aria-hidden={copy} className="flex">
            {items.map((item) => (
              <li
                key={item}
                className="flex items-center gap-[52px] whitespace-nowrap pr-[52px] font-display font-semibold text-[clamp(30px,3.6vw,50px)] text-quiet tracking-[-0.03em]"
              >
                {item}
                <span className="size-2.5 rounded-full bg-emerald" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

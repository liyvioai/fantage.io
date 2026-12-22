import type { Industry } from "@/content/industries";
import { cn } from "@/lib/cn";

/** Out of 1,000 people. An example, and labelled as one. */
const LEFT = [1000, 410, 120, 24];

/** From wanting it to paying for it, and how few get that far. */
export function Leak({ path, note }: { path: Industry["path"]; note: string }) {
  return (
    <div className="w-full max-w-[440px] stacked:md:max-w-[560px]">
      <ol className="flex flex-col gap-3.5 max-md:gap-2.5 low:gap-1.5">
        {path.map((step, i) => {
          const left = LEFT[i] ?? 0;
          const last = i === path.length - 1;
          return (
            <li key={step} className="text-[15.5px] low:text-[14px]">
              <span className="flex items-baseline justify-between gap-4">
                <span className={cn(last && "font-semibold text-text")}>
                  {step}
                </span>
                <span
                  className={cn(
                    "font-display font-medium text-[19px] low:text-[16px] text-text tabular-nums",
                    last && "text-lamp",
                  )}
                >
                  {left.toLocaleString("en-US")}
                </span>
              </span>
              <span className="mt-1.5 block h-[5px] max-md:mt-1 low:mt-0.5 low:h-[3px] rounded-pill bg-text/14">
                <span
                  style={{ width: `${left / 10}%` }}
                  className={cn(
                    "block h-full rounded-pill transition-[width] duration-700",
                    last ? "bg-lamp" : "bg-text/75",
                  )}
                />
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-[14px] text-muted max-md:mt-2.5 low:mt-1.5">
        {note}
      </p>
    </div>
  );
}

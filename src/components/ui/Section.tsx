import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type ContainerProps = { className?: string; children: ReactNode };

export function Container({ className, children }: ContainerProps) {
  return (
    <div className={cn("mx-auto w-full max-w-page px-gutter", className)}>
      {children}
    </div>
  );
}

type SectionProps = {
  id?: string;
  /** Full-width band with a slightly lighter background and hairlines. */
  band?: boolean;
  /** Continues the section above, so it has no top padding of its own. */
  joined?: boolean;
  className?: string;
  children: ReactNode;
};

export function Section({
  id,
  band = false,
  joined = false,
  className,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        band && "border-line-soft border-y bg-band",
        joined && "scroll-mt-28",
      )}
    >
      <Container
        className={cn(
          "flex flex-col pb-section",
          !joined && "pt-section",
          className,
        )}
      >
        {children}
      </Container>
    </section>
  );
}

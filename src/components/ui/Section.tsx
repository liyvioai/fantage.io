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

type SectionProps = { id: string; className?: string; children: ReactNode };

/** Fills the screen on a computer, with its content in the middle. */
export function Section({ id, className, children }: SectionProps) {
  return (
    <section id={id}>
      <Container
        className={cn(
          "flex flex-col justify-center py-section desk:min-h-svh desk:pb-[clamp(44px,7vh,110px)]",
          className,
        )}
      >
        {children}
      </Container>
    </section>
  );
}

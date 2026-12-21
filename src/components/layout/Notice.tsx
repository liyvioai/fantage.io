import type { ReactNode } from "react";
import { Container } from "@/components/ui/Section";

type NoticeProps = {
  title: string;
  body: string;
  /** What to do next. */
  children?: ReactNode;
};

/** One message that fills the screen: a missing page or a legal page. */
export function Notice({ title, body, children }: NoticeProps) {
  return (
    <div data-tone="theme" className="themed bg-page">
      <Container className="flex min-h-[92svh] flex-col items-start justify-center gap-6 pt-36 pb-24">
        <h1 className="max-w-[900px] text-balance font-display font-medium text-hero">
          {title}
        </h1>
        <p className="mb-4 max-w-[560px] text-body text-muted">{body}</p>
        {children}
      </Container>
    </div>
  );
}

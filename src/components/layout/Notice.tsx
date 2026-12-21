import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Container } from "@/components/ui/Section";

type NoticeProps = {
  eyebrow: string;
  title: string;
  body: string;
  /** What to do next. */
  children?: ReactNode;
};

/** One message that fills the screen: a missing page, an error, a legal page. */
export function Notice({ eyebrow, title, body, children }: NoticeProps) {
  return (
    <Container className="flex min-h-[78svh] flex-col items-start justify-center gap-6 pt-32 pb-20">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="font-display font-semibold text-h2">{title}</h1>
      <p className="max-w-[560px] text-muted text-xl leading-[1.6]">{body}</p>
      {children}
    </Container>
  );
}

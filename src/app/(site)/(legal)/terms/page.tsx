import type { Metadata } from "next";
import { Notice } from "@/components/layout/Notice";
import { LEGAL_PAGES } from "@/content/notices";

/** Search engines may list this page once it has real text. */
export const metadata: Metadata = { title: "Terms", robots: { index: false } };

export default function TermsPage() {
  return <Notice {...LEGAL_PAGES.terms} />;
}

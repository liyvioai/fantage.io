import type { Metadata } from "next";
import { Notice } from "@/components/layout/Notice";
import { Button } from "@/components/ui/Button";
import { NOT_FOUND } from "@/content/notices";
import SiteLayout from "./(site)/layout";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteLayout>
      <Notice {...NOT_FOUND}>
        <Button href="/">{NOT_FOUND.action}</Button>
      </Notice>
    </SiteLayout>
  );
}

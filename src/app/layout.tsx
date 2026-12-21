import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans, Martian_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Magnetic } from "@/components/layout/Magnetic";
import { cn } from "@/lib/cn";
import { env } from "@/lib/env";
import "@/styles/globals.css";

const funnelDisplay = Funnel_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-funnel-display",
});

const funnelSans = Funnel_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-funnel-sans",
});

const martianMono = Martian_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-martian-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: { default: "Fantage", template: "%s | Fantage" },
};

export const viewport: Viewport = {
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={cn(
        funnelDisplay.variable,
        funnelSans.variable,
        martianMono.variable,
      )}
    >
      <body>
        {children}
        <Magnetic />
      </body>
    </html>
  );
}

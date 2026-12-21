import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ICON_NAMES, Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { Grain } from "@/features/hero/Grain";
import { cn } from "@/lib/cn";
import { ChipDemo } from "./ChipDemo";
import { MotionDemo } from "./MotionDemo";
import { PseudoStates } from "./PseudoStates";
import { SwitchDemo } from "./SwitchDemo";
import {
  BRIEF_COLORS,
  DESIGN_COLORS,
  LOGO_COLORS,
  RADII,
  SHADOWS,
} from "./tokens";

export const metadata: Metadata = {
  title: "Kit",
  robots: { index: false, follow: false },
};

const STATES = [
  { name: "Rest", className: "" },
  { name: "Hover", className: "is-hover" },
  { name: "Press", className: "is-active" },
  { name: "Focus", className: "is-focus" },
] as const;

const BUTTONS = [
  { variant: "primary", label: "Boost my business" },
  { variant: "glass", label: "See how it works", icon: "arrow-down" },
  { variant: "ghost", label: "See how it works" },
] as const;

const SIZES = ["sm", "md", "lg"] as const;

const MARQUEE = ["Lead follow-up", "AI receptionists", "Custom software"];

const BARS = [
  { height: "h-[45%]", color: "bg-line", delay: "" },
  { height: "h-[70%]", color: "bg-line", delay: "[animation-delay:.2s]" },
  { height: "h-[85%]", color: "bg-emerald", delay: "[animation-delay:.6s]" },
  { height: "h-full", color: "bg-emerald", delay: "[animation-delay:1s]" },
];

function KitSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="flex flex-col gap-10 border-line-soft border-t py-16"
    >
      <h2 className="font-display font-semibold text-[34px] tracking-[-0.03em]">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="font-mono text-dim text-eyebrow uppercase">{label}</p>
      {children}
    </div>
  );
}

function Swatches({
  colors,
}: {
  colors: typeof BRIEF_COLORS | typeof DESIGN_COLORS | typeof LOGO_COLORS;
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
      {colors.map(({ name, value, use, className }) => (
        <li key={name}>
          <div
            data-swatch={value}
            className={cn("h-20 rounded-inner border border-line", className)}
          />
          <p className="mt-3 flex justify-between font-mono text-xs">
            {name}
            <span className="text-dim">{value}</span>
          </p>
          <p className="mt-1.5 text-muted text-sm">{use}</p>
        </li>
      ))}
    </ul>
  );
}

function StateCell({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3">
      {children}
      <span className="text-dim text-sm">{name}</span>
    </div>
  );
}

export default function KitPage() {
  if (process.env.VERCEL_ENV === "production") notFound();

  return (
    <main className="mx-auto max-w-page px-gutter pb-section">
      <PseudoStates />
      <header className="flex flex-col gap-5 py-16">
        <Eyebrow>Internal</Eyebrow>
        <h1 className="font-display font-semibold text-h2">Fantage kit</h1>
        <p className="max-w-[620px] text-lg text-muted leading-relaxed">
          Every token, and every Button, Chip and Switch state. The controls are
          live: hover, press and tab through them.
        </p>
      </header>

      <KitSection id="logo" title="Logo">
        <div className="flex flex-wrap items-center gap-16">
          <Logo className="h-7" />
          <Logo className="h-20" />
        </div>
      </KitSection>

      <KitSection id="button" title="Button">
        {BUTTONS.map(({ variant, label, ...button }) => (
          <div key={variant} className="flex flex-col gap-8">
            <Row label={`${variant}: sizes`}>
              <div className="flex flex-wrap items-end gap-6">
                {SIZES.map((size) => (
                  <StateCell key={size} name={size}>
                    <Button
                      variant={variant}
                      size={size}
                      data-testid={`${variant}-${size}`}
                      {...(size === "sm" ? {} : button)}
                    >
                      {label}
                    </Button>
                  </StateCell>
                ))}
              </div>
            </Row>
            <Row label={`${variant}: states`}>
              <div className="flex flex-wrap gap-6">
                {STATES.map((state) => (
                  <StateCell key={state.name} name={state.name}>
                    <Button
                      variant={variant}
                      className={state.className}
                      {...button}
                    >
                      {label}
                    </Button>
                  </StateCell>
                ))}
                <StateCell name="Loading">
                  <Button variant={variant} loading {...button}>
                    {label}
                  </Button>
                </StateCell>
              </div>
            </Row>
          </div>
        ))}
      </KitSection>

      <KitSection id="chip" title="Chip">
        <Row label="Live">
          <ChipDemo />
        </Row>
        <Row label="Inactive: states">
          <div className="flex flex-wrap gap-6">
            {STATES.map((state) => (
              <StateCell key={state.name} name={state.name}>
                <Chip icon="retail" active={false} className={state.className}>
                  Retail
                </Chip>
              </StateCell>
            ))}
          </div>
        </Row>
        <Row label="Active: states">
          <div className="flex flex-wrap gap-6">
            {STATES.map((state) => (
              <StateCell key={state.name} name={state.name}>
                <Chip icon="retail" active className={state.className}>
                  Retail
                </Chip>
              </StateCell>
            ))}
          </div>
        </Row>
        <Row label="Something else: states">
          <div className="flex flex-wrap gap-6">
            {STATES.map((state) => (
              <StateCell key={state.name} name={state.name}>
                <Chip icon="plus" href="#chip" className={state.className}>
                  Something else
                </Chip>
              </StateCell>
            ))}
          </div>
        </Row>
      </KitSection>

      <KitSection id="switch" title="Switch">
        <Row label="Off: states">
          <div className="flex flex-wrap gap-6">
            {STATES.map((state) => (
              <StateCell key={state.name} name={state.name}>
                <SwitchDemo className={state.className} />
              </StateCell>
            ))}
          </div>
        </Row>
        <Row label="On: states">
          <div className="flex flex-wrap gap-6">
            {STATES.map((state) => (
              <StateCell key={state.name} name={state.name}>
                <SwitchDemo initial className={state.className} />
              </StateCell>
            ))}
          </div>
        </Row>
      </KitSection>

      <KitSection id="color" title="Colour">
        <Row label="From the brief">
          <Swatches colors={BRIEF_COLORS} />
        </Row>
        <Row label="Added from the design file, for these components">
          <Swatches colors={DESIGN_COLORS} />
        </Row>
        <Row label="From the brand guide">
          <Swatches colors={LOGO_COLORS} />
        </Row>
      </KitSection>

      <KitSection id="type" title="Type">
        <Row label="hero: Funnel Display 600">
          <p className="font-display font-semibold text-hero text-text">
            You run
            <br />
            the business.
          </p>
        </Row>
        <Row label="h2: Funnel Display 600, with the accent word">
          <p className="max-w-[880px] font-display font-semibold text-h2 text-text">
            Your leads aren't the problem.{" "}
            <span className="text-emerald">The leaks are.</span>
          </p>
        </Row>
        <Row label="statement: Funnel Display 600">
          <p className="font-display font-semibold text-statement text-text">
            Grow <span className="text-emerald">2x.</span>
          </p>
        </Row>
        <Row label="body: Funnel Sans 400 and 500">
          <p className="max-w-[700px] text-[19px] text-muted leading-[1.6]">
            Most businesses lose customers between the first message and the
            follow-up.
          </p>
          <p className="font-medium text-base">
            Priced per project, agreed before we build
          </p>
        </Row>
        <Row label="eyebrow: Martian Mono 11.5px">
          <Eyebrow>The real problem</Eyebrow>
        </Row>
        <Row label="label: Martian Mono 9.5px">
          <p className="font-mono text-dim text-label">REVENUE / MO</p>
        </Row>
      </KitSection>

      <KitSection id="shape" title="Shape, layout and light">
        <Row label="Radii">
          <ul className="flex flex-wrap gap-6">
            {RADII.map(({ name, value, className }) => (
              <li key={name}>
                <div
                  data-radius={value}
                  className={cn(
                    "h-24 w-40 border border-line bg-surface",
                    className,
                  )}
                />
                <p className="mt-3 flex justify-between font-mono text-xs">
                  {name}
                  <span className="text-dim">{value}</span>
                </p>
              </li>
            ))}
          </ul>
        </Row>
        <Row label="Layout">
          <ul className="flex flex-col gap-2 text-muted">
            <li>Page container: 1328px</li>
            <li>Gutter: 20px to 56px, 4% of the width</li>
            <li>Section padding: 140px, or 96px under 768px</li>
          </ul>
        </Row>
        <Row label="Shadows">
          <ul className="flex flex-wrap gap-x-14 gap-y-10">
            {SHADOWS.map(({ name, className }) => (
              <li key={name}>
                <div className={cn("h-14 w-32 rounded-pill", className)} />
                <p className="mt-8 font-mono text-xs">{name}</p>
              </li>
            ))}
          </ul>
        </Row>
        <Row label="Grain: hero stage only">
          <div className="relative h-40 overflow-hidden rounded-card bg-surface-2">
            <Grain />
          </div>
        </Row>
      </KitSection>

      <KitSection id="motion" title="Motion">
        <MotionDemo />
        <Row label="marquee">
          <div className="overflow-hidden">
            <div className="flex w-max animate-marquee gap-[52px]">
              {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map(
                (service, index) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: static repeats
                    key={index}
                    className="flex items-center gap-[52px] whitespace-nowrap font-display font-semibold text-[34px] text-quiet"
                  >
                    {service}
                    <span className="size-2.5 rounded-full bg-emerald" />
                  </span>
                ),
              )}
            </div>
          </div>
        </Row>
        <div className="grid gap-10 md:grid-cols-4">
          <Row label="flow">
            <div className="relative mt-4 h-0.5 bg-line">
              <span className="-top-1 absolute size-2.5 animate-flow rounded-full bg-emerald" />
            </div>
          </Row>
          <Row label="bar">
            <div className="flex h-20 items-end gap-2">
              {BARS.map(({ height, color, delay }) => (
                <span
                  key={height}
                  className={cn(
                    "flex-1 origin-bottom animate-bar rounded-[6px]",
                    height,
                    color,
                    delay,
                  )}
                />
              ))}
            </div>
          </Row>
          <Row label="dot">
            <div className="flex gap-1.5 pt-2">
              {["", "[animation-delay:.15s]", "[animation-delay:.3s]"].map(
                (delay) => (
                  <span
                    key={delay}
                    className={cn(
                      "size-2 animate-dot rounded-full bg-emerald-2 opacity-40",
                      delay,
                    )}
                  />
                ),
              )}
            </div>
          </Row>
          <Row label="pulse">
            <span className="size-3 animate-pulse rounded-full bg-emerald" />
          </Row>
        </div>
        <Row label="reveal and grow: driven by scroll">
          <div className="reveal rounded-card border border-line bg-surface p-9">
            <div className="h-2.5 rounded-pill bg-line">
              <div className="grow h-full rounded-pill bg-emerald" />
            </div>
          </div>
        </Row>
      </KitSection>

      <KitSection id="icons" title="Icons">
        <ul className="flex flex-wrap gap-x-10 gap-y-6">
          {ICON_NAMES.map((name) => (
            <li key={name} className="flex items-center gap-3 text-muted">
              <Icon name={name} size={24} className="text-mint" />
              {name}
            </li>
          ))}
        </ul>
      </KitSection>
    </main>
  );
}

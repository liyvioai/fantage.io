import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { ICON_NAMES, Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { ChipDemo } from "./ChipDemo";
import { MotionDemo } from "./MotionDemo";
import { PseudoStates } from "./PseudoStates";
import { SwitchDemo } from "./SwitchDemo";
import {
  CONTROL_COLORS,
  LOGO_COLORS,
  PAGE_COLORS,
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

const TYPE = [
  {
    name: "hero",
    className: "font-display font-medium text-hero",
    text: "You run the business.",
  },
  {
    name: "chapter",
    className: "font-display font-medium text-chapter",
    text: "So we build you a night shift.",
  },
  {
    name: "sentence",
    className: "font-display font-medium text-sentence",
    text: "Every month, 120 people ask about your business.",
  },
  {
    name: "body",
    className: "text-body",
    text: "It knows your prices, your stock and your calendar, and it doesn't sleep.",
  },
] as const;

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
      className="flex flex-col gap-10 border-line border-t py-16"
    >
      <h2 className="font-display font-medium text-step">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-dim text-sm">{label}</p>
      {children}
    </div>
  );
}

function Swatches({
  colors,
}: {
  colors: typeof PAGE_COLORS | typeof CONTROL_COLORS | typeof LOGO_COLORS;
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
      {colors.map(({ name, value, use, className }) => (
        <li key={name}>
          <div
            data-swatch={value}
            className={cn("h-20 rounded-inner border border-line", className)}
          />
          <p className="mt-3 flex justify-between text-sm">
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
    <main className="night mx-auto max-w-page px-gutter pb-28">
      <PseudoStates />
      <header className="flex flex-col gap-5 py-16">
        <h1 className="font-display font-medium text-h2">Fantage kit</h1>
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
        <Row label="Night, day and brand">
          <Swatches colors={PAGE_COLORS} />
        </Row>
        <Row label="Buttons, chips and the switch">
          <Swatches colors={CONTROL_COLORS} />
        </Row>
        <Row label="From the brand guide">
          <Swatches colors={LOGO_COLORS} />
        </Row>
      </KitSection>

      <KitSection id="type" title="Type">
        {TYPE.map(({ name, className, text }) => (
          <Row key={name} label={name}>
            <p className={cn("max-w-[1000px] text-text", className)}>{text}</p>
          </Row>
        ))}
      </KitSection>

      <KitSection id="shape" title="Shape, layout and light">
        <Row label="Radii">
          <ul className="flex flex-wrap gap-6">
            {RADII.map(({ name, value, className }) => (
              <li key={name}>
                <div
                  data-radius={value}
                  className={cn(
                    "h-24 w-40 border border-line bg-night-2",
                    className,
                  )}
                />
                <p className="mt-3 flex justify-between text-sm">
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
            <li>Hero, menu and film switch to their desktop layout at 901px</li>
          </ul>
        </Row>
        <Row label="Shadows">
          <ul className="flex flex-wrap gap-x-14 gap-y-10">
            {SHADOWS.map(({ name, className }) => (
              <li key={name}>
                <div className={cn("h-14 w-32 rounded-pill", className)} />
                <p className="mt-8 text-sm">{name}</p>
              </li>
            ))}
          </ul>
        </Row>
      </KitSection>

      <KitSection id="motion" title="Motion">
        <MotionDemo />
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

import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Icon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import { BUILD } from "@/content/home";
import { SERVICES } from "@/content/services";
import { cn } from "@/lib/cn";

const BARS = [
  { height: 45, tall: false },
  { height: 70, tall: false },
  { height: 55, tall: false },
  { height: 85, tall: true },
  { height: 65, tall: false },
  { height: 100, tall: true },
];

const DOT_DELAYS = ["0s", "0.15s", "0.3s"];

function Chat() {
  const [question, reply] = BUILD.chat;
  const bubble = "rounded-[18px] px-3.5 py-2.5 text-sm";
  const theirs = "self-start border border-bubble-line bg-bubble";
  return (
    <div
      aria-hidden="true"
      className="flex flex-[1_1_240px] flex-col justify-center gap-2"
    >
      <p
        className={cn(bubble, "self-end rounded-br-[4px] bg-emerald text-ink")}
      >
        {question}
      </p>
      <p className={cn(bubble, theirs, "rounded-bl-[4px]")}>{reply}</p>
      <p className={cn(bubble, theirs, "flex gap-1.5 py-[15px]")}>
        {DOT_DELAYS.map((animationDelay) => (
          <span
            key={animationDelay}
            className="size-2 animate-dot rounded-full bg-emerald-2 opacity-40"
            style={{ animationDelay }}
          />
        ))}
      </p>
    </div>
  );
}

function AlwaysOn() {
  return (
    <p className="flex items-center gap-3">
      <strong className="font-display font-semibold text-[64px] leading-none tracking-[-0.04em]">
        24/7
      </strong>
      <span className="size-3 animate-pulse rounded-full bg-emerald" />
    </p>
  );
}

function FlowLine() {
  return (
    <div aria-hidden="true" className="relative my-3 h-0.5 bg-rule">
      <span className="-top-1 absolute size-2.5 animate-flow rounded-full bg-emerald shadow-flow" />
    </div>
  );
}

function Bars() {
  return (
    <div aria-hidden="true" className="flex h-20 items-end gap-2">
      {BARS.map(({ height, tall }, index) => (
        <span
          key={height}
          className={cn(
            "flex-1 origin-bottom animate-bar rounded-[6px]",
            tall ? "bg-emerald" : "bg-tint-bar",
          )}
          style={{ height: `${height}%`, animationDelay: `${index * 0.2}s` }}
        />
      ))}
    </div>
  );
}

function Phone() {
  return (
    <div
      aria-hidden="true"
      className="flex h-[124px] w-[76px] flex-col gap-1.5 self-center rounded-[18px] border-2 border-frame px-2.5 py-3"
    >
      <span className="h-2 w-3/5 rounded-[4px] bg-emerald" />
      <span className="h-1.5 rounded-[3px] bg-tint-bar" />
      <span className="h-1.5 w-4/5 rounded-[3px] bg-tint-bar" />
      <span className="flex-1 rounded-[8px] bg-tint-track" />
    </div>
  );
}

function Browser() {
  return (
    <div
      aria-hidden="true"
      className="flex-[1_1_260px] overflow-hidden rounded-[16px] border border-frame"
    >
      <div className="flex gap-1.5 border-line border-b px-3 py-2.5">
        {DOT_DELAYS.map((id) => (
          <span key={id} className="size-2 rounded-full bg-frame" />
        ))}
      </div>
      <div className="flex flex-col gap-2.5 p-[18px]">
        <span className="h-3.5 w-[70%] rounded-[4px] bg-text" />
        <span className="h-2 w-[90%] rounded-[4px] bg-rule" />
        <span className="h-2 w-3/5 rounded-[4px] bg-rule" />
        <span className="mt-1.5 h-[30px] w-[120px] rounded-pill bg-emerald" />
      </div>
    </div>
  );
}

type ServiceCardProps = {
  index: number;
  wide?: boolean;
  className?: string;
  children: ReactNode;
};

function ServiceCard({ index, wide, className, children }: ServiceCardProps) {
  const service = SERVICES[index];
  if (!service) return null;
  return (
    <Card
      lift
      className={cn(
        "reveal flex p-7 md:p-8",
        wide
          ? "flex-[2_1_300px] flex-wrap gap-7 md:flex-[2_1_626px]"
          : "flex-[1_1_300px] flex-col justify-between gap-5 md:flex-[1_1_366px]",
        className,
      )}
    >
      <div className={cn("flex flex-col gap-3", wide && "flex-[1_1_220px]")}>
        <span className="font-mono text-emerald-2 text-xs">0{index + 1}</span>
        <h3 className="font-display font-semibold text-[28px] leading-[1.25] tracking-[-0.02em]">
          {service.title}
        </h3>
        <p className="text-muted leading-[1.6]">{service.body}</p>
      </div>
      {children}
    </Card>
  );
}

export function Build() {
  return (
    <Section id="build" joined className="gap-12">
      <div className="reveal flex flex-wrap items-end justify-between gap-6">
        <Heading
          eyebrow={BUILD.eyebrow}
          title={BUILD.title}
          accent={BUILD.accent}
          className="max-w-[780px]"
        />
        <p className="max-w-[380px] text-lg text-muted leading-[1.6]">
          {BUILD.sub}
        </p>
      </div>
      <div className="flex flex-wrap gap-5">
        <ServiceCard index={0} wide className="md:min-h-[386px]">
          <Chat />
        </ServiceCard>
        <ServiceCard index={1} className="md:min-h-[386px]">
          <AlwaysOn />
        </ServiceCard>
        <ServiceCard index={2} className="min-h-[300px] md:min-h-[366px]">
          <FlowLine />
        </ServiceCard>
        <ServiceCard index={3} className="min-h-[300px] md:min-h-[366px]">
          <Bars />
        </ServiceCard>
        <ServiceCard index={4} className="min-h-[300px] md:min-h-[366px]">
          <Phone />
        </ServiceCard>
        <ServiceCard index={5} wide className="items-center md:min-h-[346px]">
          <Browser />
        </ServiceCard>
        <a
          href="#contact"
          className="reveal group hover:-translate-y-1.5 flex min-h-[280px] min-w-0 flex-[1_1_300px] md:min-h-[346px] md:flex-[1_1_366px] flex-col justify-between gap-5 rounded-card bg-emerald p-7 text-ink transition-[translate] duration-450 ease-out-soft md:p-8"
        >
          <span className="font-mono text-xs">07</span>
          <span className="font-display font-semibold text-[32px] leading-[1.1] tracking-[-0.02em]">
            {BUILD.other.title}
          </span>
          <span className="inline-flex items-center gap-2.5 font-bold">
            {BUILD.other.cta}
            <span className="grid size-[34px] place-items-center rounded-full bg-ink text-text transition-[translate] duration-250 group-hover:translate-x-[5px]">
              <Icon name="arrow-right" size={18} strokeWidth={2.2} />
            </span>
          </span>
        </a>
      </div>
    </Section>
  );
}

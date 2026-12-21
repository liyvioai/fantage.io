"use client";

import { useState } from "react";
import { Chip } from "@/components/ui/Chip";

const INDUSTRIES = [
  { icon: "restaurant", label: "Restaurant" },
  { icon: "retail", label: "Retail" },
  { icon: "clinic", label: "Clinic" },
  { icon: "logistics", label: "Logistics" },
  { icon: "real-estate", label: "Real estate" },
  { icon: "gym", label: "Gym" },
] as const;

export function ChipDemo() {
  const [active, setActive] = useState(0);

  return (
    <div className="flex max-w-[470px] flex-wrap gap-2">
      {INDUSTRIES.map(({ icon, label }, index) => (
        <Chip
          key={label}
          icon={icon}
          active={index === active}
          onClick={() => setActive(index)}
        >
          {label}
        </Chip>
      ))}
      <Chip icon="plus" href="#chip">
        Something else
      </Chip>
    </div>
  );
}

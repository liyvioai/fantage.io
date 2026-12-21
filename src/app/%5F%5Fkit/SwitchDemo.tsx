"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/Switch";

type SwitchDemoProps = { initial?: boolean; className?: string };

export function SwitchDemo({
  initial = false,
  className = "",
}: SwitchDemoProps) {
  const [checked, setChecked] = useState(initial);

  return (
    <Switch
      checked={checked}
      onCheckedChange={setChecked}
      offLabel="Without"
      onLabel="With Fantage"
      className={className}
    />
  );
}

"use client";

import { Switch } from "@/components/ui/switch";

export function TableActiveFilter({
  label,
  checked,
  onChange
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <Switch checked={checked} onCheckedChange={onChange} label={label} />
  );
}

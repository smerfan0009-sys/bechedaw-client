"use client";

import type { ReactNode } from "react";
import { ArrowUpDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const SORT_OPTIONS = [
  { label: "Newest First", value: "newest" },
  { label: "Most Popular (Views)", value: "popular" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];

interface OptionSelectProps {
  value: string;
  options: { label: string; value: string }[];
  onChange: (value: string) => void;
  className?: string;
  icon?: ReactNode;
}

// Shows the option label (not the raw value or database id) in the trigger
export function OptionSelect({
  value,
  options,
  onChange,
  className,
  icon,
}: OptionSelectProps) {
  const selected = options.find((o) => o.value === value) ?? options[0];

  return (
    <Select
      value={value}
      onValueChange={(next) => onChange(String(next ?? options[0].value))}
    >
      <SelectTrigger className={className}>
        {icon}
        <SelectValue>{selected?.label}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function SortSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <OptionSelect
      value={value}
      options={SORT_OPTIONS}
      onChange={onChange}
      icon={<ArrowUpDown className="h-4 w-4 mr-2 text-muted-foreground" />}
      className="w-full sm:w-[225px] h-11 rounded-xl bg-background"
    />
  );
}

import React from "react";

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
  subtitle?: string;
}

export interface DropdownGroup<T extends string = string> {
  groupLabel: string;
  options: DropdownOption<T>[];
}

interface GroupedDropdownSelectorProps<T extends string = string> {
  label?: string;
  value: T;
  groups: DropdownGroup<T>[];
  onChange: (val: T) => void;
  className?: string;
}

export function GroupedDropdownSelector<T extends string = string>({
  label,
  value,
  groups,
  onChange,
  className = "",
}: GroupedDropdownSelectorProps<T>) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
          {label}
        </span>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--primary)]"
      >
        {groups.map((grp) => (
          <optgroup key={grp.groupLabel} label={grp.groupLabel}>
            {grp.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
                {opt.subtitle ? ` — ${opt.subtitle}` : ""}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

interface FlatDropdownSelectorProps<T extends string = string> {
  label?: string;
  value: T;
  options: DropdownOption<T>[];
  onChange: (val: T) => void;
  className?: string;
}

export function FlatDropdownSelector<T extends string = string>({
  label,
  value,
  options,
  onChange,
  className = "",
}: FlatDropdownSelectorProps<T>) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
          {label}
        </span>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--primary)]"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
            {opt.subtitle ? ` — ${opt.subtitle}` : ""}
          </option>
        ))}
      </select>
    </label>
  );
}

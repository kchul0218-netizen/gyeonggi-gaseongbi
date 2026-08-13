"use client";

import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import ToggleSwitch from "@/components/ToggleSwitch";

export function SettingsGroup({ children }: { children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
      {children}
    </section>
  );
}

export function SettingsDivider() {
  return <div className="mx-4 h-px bg-gray-100 dark:bg-gray-700" />;
}

export function SettingsToggleRow({
  icon,
  label,
  checked,
  onChange,
}: {
  icon: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-4">
      <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
        {icon} {label}
      </span>
      <ToggleSwitch checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

export function SettingsActionRow({
  icon,
  label,
  onClick,
  destructive = false,
}: {
  icon: string;
  label: string;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition-colors active:bg-gray-50 dark:active:bg-gray-700/60 ${
        destructive ? "text-red-600 dark:text-red-400" : "text-gray-900 dark:text-gray-100"
      }`}
    >
      <span className="text-sm font-semibold">
        {icon} {label}
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 opacity-40" />
    </button>
  );
}

export function SettingsLinkRow({
  icon,
  label,
  href,
}: {
  icon: string;
  label: string;
  href: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between gap-3 px-4 py-4 text-gray-900 transition-colors active:bg-gray-50 dark:text-gray-100 dark:active:bg-gray-700/60"
    >
      <span className="text-sm font-semibold">
        {icon} {label}
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 opacity-40" />
    </a>
  );
}

import type { ReactNode } from "react";

interface MobileShellProps {
  children: ReactNode;
  className?: string;
}

/** App-in-Toss WebView centering wrapper (max-width 480px) — natural document flow */
export default function MobileShell({ children, className = "" }: MobileShellProps) {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      <div
        className={`relative mx-auto w-full max-w-[480px] min-h-screen bg-white shadow-lg dark:bg-gray-900 dark:shadow-black/20 ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

"use client";

import { Heart, Home, MapPin } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "홈", icon: Home },
  { href: "/nearby", label: "내 주변", icon: MapPin },
  { href: "/favorites", label: "찜한 목록", icon: Heart },
] as const;

/** AdBanner(60px) + BottomNav(56px) */
export const BOTTOM_NAV_OFFSET = 60;
export const BOTTOM_NAV_HEIGHT = 56;
export const BOTTOM_INSET = BOTTOM_NAV_OFFSET + BOTTOM_NAV_HEIGHT;

/** pb-40 — nav + ad + safe scroll area for last content item */
export const PAGE_BOTTOM_PADDING = 160;
export const PAGE_BOTTOM_CLASS = "pb-40";

function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="pointer-events-auto fixed bottom-[60px] left-1/2 z-[60] w-full max-w-[480px] -translate-x-1/2 rounded-t-2xl border-t border-gray-100 bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.08)] dark:border-gray-800 dark:bg-gray-900 dark:shadow-black/30"
      aria-label="하단 네비게이션"
    >
      <ul className="flex h-14 items-stretch justify-around px-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = isNavItemActive(pathname, href);

          return (
            <li key={href} className="flex flex-1">
              <Link
                href={href}
                prefetch
                className={`flex h-full w-full flex-col items-center justify-center gap-0.5 transition-colors duration-200 ${
                  isActive ? "text-blue-500" : "text-gray-400 active:text-gray-600 dark:text-gray-500 dark:active:text-gray-300"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon
                  className={`h-5 w-5 ${isActive ? "text-blue-500" : ""} ${
                    isActive && href === "/favorites" ? "fill-blue-500" : ""
                  } ${isActive && href === "/" ? "fill-blue-500" : ""} ${
                    isActive && href === "/nearby" ? "fill-blue-500" : ""
                  }`}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className={`text-[11px] ${isActive ? "font-bold text-blue-500" : "font-medium"}`}>
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

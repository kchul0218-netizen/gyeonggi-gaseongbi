"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
  SettingsActionRow,
  SettingsDivider,
  SettingsGroup,
  SettingsLinkRow,
  SettingsToggleRow,
} from "@/components/SettingsRows";
import { PAGE_BOTTOM_CLASS } from "@/components/BottomNav";
import { clearAllFavorites } from "@/lib/favorites";
import {
  APP_VERSION,
  isSmartCheckInEnabled,
  REPORT_STORE_URL,
  setSmartCheckInEnabled,
  SETTINGS_CHANGED_EVENT,
} from "@/lib/settings";
import { clearAllVisitedStores } from "@/lib/visited-stores";

export default function SettingsContent() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [smartCheckIn, setSmartCheckIn] = useState(true);

  useEffect(() => {
    setMounted(true);
    setSmartCheckIn(isSmartCheckInEnabled());
  }, []);

  useEffect(() => {
    const syncSettings = () => setSmartCheckIn(isSmartCheckInEnabled());
    window.addEventListener(SETTINGS_CHANGED_EVENT, syncSettings);
    return () => window.removeEventListener(SETTINGS_CHANGED_EVENT, syncSettings);
  }, []);

  const isDarkMode = theme === "dark";

  const handleDarkModeChange = (enabled: boolean) => {
    setTheme(enabled ? "dark" : "light");
  };

  const handleSmartCheckInChange = (enabled: boolean) => {
    setSmartCheckIn(enabled);
    setSmartCheckInEnabled(enabled);
  };

  const handleClearFavorites = () => {
    if (!window.confirm("정말 초기화하시겠습니까?")) return;
    clearAllFavorites();
  };

  const handleClearVisited = () => {
    if (!window.confirm("정말 초기화하시겠습니까?")) return;
    clearAllVisitedStores();
  };

  return (
    <div className={`px-5 pt-4 ${PAGE_BOTTOM_CLASS}`}>
      <SettingsGroup>
        <SettingsToggleRow
          icon="🌙"
          label="다크 모드"
          checked={mounted ? isDarkMode : false}
          onChange={handleDarkModeChange}
        />
      </SettingsGroup>

      <div className="mt-4">
        <SettingsGroup>
          <SettingsToggleRow
            icon="📍"
            label="스마트 방문 알림 켜기"
            checked={smartCheckIn}
            onChange={handleSmartCheckInChange}
          />
        </SettingsGroup>
      </div>

      <div className="mt-4">
        <SettingsGroup>
          <SettingsActionRow
            icon="🗑️"
            label="찜한 목록 전체 삭제"
            onClick={handleClearFavorites}
            destructive
          />
          <SettingsDivider />
          <SettingsActionRow
            icon="🔄"
            label="방문 인증 내역 초기화"
            onClick={handleClearVisited}
            destructive
          />
        </SettingsGroup>
      </div>

      <div className="mt-4">
        <SettingsGroup>
          <SettingsLinkRow
            icon="📢"
            label="우리 동네 갓성비 맛집 제보하기"
            href={REPORT_STORE_URL}
          />
        </SettingsGroup>
      </div>

      <p className="mt-10 pb-6 text-center text-xs text-gray-400 dark:text-gray-500">
        버전 정보 {APP_VERSION}
      </p>
    </div>
  );
}

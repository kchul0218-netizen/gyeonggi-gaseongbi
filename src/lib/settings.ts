const STORAGE_KEY = "smartCheckInEnabled";

export const SETTINGS_CHANGED_EVENT = "gyeonggi-settings-changed";

function dispatchSettingsChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SETTINGS_CHANGED_EVENT));
}

export function isSmartCheckInEnabled(): boolean {
  if (typeof window === "undefined") return true;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return true;
    return raw === "true";
  } catch {
    return true;
  }
}

export function setSmartCheckInEnabled(enabled: boolean) {
  localStorage.setItem(STORAGE_KEY, String(enabled));
  dispatchSettingsChanged();
}

export const REPORT_STORE_URL = "https://forms.gle/example-gyeonggi-report";

export const APP_VERSION = "v1.0.0";

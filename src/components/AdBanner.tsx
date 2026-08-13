/**
 * Bottom sticky ad placeholder for Toss Ads / Google AdMob.
 *
 * TODO (Toss Ads):
 *   Insert Toss Mini App ad unit script in layout.tsx or here via dynamic import.
 *   Example: <div id="toss-ad-banner" data-unit-id="YOUR_UNIT_ID" />
 *
 * TODO (AdMob Web):
 *   Load Google AdMob script and render ad slot inside the banner container below.
 *   Example: https://developers.google.com/admob/web/quick-start
 */
export default function AdBanner() {
  return (
    <div
      className="fixed bottom-0 left-1/2 z-40 flex h-[60px] w-full max-w-[480px] -translate-x-1/2 items-center justify-center border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900"
      role="complementary"
      aria-label="광고 배너"
    >
      <div className="flex flex-col items-center gap-0.5">
        <span className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
          Advertisement
        </span>
        <span className="text-xs text-gray-400">
          Toss Ads / AdMob 배너 영역 (60px)
        </span>
      </div>
    </div>
  );
}

export interface KakaoShareContent {
  title: string;
  description: string;
  imageUrl: string;
  url: string;
}

const KAKAO_SDK_URL =
  "https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js";

const LOCALHOST_FALLBACK_ORIGIN = "http://localhost:3000";

let sdkReadyPromise: Promise<typeof window.Kakao> | null = null;
let sdkReadyResolver: ((kakao: typeof window.Kakao) => void) | null = null;
let initializedKakao: typeof window.Kakao | null = null;
let hasShownKeyAlert = false;

/** Kakao JavaScript SDK용 앱 키 (공유). 없으면 지도 키로 fallback */
export function getKakaoAppKey(): string {
  return (
    process.env.NEXT_PUBLIC_KAKAO_APP_KEY ??
    process.env.NEXT_PUBLIC_KAKAO_MAP_KEY ??
    ""
  );
}

export function getKakaoSdkUrl(): string {
  return KAKAO_SDK_URL;
}

function getKakaoSdk(): typeof window.Kakao | undefined {
  if (typeof window === "undefined") return undefined;
  return window.Kakao;
}

function notifyKakaoKeyIssue(reason: string): void {
  console.warn("[KakaoShare] 카카오 키/초기화 문제:", reason);

  if (typeof window === "undefined" || hasShownKeyAlert) {
    return;
  }

  hasShownKeyAlert = true;
  alert("카카오 키가 설정되지 않았습니다.");
}

function getCurrentOrigin(): string {
  if (typeof window === "undefined") {
    return LOCALHOST_FALLBACK_ORIGIN;
  }

  const { protocol, hostname, port } = window.location;

  if (hostname === "localhost" || hostname === "127.0.0.1") {
    const resolvedPort = port || "3000";
    return `${protocol}//${hostname}:${resolvedPort}`;
  }

  return window.location.origin;
}

/** 상대·절대 URL을 현재 origin(localhost:3000 포함) 기준 절대 URL로 변환 */
export function resolveShareUrl(rawUrl: string): string {
  const fallbackOrigin = getCurrentOrigin();

  if (!rawUrl.trim()) {
    if (typeof window !== "undefined") {
      return window.location.href;
    }
    return `${fallbackOrigin}/`;
  }

  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
    try {
      const parsed = new URL(rawUrl);
      if (
        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") &&
        !parsed.port
      ) {
        parsed.port = typeof window !== "undefined" && window.location.port
          ? window.location.port
          : "3000";
      }
      return parsed.href;
    } catch {
      return rawUrl;
    }
  }

  const base =
    typeof window !== "undefined" ? window.location.href : `${fallbackOrigin}/`;

  try {
    const resolved = new URL(rawUrl, base);

    if (
      (resolved.hostname === "localhost" || resolved.hostname === "127.0.0.1") &&
      !resolved.port
    ) {
      resolved.port = typeof window !== "undefined" && window.location.port
        ? window.location.port
        : "3000";
    }

    return resolved.href;
  } catch {
    const path = rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`;
    return `${fallbackOrigin}${path}`;
  }
}

function createSdkReadyPromise(): Promise<typeof window.Kakao> {
  if (!sdkReadyPromise) {
    sdkReadyPromise = new Promise((resolve) => {
      sdkReadyResolver = resolve;
    });
  }
  return sdkReadyPromise;
}

/** KakaoSdkInitializer에서 SDK 로드 후 호출 */
export function initializeKakaoSdk(): boolean {
  console.log("카카오 앱 키:", process.env.NEXT_PUBLIC_KAKAO_APP_KEY);

  const appKey = getKakaoAppKey();
  const kakao = getKakaoSdk();

  if (!appKey) {
    notifyKakaoKeyIssue("NEXT_PUBLIC_KAKAO_APP_KEY가 비어 있습니다.");
    return false;
  }

  if (!kakao) {
    notifyKakaoKeyIssue("Kakao SDK 객체를 찾을 수 없습니다.");
    return false;
  }

  if (!kakao.isInitialized()) {
    kakao.init(appKey);
  }

  console.log("[KakaoShare] Kakao.isInitialized():", kakao.isInitialized());

  if (!kakao.isInitialized()) {
    notifyKakaoKeyIssue("Kakao.init() 이후에도 isInitialized()가 false입니다.");
    return false;
  }

  initializedKakao = kakao;

  if (sdkReadyResolver) {
    sdkReadyResolver(kakao);
    sdkReadyResolver = null;
  }

  return true;
}

/** Script onLoad 이후 layout에서 호출 */
export function markKakaoSdkReady(): void {
  initializeKakaoSdk();
}

export function waitForKakaoSdk(timeoutMs = 8000): Promise<typeof window.Kakao> {
  const appKey = getKakaoAppKey();

  if (!appKey) {
    notifyKakaoKeyIssue("NEXT_PUBLIC_KAKAO_APP_KEY not configured");
    return Promise.reject(new Error("NEXT_PUBLIC_KAKAO_APP_KEY not configured"));
  }

  if (initializedKakao?.isInitialized()) {
    return Promise.resolve(initializedKakao);
  }

  const existing = getKakaoSdk();
  if (existing && initializeKakaoSdk()) {
    return Promise.resolve(existing);
  }

  const readyPromise = createSdkReadyPromise();

  return new Promise((resolve, reject) => {
    const timeoutId = window.setTimeout(() => {
      notifyKakaoKeyIssue("Kakao SDK initialization timed out");
      reject(new Error("Kakao SDK initialization timed out"));
    }, timeoutMs);

    readyPromise
      .then((kakao) => {
        window.clearTimeout(timeoutId);

        if (!kakao.isInitialized()) {
          notifyKakaoKeyIssue("SDK ready promise resolved but not initialized");
          reject(new Error("Kakao SDK is not initialized"));
          return;
        }

        resolve(kakao);
      })
      .catch((error) => {
        window.clearTimeout(timeoutId);
        reject(error);
      });
  });
}

export function loadKakaoShareSdk(): Promise<typeof window.Kakao> {
  return waitForKakaoSdk();
}

export function normalizeShareContent(content: KakaoShareContent): KakaoShareContent {
  const normalizedUrl = resolveShareUrl(content.url);
  const normalizedImageUrl = resolveShareUrl(content.imageUrl);

  console.log("[KakaoShare] normalizeShareContent", {
    inputUrl: content.url,
    resolvedUrl: normalizedUrl,
    currentHref: typeof window !== "undefined" ? window.location.href : null,
    origin: getCurrentOrigin(),
  });

  return {
    title: content.title.slice(0, 200),
    description: content.description.slice(0, 200),
    imageUrl: normalizedImageUrl,
    url: normalizedUrl,
  };
}

export async function shareViaKakao(content: KakaoShareContent): Promise<void> {
  const kakao = await loadKakaoShareSdk();
  const normalized = normalizeShareContent(content);

  if (!kakao.isInitialized()) {
    notifyKakaoKeyIssue("shareViaKakao 호출 시 isInitialized()가 false입니다.");
    throw new Error("Kakao SDK is not initialized");
  }

  if (!kakao.Share?.sendDefault) {
    throw new Error("Kakao.Share API is unavailable");
  }

  const webUrl = normalized.url;
  const mobileWebUrl = normalized.url;

  console.log("[KakaoShare] sendDefault link.webUrl:", webUrl);
  console.log("[KakaoShare] sendDefault link.mobileWebUrl:", mobileWebUrl);

  kakao.Share.sendDefault({
    objectType: "feed",
    content: {
      title: normalized.title,
      description: normalized.description,
      imageUrl: normalized.imageUrl,
      link: {
        mobileWebUrl,
        webUrl,
      },
    },
    buttons: [
      {
        title: "코스 보러가기",
        link: {
          mobileWebUrl,
          webUrl,
        },
      },
    ],
  });
}

export async function shareViaWebShare(content: KakaoShareContent): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.share) return false;

  const normalized = normalizeShareContent(content);

  await navigator.share({
    title: normalized.title,
    text: normalized.description,
    url: normalized.url,
  });

  return true;
}

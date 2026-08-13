import { MapPin } from "lucide-react";

export default function Header() {
  return (
    <header className="border-b border-gray-100 bg-white px-5 pb-5 pt-6 dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-2 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500">
          <MapPin className="h-5 w-5 text-white" strokeWidth={2.5} />
        </div>
        <span className="text-xs font-semibold tracking-wide text-blue-500">
          App in Toss
        </span>
      </div>
      <h1 className="text-[32px] font-extrabold leading-tight tracking-tight text-gray-900 dark:text-gray-50">
        경기 갓성비
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
        만원으로 즐기는 찐 가성비 여행 코스만 모았어요 💸
      </p>
    </header>
  );
}

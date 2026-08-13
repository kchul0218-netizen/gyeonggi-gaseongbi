"use client";

interface ToastProps {
  message: string;
  visible: boolean;
}

export default function Toast({ message, visible }: ToastProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="toast-in pointer-events-none fixed bottom-[132px] left-1/2 z-[60] max-w-[calc(480px-2rem)] -translate-x-1/2 rounded-2xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white shadow-lg"
    >
      {message}
    </div>
  );
}

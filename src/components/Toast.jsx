import { CheckCircle2, Info, X } from "lucide-react";

export default function Toast({ message, type = "info", onClose }) {
  if (!message) return null;

  const isSuccess = type === "success";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
    >
      {isSuccess ? (
        <CheckCircle2 size={18} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Info size={18} className="shrink-0 text-blue-600 dark:text-blue-400" />
      )}
      <span className="leading-5">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="ml-1 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

import { AlertCircle, CheckCircle2, Info, Loader2 } from "lucide-react";

export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-[1rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
      <span>{message}</span>
    </div>
  );
}

export function SuccessBanner({ message }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2.5 rounded-[1rem] border border-[#fae5d3] bg-[#fdf4ee] px-4 py-3 text-sm text-[#97501f]">
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#b15f2c]" />
      <span>{message}</span>
    </div>
  );
}

export function LoadingState({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[1.5rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 py-14 text-[#111111]/60">
      <Loader2 className="mb-3 h-7 w-7 animate-spin text-[#b15f2c]" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-[#e6e5e2] bg-[#f1f0ee]/40 px-6 py-12 text-center">
      <Info className="mb-3 h-8 w-8 text-[#8d8d8d]" />
      <h3 className="text-base font-semibold text-[#111111]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#8d8d8d]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

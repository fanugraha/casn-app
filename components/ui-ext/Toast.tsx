type Tone = "success" | "danger" | "warning";

const tones: Record<Tone, string> = {
  success: "bg-success-600 text-white",
  danger: "bg-danger-600 text-white",
  warning: "bg-warning-600 text-white",
};

export type ToastProps = {
  pesan: string;
  tone?: Tone;
};

export function Toast({ pesan, tone = "success" }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-card px-4 py-2 text-center text-sm font-medium shadow-lg motion-safe:animate-fade-slide-up ${tones[tone]}`}
    >
      {pesan}
    </div>
  );
}

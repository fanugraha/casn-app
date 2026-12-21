import type { InputHTMLAttributes } from "react";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  pesanError?: string;
  tampilan?: "terang" | "gelap";
};

export function Input({
  label,
  name,
  pesanError,
  tampilan = "terang",
  className = "",
  ...props
}: InputProps) {
  const id = props.id ?? `input-${name}`;
  const errorId = `${id}-error`;
  const gelap = tampilan === "gelap";

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className={`text-sm font-medium ${gelap ? "text-white/90" : "text-foreground"}`}
      >
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={pesanError ? true : undefined}
        aria-describedby={pesanError ? errorId : undefined}
        className={`h-11 rounded-control border px-3 text-sm outline-none transition-colors disabled:opacity-60 ${
          gelap
            ? "rounded-lg border-transparent bg-white text-slate-800 placeholder:text-neutral-400 focus:border-warning-200 focus:ring-2 focus:ring-warning-200"
            : "border-neutral-200 bg-background text-foreground placeholder:text-neutral-500 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        } ${className}`}
        {...props}
      />
      {pesanError ? (
        <p
          id={errorId}
          role="alert"
          className={`text-xs ${gelap ? "text-warning-200" : "text-danger-700"}`}
        >
          {pesanError}
        </p>
      ) : null}
    </div>
  );
}

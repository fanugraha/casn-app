import type { InputHTMLAttributes } from "react";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  pesanError?: string;
};

export function Input({ label, name, pesanError, className = "", ...props }: InputProps) {
  const id = props.id ?? `input-${name}`;
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={pesanError ? true : undefined}
        aria-describedby={pesanError ? errorId : undefined}
        className={`h-11 rounded-control border border-neutral-200 bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-neutral-500 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 disabled:opacity-60 ${className}`}
        {...props}
      />
      {pesanError ? (
        <p id={errorId} role="alert" className="text-xs text-danger-700">
          {pesanError}
        </p>
      ) : null}
    </div>
  );
}

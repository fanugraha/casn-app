import type { TextareaHTMLAttributes } from "react";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  name: string;
  pesanError?: string;
  petunjuk?: string;
};

export function Textarea({
  label,
  name,
  pesanError,
  petunjuk,
  className = "",
  rows = 4,
  ...props
}: TextareaProps) {
  const id = props.id ?? `textarea-${name}`;
  const errorId = `${id}-error`;
  const petunjukId = `${id}-petunjuk`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        rows={rows}
        aria-invalid={pesanError ? true : undefined}
        aria-describedby={
          pesanError ? errorId : petunjuk ? petunjukId : undefined
        }
        className={`resize-y rounded-control border border-neutral-200 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-neutral-500 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 disabled:opacity-60 ${className}`}
        {...props}
      />
      {petunjuk ? (
        <p id={petunjukId} className="text-xs text-neutral-500">
          {petunjuk}
        </p>
      ) : null}
      {pesanError ? (
        <p id={errorId} role="alert" className="text-xs text-danger-700">
          {pesanError}
        </p>
      ) : null}
    </div>
  );
}

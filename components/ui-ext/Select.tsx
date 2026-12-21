import type { SelectHTMLAttributes } from "react";

export type OpsiSelect = {
  nilai: string;
  label: string;
};

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  name: string;
  opsi: OpsiSelect[];
  pesanError?: string;
};

export function Select({
  label,
  name,
  opsi,
  pesanError,
  className = "",
  ...props
}: SelectProps) {
  const id = props.id ?? `select-${name}`;
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <select
        id={id}
        name={name}
        aria-invalid={pesanError ? true : undefined}
        aria-describedby={pesanError ? errorId : undefined}
        className={`h-11 rounded-control border border-neutral-200 bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100 disabled:opacity-60 ${className}`}
        {...props}
      >
        {opsi.map((item) => (
          <option key={item.nilai} value={item.nilai}>
            {item.label}
          </option>
        ))}
      </select>
      {pesanError ? (
        <p id={errorId} role="alert" className="text-xs text-danger-700">
          {pesanError}
        </p>
      ) : null}
    </div>
  );
}

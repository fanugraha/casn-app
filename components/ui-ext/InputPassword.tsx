"use client";

import { useState, type InputHTMLAttributes } from "react";

export type InputPasswordProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  label: string;
  name: string;
  pesanError?: string;
  tampilan?: "terang" | "gelap";
};

export function InputPassword({
  label,
  name,
  pesanError,
  tampilan = "terang",
  className = "",
  id: idProp,
  ...props
}: InputPasswordProps) {
  const [terlihat, setTerlihat] = useState(false);
  const id = idProp ?? `input-${name}`;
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
      <div className="relative">
        <input
          id={id}
          name={name}
          type={terlihat ? "text" : "password"}
          aria-invalid={pesanError ? true : undefined}
          aria-describedby={pesanError ? errorId : undefined}
          className={`h-11 w-full rounded-control border pl-3 pr-12 text-sm outline-none transition-colors disabled:opacity-60 ${
            gelap
              ? "rounded-lg border-transparent bg-white text-slate-800 placeholder:text-neutral-400 focus:border-warning-200 focus:ring-2 focus:ring-warning-200"
              : "border-neutral-200 bg-background text-foreground placeholder:text-neutral-500 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          } ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setTerlihat((sebelumnya) => !sebelumnya)}
          aria-label={terlihat ? "Sembunyikan password" : "Tampilkan password"}
          aria-pressed={terlihat}
          aria-controls={id}
          title={terlihat ? "Sembunyikan password" : "Tampilkan password"}
          disabled={props.disabled}
          className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-control text-neutral-500 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-warning-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {terlihat ? (
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <path d="M3 3l18 18" />
              <path d="M10.6 10.7a2.5 2.5 0 0 0 3.5 3.5" />
              <path d="M9.5 5.6A10.6 10.6 0 0 1 12 5.3c5.8 0 9.5 6.7 9.5 6.7a17.4 17.4 0 0 1-3.1 3.9" />
              <path d="M6.4 7.2A16.8 16.8 0 0 0 2.5 12s3.7 6.7 9.5 6.7c1.4 0 2.7-.4 3.9-1" />
            </svg>
          ) : (
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <path d="M2.5 12S6.2 5.3 12 5.3 21.5 12 21.5 12 17.8 18.7 12 18.7 2.5 12 2.5 12Z" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
          )}
        </button>
      </div>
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

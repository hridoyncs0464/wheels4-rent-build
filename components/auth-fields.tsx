"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const inputBase =
  "w-full rounded-full border bg-page px-4 py-3 text-body-md text-navy placeholder:text-muted transition-colors focus:bg-card focus:outline-none focus:ring-2 focus:ring-navy focus:ring-offset-2 focus:ring-offset-page";

interface FieldShellProps {
  id: string;
  label: string;
  icon: LucideIcon;
  error?: string;
  hint?: string;
  labelAccessory?: ReactNode;
}

type InputProps = Omit<ComponentProps<"input">, "id" | "className">;

function FieldLabel({
  htmlFor,
  label,
  labelAccessory,
}: {
  htmlFor: string;
  label: string;
  labelAccessory?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={htmlFor} className="text-label-sm font-medium text-navy">
        {label}
      </label>
      {labelAccessory}
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="px-4 text-body-sm font-medium text-error-text">
      {message}
    </p>
  );
}

function borderTone(error?: string) {
  return error
    ? "border-error-text focus:border-error-text"
    : "border-border-subtle focus:border-navy";
}

export function TextField({
  id,
  label,
  icon: Icon,
  error,
  hint,
  labelAccessory,
  ...inputProps
}: FieldShellProps & InputProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1">
      <FieldLabel htmlFor={id} label={label} labelAccessory={labelAccessory} />
      <div className="relative flex items-center">
        <Icon
          className="pointer-events-none absolute left-4 size-5 text-muted"
          aria-hidden="true"
        />
        <input
          id={id}
          {...inputProps}
          aria-invalid={error ? true : undefined}
          aria-describedby={[hintId, error ? errorId : undefined].filter(Boolean).join(" ") || undefined}
          className={cn(inputBase, "pl-11", borderTone(error))}
        />
      </div>
      {hint ? (
        <p id={hintId} className="px-4 text-body-sm text-muted">
          {hint}
        </p>
      ) : null}
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function PasswordField({
  id,
  label,
  icon: Icon,
  error,
  hint,
  labelAccessory,
  ...inputProps
}: FieldShellProps & Omit<InputProps, "type">) {
  const [visible, setVisible] = useState(false);
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1">
      <FieldLabel htmlFor={id} label={label} labelAccessory={labelAccessory} />
      <div className="relative flex items-center">
        <Icon
          className="pointer-events-none absolute left-4 size-5 text-muted"
          aria-hidden="true"
        />
        <input
          id={id}
          {...inputProps}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={[hintId, error ? errorId : undefined].filter(Boolean).join(" ") || undefined}
          className={cn(inputBase, "pl-11 pr-12", borderTone(error))}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute right-1.5 flex size-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-page hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        >
          {visible ? (
            <EyeOff className="size-5" aria-hidden="true" />
          ) : (
            <Eye className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>
      {hint ? (
        <p id={hintId} className="px-4 text-body-sm text-muted">
          {hint}
        </p>
      ) : null}
      <FieldError id={errorId} message={error} />
    </div>
  );
}

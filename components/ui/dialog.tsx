"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto w-[calc(100%-2.5rem)] max-w-md rounded-card border-0 bg-transparent p-0 text-on-page backdrop:bg-navy/60 backdrop:backdrop-blur-sm"
    >
      <div className="flex max-h-[85dvh] flex-col gap-4 overflow-y-auto rounded-card bg-card p-6 shadow-card-hover">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="font-display text-title-lg font-semibold text-navy">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-page text-navy transition-colors hover:bg-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        {description ? (
          <p className="text-pretty text-body-sm text-muted">{description}</p>
        ) : null}
        {children}
      </div>
    </dialog>
  );
}

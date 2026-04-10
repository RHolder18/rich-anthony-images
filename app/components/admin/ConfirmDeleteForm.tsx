"use client";

import type { ReactNode } from "react";

interface ConfirmDeleteFormProps {
  action: (formData: FormData) => void;
  confirmText: string;
  buttonLabel: string;
  className?: string;
  children?: ReactNode;
}

export default function ConfirmDeleteForm({
  action,
  confirmText,
  buttonLabel,
  className,
  children,
}: ConfirmDeleteFormProps) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!confirm(confirmText)) {
          event.preventDefault();
        }
      }}
      className={className}
    >
      {children}
      <button
        type="submit"
        className="rounded-md border border-red-400/40 px-3 py-2 font-montserrat text-xs uppercase tracking-[0.25em] text-red-300/80 transition-colors hover:border-red-300/70 hover:text-red-200"
      >
        {buttonLabel}
      </button>
    </form>
  );
}

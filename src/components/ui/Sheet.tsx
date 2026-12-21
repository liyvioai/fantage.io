import type { ReactNode, RefObject } from "react";

type SheetProps = {
  ref: RefObject<HTMLDialogElement | null>;
  label: string;
  children: ReactNode;
};

/**
 * A panel over the page. The native dialog traps focus, closes on Esc and gives
 * focus back. Open it with `ref.current.showModal()`.
 */
export function Sheet({ ref, label, children }: SheetProps) {
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className="night fixed inset-x-4 top-4 bottom-auto m-0 w-auto max-w-none rounded-card border border-line bg-night-2 text-text-body backdrop:bg-night/80 open:animate-tick"
    >
      {children}
    </dialog>
  );
}

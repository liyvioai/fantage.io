"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { Sheet } from "@/components/ui/Sheet";
import { NAV, PRIMARY_CTA } from "@/content/site";

const ICON_BUTTON =
  "grid size-11 flex-none place-items-center rounded-full border border-text/20 text-text";

/** The page stays where it is while the menu is open. */
const holdPage = (hold: boolean) =>
  document.documentElement.toggleAttribute("data-menu", hold);

export function MobileMenu() {
  const sheet = useRef<HTMLDialogElement>(null);
  const open = () => {
    sheet.current?.showModal();
    holdPage(true);
  };
  const close = () => sheet.current?.close();

  return (
    <div className="desk:hidden">
      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={open}
        className={ICON_BUTTON}
      >
        <Icon name="menu" size={20} />
      </button>
      <Sheet ref={sheet} label="Menu" onClose={() => holdPage(false)}>
        <div className="flex items-center justify-between py-[7px] pr-[7px] pl-3.5">
          <Logo className="h-6" />
          <button
            type="button"
            aria-label="Close menu"
            onClick={close}
            className={ICON_BUTTON}
          >
            <Icon name="close" size={20} />
          </button>
        </div>
        <nav aria-label="Mobile" className="flex flex-col px-3.5 pt-2 pb-4">
          {NAV.map(({ label, href }) => (
            <a
              key={href}
              href={`/${href}`}
              onClick={close}
              className="flex min-h-14 items-center border-line border-b font-display font-medium text-2xl tracking-[-0.02em]"
            >
              {label}
            </a>
          ))}
          <Button href="/#contact" onClick={close} className="mt-5 self-start">
            {PRIMARY_CTA}
          </Button>
        </nav>
      </Sheet>
    </div>
  );
}

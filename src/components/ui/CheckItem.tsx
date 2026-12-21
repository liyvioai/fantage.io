import { Icon } from "./Icon";

/** A list item with an emerald check. */
export function CheckItem({ children }: { children: string }) {
  return (
    <li className="flex items-center gap-2.5">
      <Icon name="check" size={18} strokeWidth={2.5} className="text-emerald" />
      {children}
    </li>
  );
}

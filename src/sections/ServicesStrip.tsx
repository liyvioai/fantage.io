import { Marquee } from "@/components/ui/Marquee";
import { BUILD } from "@/content/home";
import { MARQUEE } from "@/content/services";

export function ServicesStrip() {
  return (
    <section
      aria-label={BUILD.eyebrow}
      className="border-line-soft border-y py-[30px]"
    >
      <Marquee items={MARQUEE} />
    </section>
  );
}

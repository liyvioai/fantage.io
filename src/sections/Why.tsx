import { Heading } from "@/components/ui/Heading";
import { Icon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import { WHY } from "@/content/home";

export function Why() {
  const [them, us] = WHY.columns;
  return (
    <Section id="why" band className="gap-14">
      <Heading
        eyebrow={WHY.eyebrow}
        title={WHY.title}
        accent={WHY.accent}
        className="reveal max-w-[900px]"
      />
      <table className="w-full table-fixed text-left">
        <thead className="border-rule border-b font-mono text-eyebrow uppercase">
          <tr>
            <th scope="col" className="pr-3 pb-4 font-normal text-dim">
              {them}
            </th>
            <th scope="col" className="pb-4 pl-3 font-normal text-emerald-2">
              {us}
            </th>
          </tr>
        </thead>
        <tbody>
          {WHY.rows.map((row) => (
            <tr key={row.them} className="reveal border-rule-soft border-b">
              <td className="py-7 pr-3 text-[clamp(17px,1.8vw,22px)] text-dim line-through decoration-leak">
                {row.them}
              </td>
              <td className="py-7 pl-3 font-display font-medium text-[clamp(18px,2vw,26px)] tracking-[-0.01em]">
                <span className="flex items-center gap-3">
                  <Icon
                    name="check"
                    size={18}
                    strokeWidth={2.5}
                    className="text-emerald"
                  />
                  {row.us}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

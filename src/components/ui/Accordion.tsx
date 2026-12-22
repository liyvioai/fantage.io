import { Icon } from "./Icon";

type AccordionItemProps = { question: string; answer: string; open?: boolean };

export function AccordionItem({
  question,
  answer,
  open = false,
}: AccordionItemProps) {
  return (
    <details
      open={open}
      data-question={question}
      className="group border-line border-b py-6 short:py-[19px]"
    >
      <summary className="flex items-center justify-between gap-4 font-display font-medium text-[clamp(20px,1.7vw,25px)] tracking-[-0.015em]">
        {question}
        <span className="grid size-[34px] flex-none place-items-center rounded-full border border-line text-text transition-transform duration-300 group-open:rotate-45">
          <Icon name="plus" size={14} strokeWidth={2} />
        </span>
      </summary>
      <p className="mt-3.5 max-w-[720px] text-[17px] text-muted leading-[1.7]">
        {answer}
      </p>
    </details>
  );
}

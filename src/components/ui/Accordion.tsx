import { Icon } from "./Icon";

type AccordionItemProps = { question: string; answer: string };

export function AccordionItem({ question, answer }: AccordionItemProps) {
  return (
    <details
      data-question={question}
      className="group border-line border-b py-[26px]"
    >
      <summary className="flex items-center justify-between gap-4 font-display font-medium text-[22px]">
        {question}
        <span className="grid size-[34px] flex-none place-items-center rounded-full border border-frame text-emerald-2 transition-transform duration-300 group-open:rotate-45">
          <Icon name="plus" size={14} strokeWidth={2} />
        </span>
      </summary>
      <p className="mt-3.5 max-w-[720px] text-[17px] text-muted leading-[1.7]">
        {answer}
      </p>
    </details>
  );
}

import type { ComponentProps, FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { CONTACT_FORM, type ContactField } from "@/content/contact";
import { cn } from "@/lib/cn";

type Control = HTMLInputElement | HTMLTextAreaElement;

type FieldProps = {
  name: ContactField;
  invalid: boolean;
  onValidity: (name: ContactField, valid: boolean) => void;
  className?: string;
} & (
  | ({ multiline?: false } & Pick<
      ComponentProps<"input">,
      "type" | "pattern" | "maxLength" | "autoComplete" | "defaultValue"
    >)
  | ({ multiline: true } & Pick<
      ComponentProps<"textarea">,
      "rows" | "maxLength" | "defaultValue"
    >)
);

const CONTROL =
  "w-full rounded-inner border bg-bg px-4 py-3 text-base text-text transition-colors focus-visible:border-emerald focus-visible:outline-offset-0";

/** A label, its input, and the message for a wrong value. The browser checks. */
export function Field({
  name,
  invalid,
  onValidity,
  className,
  ...control
}: FieldProps) {
  const { label, error } = CONTACT_FORM.fields[name];
  const errorId = `${name}-error`;
  const check = ({ currentTarget }: FormEvent<Control>) =>
    onValidity(name, currentTarget.validity.valid);

  const shared = {
    id: name,
    name,
    required: true,
    "aria-invalid": invalid,
    "aria-describedby": invalid ? errorId : undefined,
    className: cn(CONTROL, invalid ? "border-amber" : "border-quiet"),
    // Our own message replaces the browser's bubble.
    onInvalid: (event: FormEvent<Control>) => {
      event.preventDefault();
      onValidity(name, false);
    },
    onBlur: (event: FormEvent<Control>) => {
      if (event.currentTarget.value) check(event);
    },
    onInput: (event: FormEvent<Control>) => {
      if (invalid) check(event);
    },
  };

  const { multiline, ...rest } = control;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={name} className="text-[15px] text-muted">
        {label}
      </label>
      {multiline ? (
        <textarea
          {...shared}
          {...(rest as ComponentProps<"textarea">)}
          className={cn(shared.className, "resize-y")}
        />
      ) : (
        <input {...shared} {...(rest as ComponentProps<"input">)} />
      )}
      {invalid && (
        <p
          id={errorId}
          className="flex items-center gap-2 text-amber-soft text-sm"
        >
          <Icon name="alert" size={14} strokeWidth={2.4} />
          {error}
        </p>
      )}
    </div>
  );
}

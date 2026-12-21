"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { CONTACT_FORM, type ContactField } from "@/content/contact";
import { SITE } from "@/content/site";
import { track } from "@/lib/analytics/events";
import { type ContactState, sendMessage } from "./actions";
import { Field } from "./Field";

const IDLE: ContactState = { status: "idle" };

/** BotID watches the request that sends the form. It only works on Vercel. */
const startBotProtection = async () => {
  const { initBotId } = await import("botid/client/core");
  initBotId({ protect: [{ path: "/", method: "POST" }] });
};

function Sent() {
  const panel = useRef<HTMLDivElement>(null);
  // The form is gone, so take the focus from where it was to the answer.
  useEffect(() => panel.current?.focus(), []);
  return (
    <div
      ref={panel}
      tabIndex={-1}
      className="grid min-h-[420px] animate-appear place-content-center justify-items-center gap-4 text-center outline-none"
    >
      <span className="grid size-14 place-items-center rounded-full bg-emerald text-ink">
        <Icon name="check" size={26} strokeWidth={2.4} />
      </span>
      <h3 className="font-display font-medium text-step text-text">
        {CONTACT_FORM.success.title}
      </h3>
      <p className="max-w-[420px] text-muted leading-[1.6]">
        {CONTACT_FORM.success.body}
      </p>
    </div>
  );
}

export function ContactForm({ botProtection }: { botProtection: boolean }) {
  const [state, submit, sending] = useActionState(sendMessage, IDLE);
  const [invalid, setInvalid] = useState<ContactField[]>([]);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state === IDLE) return;
    setInvalid(state.invalid ?? []);
    track("contact_submit", { status: state.status });
  }, [state]);

  // After a failed check, go to the first field that needs work.
  const shouldFocus = useRef(false);
  useEffect(() => {
    if (!shouldFocus.current || invalid.length === 0) return;
    shouldFocus.current = false;
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [invalid]);

  if (state.status === "sent") return <Sent />;

  const setValidity = (name: ContactField, valid: boolean) =>
    setInvalid((names) => [
      ...names.filter((other) => other !== name),
      ...(valid ? [] : [name]),
    ]);
  const field = (name: ContactField) => ({
    name,
    invalid: invalid.includes(name),
    onValidity: setValidity,
    defaultValue: state.values?.[name] ?? "",
  });

  return (
    <form
      ref={form}
      action={submit}
      className="grid gap-x-4 gap-y-5 text-left md:grid-cols-2"
      {...(botProtection && { onFocus: startBotProtection })}
    >
      <Field {...field("name")} autoComplete="name" maxLength={100} />
      <Field
        {...field("email")}
        type="email"
        pattern=".+@.+\..+"
        autoComplete="email"
        maxLength={254}
      />
      <Field
        {...field("business")}
        autoComplete="organization"
        maxLength={200}
        className="md:col-span-2"
      />
      <Field
        {...field("problem")}
        multiline
        rows={3}
        maxLength={2000}
        className="md:col-span-2"
      />
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px]"
      />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 md:col-span-2">
        <Button
          type="submit"
          loading={sending}
          onClick={() => {
            shouldFocus.current = true;
          }}
        >
          {CONTACT_FORM.submit}
        </Button>
        <p aria-live="polite" className="text-[15px] text-alert">
          {sending && <span className="sr-only">{CONTACT_FORM.sending}</span>}
          {!sending && state.status === "failed" && (
            <>
              {CONTACT_FORM.failure}{" "}
              <a href={`mailto:${SITE.email}`} className="underline">
                {SITE.email}
              </a>
              .
            </>
          )}
        </p>
      </div>
    </form>
  );
}

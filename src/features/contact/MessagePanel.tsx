import { CONTACT_FORM } from "@/content/contact";
import { ContactForm } from "./ContactForm";

export function MessagePanel({ botProtection }: { botProtection: boolean }) {
  return (
    <div className="p-6 md:p-10">
      <h3 className="mb-2 text-left font-display font-medium text-step text-text">
        {CONTACT_FORM.title}
      </h3>
      <p className="mb-7 text-left text-muted">{CONTACT_FORM.body}</p>
      <ContactForm botProtection={botProtection} />
    </div>
  );
}

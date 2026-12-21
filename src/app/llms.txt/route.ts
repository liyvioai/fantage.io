import { FAQ } from "@/content/faq";
import { FOUNDERS } from "@/content/founders";
import { SERVICES } from "@/content/services";
import { SITE } from "@/content/site";
import { env } from "@/lib/env";
import { isFinal } from "@/lib/placeholder";

/** A plain summary of the company for AI assistants: see llmstxt.org. */
export function GET() {
  const url = env.NEXT_PUBLIC_SITE_URL;
  const list = (lines: readonly string[]) =>
    lines.map((line) => `- ${line}`).join("\n");

  const text = `# ${SITE.name}

> ${SITE.tagline}. ${SITE.description}

## Services

${list(SERVICES.map(({ title, body }) => `${title}: ${body}`))}

## Questions

${FAQ.filter(({ answer }) => isFinal(answer))
  .map(({ question, answer }) => `### ${question}\n\n${answer}`)
  .join("\n\n")}

## People

${list(FOUNDERS.map(({ name, role, body }) => `${name}, ${role}. ${body}`))}

## Contact

${list([`Email: ${SITE.email}`, `Book a free 20-minute call: ${url}/#contact`, `Website: ${url}`])}
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

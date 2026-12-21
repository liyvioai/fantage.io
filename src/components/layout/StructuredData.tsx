import { FAQ } from "@/content/faq";
import { FOUNDERS } from "@/content/founders";
import { SERVICES } from "@/content/services";
import { SITE } from "@/content/site";
import { env } from "@/lib/env";
import { isFinal } from "@/lib/placeholder";

/** What search engines and AI assistants read about the company. */
export function StructuredData() {
  const url = env.NEXT_PUBLIC_SITE_URL;
  const company = `${url}/#company`;
  const graph = [
    {
      "@type": ["Organization", "ProfessionalService"],
      "@id": company,
      name: SITE.name,
      url,
      email: SITE.email,
      slogan: SITE.tagline,
      description: SITE.description,
      logo: `${url}/apple-icon.png`,
      image: `${url}/opengraph-image`,
      areaServed: "Worldwide",
      founder: FOUNDERS.map(({ name, role }) => ({
        "@type": "Person",
        name,
        jobTitle: role,
      })),
      makesOffer: SERVICES.map(({ title, body }) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: title, description: body },
      })),
    },
    {
      "@type": "WebSite",
      "@id": `${url}/#website`,
      name: SITE.name,
      url,
      publisher: { "@id": company },
      inLanguage: "en",
    },
    {
      "@type": "FAQPage",
      "@id": `${url}/#faq`,
      mainEntity: FAQ.filter(({ answer }) => isFinal(answer)).map(
        ({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        }),
      ),
    },
  ];
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  });

  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: our own content, with < escaped
      dangerouslySetInnerHTML={{ __html: json.replaceAll("<", "\\u003c") }}
    />
  );
}

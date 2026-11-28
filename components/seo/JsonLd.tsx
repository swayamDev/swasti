import { skills } from "@/data";
import {
  PERSONAL_INFO,
  SITE_CONFIG,
  SITE_URL,
  SOCIAL_LINKS,
} from "@/utils/constants";

export const buildJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_CONFIG.title,
      description: SITE_CONFIG.description,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: PERSONAL_INFO.name,
      jobTitle: PERSONAL_INFO.title,
      description: SITE_CONFIG.description,
      url: SITE_URL,
      image: `${SITE_URL}/hero.webp`,
      email: `mailto:${PERSONAL_INFO.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: PERSONAL_INFO.location,
      },
      knowsAbout: skills.map((skill) => skill.name),
      sameAs: Object.values(SOCIAL_LINKS),
    },
  ],
});

/** Serializes JSON-LD safely for inline <script> (escapes "<"). */
export const serializeJsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");

const JsonLd = () => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildJsonLd()) }}
  />
);

export default JsonLd;

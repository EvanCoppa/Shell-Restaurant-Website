import { SITE } from '../site.config';

/** A path on this site as a full address, for a canonical link or structured data. */
export function absoluteUrl(path: string): string {
	return new URL(path, SITE.url).href;
}

/** A page's `<title>`: its own, then the business's; the home page leads with the business. */
export function pageTitle(title: string | undefined): string {
	return title ? `${title} | ${SITE.name}` : `${SITE.name} | ${SITE.tagline}`;
}

/**
 * The business as schema.org describes one, for search engines' local
 * results. Everything comes from `site.config.ts`; what the business does not
 * have (a phone, an address) is left out rather than sent empty.
 */
export function businessSchema(): Record<string, unknown> {
	const { contact } = SITE;
	return {
		'@context': 'https://schema.org',
		'@type': SITE.schemaType,
		'@id': absoluteUrl('/#business'),
		name: SITE.name,
		description: SITE.description,
		url: SITE.url,
		image: absoluteUrl(SITE.socialImage),
		email: contact.email,
		...(contact.phone && { telephone: contact.phoneHref }),
		...(contact.address && {
			address: {
				'@type': 'PostalAddress',
				streetAddress: contact.address.street,
				addressLocality: contact.address.city,
				addressRegion: contact.address.region,
				postalCode: contact.address.postalCode,
				addressCountry: contact.address.country
			}
		}),
		...(contact.hours.length > 0 && { openingHours: contact.hours }),
		...(SITE.social.length > 0 && { sameAs: SITE.social.map((link) => link.href) })
	};
}

/** Structured data for a list of questions, for a page that shows them. */
export function faqSchema(items: { question: string; answer: string }[]): Record<string, unknown> {
	return {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: items.map((item) => ({
			'@type': 'Question',
			name: item.question,
			acceptedAnswer: { '@type': 'Answer', text: item.answer }
		}))
	};
}

/**
 * Everything the site says about the business, in one place. A new site
 * starts here: the header, the footer, the contact page, every page's
 * metadata, the structured data, the sitemap and the lead forms all read
 * this file. Colors and type are in `src/styles/global.css`.
 */
export const SITE = {
	/** The business's name, as it is written. */
	name: 'Acme Studio',
	/** A line under the name: what it is, in a breath. */
	tagline: 'Thoughtful work for growing businesses',
	/** Used when a page gives no description of its own. Keep it under 160 characters. */
	description:
		'Acme Studio helps growing businesses look sharp and work better. Tell us what you need and we will get back to you within one business day.',
	/** The site's live address, no trailing slash. Canonical URLs and the sitemap are built on it. */
	url: 'https://www.example.com',
	locale: 'en_US',
	/** An image under `public/`, 1200 × 630, for link previews. */
	socialImage: '/og.svg',
	/** The browser's toolbar color on a phone. */
	themeColor: '#0f172a',

	contact: {
		email: 'hello@example.com',
		/** As people read it. Null hides every phone link. */
		phone: '(555) 555-0100' as string | null,
		/** As a dialer takes it. */
		phoneHref: '+15555550100',
		address: {
			street: '100 Main Street',
			city: 'Rochester',
			region: 'NY',
			postalCode: '14604',
			country: 'US'
		} as Address | null,
		/** Opening hours, as schema.org says them: "Mo-Fr 09:00-17:00". */
		hours: ['Mo-Fr 09:00-17:00'] as string[]
	},

	/** schema.org's type for the business: LocalBusiness, Dentist, AutoDealer, RoofingContractor… */
	schemaType: 'LocalBusiness',

	nav: [
		{ href: '/about', label: 'About' },
		{ href: '/contact', label: 'Contact' }
	] as NavLink[],
	/** The button at the end of the header. */
	cta: { href: '/contact', label: 'Get in touch' } as NavLink,

	social: [] as { label: string; href: string }[],

	/**
	 * Altora's words for a lead from this site. `source` names one of the
	 * organization's own sources (Settings › Sources in Altora); leave it null
	 * and Altora files the lead under the source its channel counts as.
	 */
	leads: { source: null as string | null }
};

export type NavLink = { href: string; label: string };
export type Address = {
	street: string;
	city: string;
	region: string;
	postalCode: string;
	country: string;
};

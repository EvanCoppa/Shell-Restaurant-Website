/**
 * How a visitor arrived, worked out by the site — which has the click ids,
 * the campaign tags and the referrer — and sent with every lead, so Altora
 * can say where its leads come from.
 *
 * The first page of a visit is remembered for the tab's lifetime
 * (`rememberArrival()`, called on every page by BaseLayout), because the
 * form is rarely on the page somebody landed on. `channelOf()` is pure, and
 * answers in Altora's own `lead_channel` values.
 */

export type Arrival = {
	landingPage: string;
	landingPageTitle: string;
	referrer: string;
	/** The visit's `utm_*` tags, as they were on the landing page's address. */
	utm: Record<string, string>;
	/** Whose link the visitor followed, when it was made for someone: `?ref=<id>`. */
	referredBy: string | null;
	channel: Channel;
};

export type Channel =
	| 'direct'
	| 'organic_search'
	| 'paid_search'
	| 'organic_social'
	| 'paid_social'
	| 'display'
	| 'email'
	| 'ai_assistant'
	| 'referral';

const KEY = 'arrival';

const SEARCH = /(^|\.)(google|bing|duckduckgo|yahoo|ecosia|brave|yandex|baidu)\./;
const SOCIAL =
	/(^|\.)(facebook|instagram|linkedin|tiktok|pinterest|reddit|youtube|threads|x|twitter)\.|(^|\.)(t\.co|lnkd\.in|fb\.me)$/;
const SOCIAL_SOURCE =
	/^(facebook|fb|instagram|ig|meta|linkedin|tiktok|pinterest|reddit|youtube|threads|twitter|x)$/;
const AI = /(^|\.)(chatgpt|openai|perplexity|claude|gemini\.google|copilot\.microsoft)\./;

const PAID = /^(cpc|ppc|paid|paidsearch|paid_search|paidsocial|paid_social|paid-social|sem)$/;

function hostOf(url: string): string {
	try {
		return new URL(url).hostname.toLowerCase();
	} catch {
		return '';
	}
}

/**
 * The channel a visit counts as. Click ids and campaign tags are what the
 * advertiser said, so they win over the referrer; a visit from this site's own
 * pages, or with no referrer at all, is direct.
 */
export function channelOf(landingPage: string, referrer: string): Channel {
	let params = new URLSearchParams();
	let ownHost = '';
	try {
		const url = new URL(landingPage);
		params = url.searchParams;
		ownHost = url.hostname.toLowerCase();
	} catch {
		// Not an address: read as a visit with no tags.
	}
	const medium = (params.get('utm_medium') ?? '').toLowerCase();
	const source = (params.get('utm_source') ?? '').toLowerCase();
	const from = hostOf(referrer);
	/** A network named by a campaign tag (`facebook`, `meta`) rather than by a host. */
	const socialSource = SOCIAL_SOURCE.test(source);

	if (params.has('gclid') || params.has('gbraid') || params.has('wbraid') || params.has('msclkid'))
		return 'paid_search';
	if (params.has('fbclid') && PAID.test(medium)) return 'paid_social';
	if (params.has('ttclid') || params.has('li_fat_id')) return 'paid_social';
	if (PAID.test(medium))
		return medium.includes('social') || socialSource || SOCIAL.test(from)
			? 'paid_social'
			: 'paid_search';
	if (medium === 'display' || medium === 'banner' || medium === 'cpm') return 'display';
	if (medium === 'email' || medium === 'newsletter') return 'email';
	if (medium === 'social' || medium === 'organic_social') return 'organic_social';
	if (medium === 'referral' || medium === 'affiliate') return 'referral';

	if (!from || from === ownHost) return 'direct';
	if (AI.test(from)) return 'ai_assistant';
	if (SEARCH.test(from)) return 'organic_search';
	if (SOCIAL.test(from)) return 'organic_social';
	return 'referral';
}

/** What a page load says about how its visitor arrived. Pure, so it is tested as it is. */
export function describeArrival(landingPage: string, title: string, referrer: string): Arrival {
	const utm: Record<string, string> = {};
	let referredBy: string | null = null;
	try {
		const params = new URL(landingPage).searchParams;
		for (const [key, value] of params) {
			if (key.startsWith('utm_') && value) utm[key] = value.slice(0, 500);
		}
		referredBy = params.get('ref')?.slice(0, 100) || null;
	} catch {
		// Not an address: nothing to read.
	}
	return {
		landingPage,
		landingPageTitle: title.slice(0, 200),
		referrer,
		utm,
		referredBy,
		channel: channelOf(landingPage, referrer)
	};
}

/** Remember the visit's first page, once per tab. Storage can refuse; the lead is sent regardless. */
export function rememberArrival(): void {
	try {
		if (sessionStorage.getItem(KEY)) return;
		const arrival = describeArrival(location.href, document.title, document.referrer);
		sessionStorage.setItem(KEY, JSON.stringify(arrival));
	} catch {
		// Private mode, or storage switched off.
	}
}

/** The remembered arrival, or this page read as one when nothing was remembered. */
export function readArrival(): Arrival {
	try {
		const stored = sessionStorage.getItem(KEY);
		if (stored) return JSON.parse(stored) as Arrival;
	} catch {
		// Fall through to the page in front of us.
	}
	return describeArrival(location.href, document.title, document.referrer);
}

import { LEAD_FORMS, type Lead } from './leads';

/**
 * This site's lead, as Altora's website intake takes it:
 * `POST <ALTORA_URL>/api/intake/leads`, `Authorization: Bearer <key>`,
 * `{ orgId, lead }` (Altora's docs/inquiries.md, "From a website").
 *
 * Altora files it as a lead in the organization's inbox (or a deal, where it
 * keeps none), finds or makes the person and their company, and puts what
 * the visitor wrote on the record's timeline. Nothing optional here can
 * refuse a lead: a word Altora does not know is left out and named in the
 * answer's `unsavedFields`.
 */

export type AltoraConfig = { url: string; orgId: string; key: string; source: string | null };

export type AltoraLead = {
	name: string;
	email: string;
	phone?: string;
	company?: string;
	title: string;
	landingPage?: string;
	landingPageTitle?: string;
	utm?: Record<string, string>;
	channel?: string;
	source?: string;
	referredBy?: string;
	customFields?: Record<string, string>;
	note: { subject: string; body?: string; metadata: Record<string, unknown> };
};

const isWebAddress = (value: string) => /^https?:\/\//i.test(value);

/** The lead in Altora's shape. Pure. */
export function toAltoraLead(lead: Lead, source: string | null): AltoraLead {
	const form = LEAD_FORMS[lead.form];
	const arrival = lead.arrival;
	const customFields: Record<string, string> = {};
	for (const [answer, field] of Object.entries(form.customFields)) {
		const value = lead.answers[answer];
		if (value) customFields[field] = value;
	}
	const landingPage = arrival && isWebAddress(arrival.landingPage) ? arrival.landingPage : '';
	return {
		name: lead.name,
		email: lead.email,
		...(lead.phone && { phone: lead.phone }),
		...(lead.company && { company: lead.company }),
		title: `${lead.name} - ${form.title}`.slice(0, 200),
		...(landingPage && { landingPage }),
		...(landingPage && arrival?.landingPageTitle && { landingPageTitle: arrival.landingPageTitle }),
		...(arrival && Object.keys(arrival.utm).length > 0 && { utm: arrival.utm }),
		...(arrival?.channel && { channel: arrival.channel }),
		...(source && { source }),
		...(arrival?.referredBy && { referredBy: arrival.referredBy }),
		...(Object.keys(customFields).length > 0 && { customFields }),
		note: {
			subject: form.subject,
			...(lead.message && { body: lead.message }),
			// Every answer as it was given, whether or not a field kept it.
			metadata: {
				form: lead.form,
				...lead.answers,
				...(arrival?.referrer && { referrer: arrival.referrer })
			}
		}
	};
}

export type Delivery = { ok: true; unsavedFields: string[] } | { ok: false; status: number };

/** Send one lead to Altora. Never throws: a failure is an answer the endpoint turns into words. */
export async function deliverLead(
	config: AltoraConfig,
	lead: Lead,
	send: typeof fetch = fetch
): Promise<Delivery> {
	try {
		const response = await send(`${config.url.replace(/\/+$/, '')}/api/intake/leads`, {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				authorization: `Bearer ${config.key}`
			},
			body: JSON.stringify({ orgId: config.orgId, lead: toAltoraLead(lead, config.source) }),
			signal: AbortSignal.timeout(10_000)
		});
		if (!response.ok) return { ok: false, status: response.status };
		const answer = (await response.json().catch(() => ({}))) as { unsavedFields?: string[] };
		return { ok: true, unsavedFields: answer.unsavedFields ?? [] };
	} catch {
		return { ok: false, status: 0 };
	}
}

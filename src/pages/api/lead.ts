import type { APIRoute } from 'astro';
import { ALTORA_LEAD_INTAKE_KEY, ALTORA_ORG_ID, ALTORA_URL } from 'astro:env/server';
import { deliverLead } from '@/lib/altora';
import { fieldErrors, leadSchema } from '@/lib/leads';
import { isLimited } from '@/lib/rate-limit';
import { SITE } from '@/site.config';

/**
 * Every form on the site posts here, and the lead is forwarded to Altora's
 * intake (src/lib/altora.ts). The key never reaches the browser: that is why
 * the form does not post to Altora itself.
 *
 * Without the three ALTORA_* variables, development logs the lead and says it
 * was sent; production refuses, so a misconfigured deploy cannot silently
 * drop customers.
 */
export const prerender = false;

const json = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
	});

const fallback = SITE.contact.phone
	? `Please call us at ${SITE.contact.phone}.`
	: `Please email us at ${SITE.contact.email}.`;

export const POST: APIRoute = async ({ request, clientAddress }) => {
	if (isLimited(clientAddress)) return json({ error: `Too many submissions. ${fallback}` }, 429);

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Something went wrong. Please try again.' }, 400);
	}

	const parsed = leadSchema.safeParse(body);
	if (!parsed.success)
		return json({ error: 'Check the form and try again.', fields: fieldErrors(parsed.error) }, 422);
	const lead = parsed.data;

	// A bot that filled the field people cannot see gets a quiet success.
	if (lead.website) return json({ ok: true });

	if (!ALTORA_URL || !ALTORA_ORG_ID || !ALTORA_LEAD_INTAKE_KEY) {
		if (import.meta.env.DEV) {
			console.info('[lead] Altora is not configured; this lead was not sent anywhere:\n', lead);
			return json({ ok: true });
		}
		console.error('[lead] Altora is not configured; a submission was refused.');
		return json({ error: `Our form is offline right now. ${fallback}` }, 503);
	}

	const delivery = await deliverLead(
		{
			url: ALTORA_URL,
			orgId: ALTORA_ORG_ID,
			key: ALTORA_LEAD_INTAKE_KEY,
			source: SITE.leads.source
		},
		lead
	);
	if (!delivery.ok) {
		// Never the lead itself: a log line names the form and the status only.
		console.error(`[lead] delivery failed: form=${lead.form} status=${delivery.status}`);
		return json({ error: `We couldn't send that just now. Try again, or: ${fallback}` }, 502);
	}
	if (delivery.unsavedFields.length > 0)
		console.warn(`[lead] sent, but Altora did not keep: ${delivery.unsavedFields.join(', ')}`);
	return json({ ok: true });
};

import { describe, expect, it } from 'vitest';
import { deliverLead, toAltoraLead } from './altora';
import { LEAD_FORMS, leadSchema, type LeadInput } from './leads';

const lead = (overrides: Partial<LeadInput> = {}) =>
	leadSchema.parse({
		form: 'contact',
		name: ' Iris Calloway ',
		email: 'iris@example.com',
		...overrides
	});

const config = { url: 'https://altora.test/', orgId: 'org-1', key: 'secret', source: null };

describe('toAltoraLead', () => {
	it('sends what Altora requires and leaves out what was not given', () => {
		expect(toAltoraLead(lead(), null)).toEqual({
			name: 'Iris Calloway',
			email: 'iris@example.com',
			title: 'Iris Calloway - Website enquiry',
			note: { subject: 'Contact form', metadata: { form: 'contact' } }
		});
	});

	it('carries how the visitor arrived', () => {
		const sent = toAltoraLead(
			lead({
				message: 'Hello',
				arrival: {
					landingPage: 'https://www.example.com/?utm_source=google',
					landingPageTitle: 'Home',
					referrer: 'https://www.google.com/',
					utm: { utm_source: 'google' },
					referredBy: 'member-1',
					channel: 'paid_search'
				}
			}),
			'Website'
		);
		expect(sent).toMatchObject({
			landingPage: 'https://www.example.com/?utm_source=google',
			landingPageTitle: 'Home',
			utm: { utm_source: 'google' },
			channel: 'paid_search',
			source: 'Website',
			referredBy: 'member-1',
			note: { body: 'Hello', metadata: { referrer: 'https://www.google.com/' } }
		});
	});

	it('leaves out a landing page that is not a web address, and its title with it', () => {
		const sent = toAltoraLead(
			lead({
				arrival: {
					landingPage: 'javascript:alert(1)',
					landingPageTitle: 'Home',
					referrer: '',
					utm: {},
					referredBy: null,
					channel: 'direct'
				}
			}),
			null
		);
		expect(sent.landingPage).toBeUndefined();
		expect(sent.landingPageTitle).toBeUndefined();
	});

	it('fills a custom field from an answer the form maps, and keeps every answer in the note', () => {
		const form = LEAD_FORMS.contact;
		const before = form.customFields;
		form.customFields = { service: 'service_interest' };
		try {
			const sent = toAltoraLead(lead({ answers: { service: 'Design', budget: '10k' } }), null);
			expect(sent.customFields).toEqual({ service_interest: 'Design' });
			expect(sent.note.metadata).toMatchObject({ service: 'Design', budget: '10k' });
		} finally {
			form.customFields = before;
		}
	});
});

describe('deliverLead', () => {
	it('posts to the intake with the key and the organization', async () => {
		let asked: { url: string; init: RequestInit } | undefined;
		const send = (async (url: RequestInfo | URL, init: RequestInit = {}) => {
			asked = { url: String(url), init };
			return new Response(JSON.stringify({ inquiryId: 'i1', unsavedFields: ['channel'] }), {
				status: 201
			});
		}) as typeof fetch;

		expect(await deliverLead(config, lead(), send)).toEqual({
			ok: true,
			unsavedFields: ['channel']
		});
		expect(asked?.url).toBe('https://altora.test/api/intake/leads');
		expect(new Headers(asked?.init.headers).get('authorization')).toBe('Bearer secret');
		expect(JSON.parse(String(asked?.init.body))).toMatchObject({
			orgId: 'org-1',
			lead: { email: 'iris@example.com' }
		});
	});

	it('answers a refusal and an outage as a failure, never a throw', async () => {
		const refused = (async () => new Response('', { status: 401 })) as typeof fetch;
		const down = (async () => {
			throw new Error('network');
		}) as typeof fetch;
		expect(await deliverLead(config, lead(), refused)).toEqual({ ok: false, status: 401 });
		expect(await deliverLead(config, lead(), down)).toEqual({ ok: false, status: 0 });
	});
});

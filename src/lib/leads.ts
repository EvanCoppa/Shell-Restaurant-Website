import { z } from 'zod';

/**
 * A lead, as a form on this site posts it to `/api/lead` and as the endpoint
 * checks it — one schema for the browser and the server.
 *
 * A new form is an entry in `LEAD_FORMS` and a `<LeadForm form="…">` on a
 * page. Questions beyond the standard ones (name, email, phone, company,
 * message) ride in `answers`; to land one in a custom field in Altora, name
 * the field's key in the form's `customFields`.
 */

export const LEAD_FORMS = {
	contact: {
		/** The record's title in Altora, after the person's name. */
		title: 'Website enquiry',
		/** The subject of the note on its timeline. */
		subject: 'Contact form',
		/** `answers` keys that fill one of the organization's custom fields: answer key → field key. */
		customFields: {} as Record<string, string>
	}
} satisfies Record<string, LeadFormConfig>;

export type LeadFormConfig = {
	title: string;
	subject: string;
	customFields: Record<string, string>;
};
export type LeadFormId = keyof typeof LEAD_FORMS;

const text = (max: number) => z.string().trim().max(max);

const arrivalSchema = z.object({
	landingPage: text(2000).default(''),
	landingPageTitle: text(200).default(''),
	referrer: text(2000).default(''),
	utm: z.record(text(100), text(500)).default({}),
	referredBy: text(100).nullable().default(null),
	channel: text(80).default('')
});

export const leadSchema = z.object({
	form: z.enum(Object.keys(LEAD_FORMS) as [LeadFormId, ...LeadFormId[]]),
	name: text(200).min(1, 'Enter your name.'),
	email: z.email('Enter a valid email address.').max(320),
	phone: text(50).default(''),
	company: text(200).default(''),
	message: text(5000).default(''),
	answers: z.record(text(100), text(2000)).default({}),
	arrival: arrivalSchema.optional(),
	/** The honeypot: a field people cannot see. Anything in it is a bot. */
	website: z.string().default('')
});

export type Lead = z.infer<typeof leadSchema>;
export type LeadInput = z.input<typeof leadSchema>;

/** The first problem with each field, for a form to say beside it. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
	const errors: Record<string, string> = {};
	for (const issue of error.issues) {
		const field = String(issue.path[0] ?? 'form');
		errors[field] ??= issue.message;
	}
	return errors;
}

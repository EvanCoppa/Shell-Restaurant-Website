import { describe, expect, it } from 'vitest';
import { fieldErrors, leadSchema } from './leads';
import { isLimited } from './rate-limit';

describe('leadSchema', () => {
	it('asks for a name and a real email address', () => {
		const result = leadSchema.safeParse({ form: 'contact', name: ' ', email: 'nope' });
		expect(result.success).toBe(false);
		if (!result.success)
			expect(fieldErrors(result.error)).toEqual({
				name: 'Enter your name.',
				email: 'Enter a valid email address.'
			});
	});

	it('refuses a form this site does not have', () => {
		expect(
			leadSchema.safeParse({ form: 'nope', name: 'Iris', email: 'iris@example.com' }).success
		).toBe(false);
	});

	it('fills in what an optional field left blank', () => {
		const lead = leadSchema.parse({ form: 'contact', name: 'Iris', email: 'iris@example.com' });
		expect(lead).toMatchObject({ phone: '', company: '', message: '', answers: {}, website: '' });
	});
});

describe('isLimited', () => {
	it('lets five posts through in ten minutes, then refuses until the window passes', () => {
		const start = 1_000_000;
		for (let i = 0; i < 5; i++) expect(isLimited('203.0.113.9', start + i)).toBe(false);
		expect(isLimited('203.0.113.9', start + 10)).toBe(true);
		expect(isLimited('203.0.113.10', start + 10)).toBe(false);
		expect(isLimited('203.0.113.9', start + 11 * 60 * 1000)).toBe(false);
	});
});

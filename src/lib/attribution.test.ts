import { describe, expect, it } from 'vitest';
import { channelOf, describeArrival } from './attribution';

const page = (query = '') => `https://www.example.com/services${query}`;

describe('channelOf', () => {
	it('reads an ad click id as paid, whatever the referrer says', () => {
		expect(channelOf(page('?gclid=abc'), 'https://www.google.com/')).toBe('paid_search');
		expect(channelOf(page('?msclkid=abc'), '')).toBe('paid_search');
		expect(channelOf(page('?ttclid=abc'), '')).toBe('paid_social');
	});

	it('reads a paid medium by where it ran', () => {
		expect(channelOf(page('?utm_medium=cpc&utm_source=google'), '')).toBe('paid_search');
		expect(channelOf(page('?utm_medium=cpc&utm_source=facebook'), '')).toBe('paid_social');
		expect(channelOf(page('?utm_medium=paid_social&utm_source=meta'), '')).toBe('paid_social');
	});

	it('does not call an organic Facebook visit paid for its click id alone', () => {
		expect(channelOf(page('?fbclid=abc'), 'https://l.facebook.com/')).toBe('organic_social');
		expect(channelOf(page('?fbclid=abc&utm_medium=paid'), 'https://l.facebook.com/')).toBe(
			'paid_social'
		);
	});

	it('reads the other campaign mediums', () => {
		expect(channelOf(page('?utm_medium=email'), '')).toBe('email');
		expect(channelOf(page('?utm_medium=display'), '')).toBe('display');
		expect(channelOf(page('?utm_medium=referral'), '')).toBe('referral');
	});

	it('falls back to the referrer', () => {
		expect(channelOf(page(), 'https://www.google.com/search?q=acme')).toBe('organic_search');
		expect(channelOf(page(), 'https://www.linkedin.com/feed/')).toBe('organic_social');
		expect(channelOf(page(), 'https://t.co/abc')).toBe('organic_social');
		expect(channelOf(page(), 'https://chatgpt.com/')).toBe('ai_assistant');
		expect(channelOf(page(), 'https://www.perplexity.ai/search')).toBe('ai_assistant');
		expect(channelOf(page(), 'https://partner.example.org/links')).toBe('referral');
	});

	it('calls a visit with no referrer, or from this site, direct', () => {
		expect(channelOf(page(), '')).toBe('direct');
		expect(channelOf(page(), 'https://www.example.com/')).toBe('direct');
	});

	it('does not mistake a host that merely contains a network’s name', () => {
		expect(channelOf(page(), 'https://notgoogle.example.org/')).toBe('referral');
		expect(channelOf(page(), 'https://maxtwitter.example.org/')).toBe('referral');
	});
});

describe('describeArrival', () => {
	it('keeps the campaign tags and whose link it was', () => {
		const arrival = describeArrival(
			page('?utm_source=newsletter&utm_medium=email&ref=abc-123&other=1'),
			'Services',
			''
		);
		expect(arrival.utm).toEqual({ utm_source: 'newsletter', utm_medium: 'email' });
		expect(arrival.referredBy).toBe('abc-123');
		expect(arrival.channel).toBe('email');
		expect(arrival.landingPageTitle).toBe('Services');
	});

	it('answers a plain visit with nothing to pass on', () => {
		const arrival = describeArrival(page(), 'Services', '');
		expect(arrival.utm).toEqual({});
		expect(arrival.referredBy).toBeNull();
	});
});

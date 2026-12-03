/**
 * Conversion and engagement events, pushed to the dataLayer for Google Tag
 * Manager (GA4's recommended names where one exists). With no PUBLIC_GTM_ID
 * nothing reads them, so they cost nothing until GTM is set up.
 *
 *   generate_lead   a form was sent             { form }
 *   phone_call      a phone number was tapped   { location }
 *   email_click     an email address was tapped { location }
 *
 * A link reports itself with no script of its own: give it
 * `data-track="phone_call"` and `data-track-location="footer"`
 * (BaseLayout wires the listener).
 */
type Params = Record<string, unknown>;

declare global {
	interface Window {
		dataLayer?: Params[];
	}
}

export function track(event: string, params: Params = {}): void {
	if (typeof window === 'undefined') return;
	(window.dataLayer ??= []).push({ event, ...params });
}

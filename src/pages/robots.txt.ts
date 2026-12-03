import type { APIRoute } from 'astro';
import { absoluteUrl } from '@/lib/seo';

/** Everything may be crawled except the form endpoint, and the sitemap is named. */
export const GET: APIRoute = () =>
	new Response(
		[
			'User-agent: *',
			'Allow: /',
			'Disallow: /api/',
			'',
			`Sitemap: ${absoluteUrl('/sitemap-index.xml')}`,
			''
		].join('\n'),
		{ headers: { 'content-type': 'text/plain; charset=utf-8' } }
	);

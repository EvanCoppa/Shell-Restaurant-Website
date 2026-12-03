// @ts-check
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, envField } from 'astro/config';
import { SITE } from './src/site.config.ts';

// Pages are static HTML. The one thing that runs on a server is the lead
// endpoint (src/pages/api/lead.ts, `prerender = false`), which is what the
// adapter is for. To deploy on Netlify instead, swap @astrojs/vercel for
// @astrojs/netlify here; nothing else changes.
export default defineConfig({
	site: SITE.url,
	trailingSlash: 'never',
	adapter: vercel(),
	integrations: [react(), sitemap()],
	vite: { plugins: [tailwindcss()] },
	// Typed, validated environment variables (see .env.example). A secret is
	// only ever readable on the server.
	env: {
		schema: {
			ALTORA_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
			ALTORA_ORG_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
			ALTORA_LEAD_INTAKE_KEY: envField.string({
				context: 'server',
				access: 'secret',
				optional: true
			}),
			PUBLIC_GTM_ID: envField.string({ context: 'client', access: 'public', optional: true })
		}
	}
});

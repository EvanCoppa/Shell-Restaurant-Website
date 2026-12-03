/**
 * A small per-address limit on form posts, kept in this server instance's
 * memory. It stops a script hammering the form from one address; it is not a
 * defence against a distributed one — Altora's intake has its own limit
 * behind it.
 */
const LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;

const recent = new Map<string, number[]>();

/** Count this post; true when the address has made too many in the window. */
export function isLimited(address: string, now = Date.now()): boolean {
	const hits = (recent.get(address) ?? []).filter((at) => now - at < WINDOW_MS);
	hits.push(now);
	recent.set(address, hits);
	if (recent.size > 5000) {
		for (const [key, times] of recent) {
			if (times.every((at) => now - at >= WINDOW_MS)) recent.delete(key);
		}
	}
	return hits.length > LIMIT;
}

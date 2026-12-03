import Lenis from 'lenis';
import { useEffect } from 'react';

/**
 * Lenis smooth scrolling for the whole page — for a site whose design leans
 * on scroll-driven motion. Off by default: add
 * `<SmoothScroll client:idle />` to BaseLayout to turn it on. It stays off
 * for a visitor who asked for reduced motion.
 */
export default function SmoothScroll() {
	useEffect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const lenis = new Lenis({ autoRaf: true, anchors: true });
		return () => lenis.destroy();
	}, []);
	return null;
}

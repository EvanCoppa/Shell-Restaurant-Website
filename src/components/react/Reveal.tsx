import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

/**
 * Fades its children up as they scroll into view, once. Use it sparingly
 * (`<Reveal client:visible>`): a section heading, a row of cards. A visitor
 * who asked for reduced motion gets the content with no movement, and one
 * with scripts off sees it as it is (BaseLayout's `<noscript>` style).
 */
export default function Reveal({
	children,
	delay = 0,
	className
}: {
	children: ReactNode;
	/** Seconds to wait, to stagger siblings. */
	delay?: number;
	className?: string;
}) {
	const reduced = useReducedMotion();
	if (reduced) return <div className={className}>{children}</div>;
	return (
		<motion.div
			className={className}
			data-reveal
			initial={{ opacity: 0, y: 16 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: '-10% 0px' }}
			transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
		>
			{children}
		</motion.div>
	);
}

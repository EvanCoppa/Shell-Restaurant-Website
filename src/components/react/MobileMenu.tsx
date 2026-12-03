import { Menu, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import type { NavLink } from '@/site.config';

/**
 * The phone's menu: a button in the header that opens the links as a panel
 * filling the screen below it. The panel hangs off the header (`absolute`,
 * not `fixed`): the header's backdrop blur would trap a fixed child inside it.
 */
export default function MobileMenu({ links, cta }: { links: NavLink[]; cta: NavLink }) {
	const [open, setOpen] = useState(false);
	const panelId = useId();

	// Escape closes it, and the page behind does not scroll while it is open.
	useEffect(() => {
		if (!open) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setOpen(false);
		};
		document.addEventListener('keydown', onKey);
		document.body.style.overflow = 'hidden';
		return () => {
			document.removeEventListener('keydown', onKey);
			document.body.style.overflow = '';
		};
	}, [open]);

	return (
		<div className="md:hidden">
			<button
				type="button"
				aria-expanded={open}
				aria-controls={panelId}
				aria-label={open ? 'Close menu' : 'Open menu'}
				onClick={() => setOpen((was) => !was)}
				className="-mr-2 grid size-10 place-items-center rounded-full hover:bg-surface"
			>
				{open ? <X className="size-5" /> : <Menu className="size-5" />}
			</button>
			{open && (
				<nav
					id={panelId}
					aria-label="Main"
					className="absolute inset-x-0 top-full h-[calc(100svh-4rem)] overflow-y-auto border-t border-line bg-ground px-5 py-6"
				>
					<ul className="space-y-1">
						{links.map((link) => (
							<li key={link.href}>
								<a href={link.href} className="block rounded-lg px-3 py-3 text-lg font-medium">
									{link.label}
								</a>
							</li>
						))}
					</ul>
					<a
						href={cta.href}
						className="mt-6 flex h-12 items-center justify-center rounded-full bg-brand font-medium text-brand-ink"
					>
						{cta.label}
					</a>
				</nav>
			)}
		</div>
	);
}

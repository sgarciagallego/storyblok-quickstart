'use client';

import { usePathname } from 'next/navigation';

/**
 * A main navigation link that marks itself as the current page, for screen
 * readers through `aria-current` and visually through the underline. It's a
 * Client Component only because it reads the URL.
 *
 * A plain <a>, not next/link: client-side navigation drops the Visual
 * Editor's URL parameters and stops live editing.
 */
export default function NavLink({
	href,
	children,
}: {
	href: string;
	children: React.ReactNode;
}) {
	const pathname = usePathname();
	// A post at /blog/my-post still counts as being in the blog.
	const isCurrent = pathname === href || pathname.startsWith(`${href}/`);

	return (
		<a
			href={href}
			aria-current={isCurrent ? 'page' : undefined}
			className="text-ink-muted hover:text-ink aria-[current=page]:text-ink underline-offset-4 hover:underline aria-[current=page]:underline"
		>
			{children}
		</a>
	);
}

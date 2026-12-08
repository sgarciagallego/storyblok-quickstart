/*
 * The site header lives in code, not in Storyblok: navigation belongs to the
 * site, not to any one page. Move it into a Storyblok story of its own when
 * editors need to change it.
 */

import NavLink from '@/components/atoms/nav-link';

const links = [
	{ href: '/about', label: 'About' },
	{ href: '/blog', label: 'Blog' },
	{ href: '/contact', label: 'Contact' },
];

/**
 * The site name and main navigation.
 */
export default function SiteHeader() {
	return (
		<header className="border-line border-b">
			<div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
				<a href="/" className="font-semibold tracking-tight">
					Storyblok Quickstart
				</a>
				<nav aria-label="Main">
					<ul className="flex flex-wrap gap-x-6 gap-y-2">
						{links.map(link => (
							<li key={link.href}>
								<NavLink href={link.href}>{link.label}</NavLink>
							</li>
						))}
					</ul>
				</nav>
			</div>
		</header>
	);
}

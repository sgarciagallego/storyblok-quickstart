/*
 * The site header lives in code, not in Storyblok: navigation belongs to the
 * site, not to any one page. Move it into a Storyblok story of its own when
 * editors need to change it.
 */

const links = [
	{ href: '/rides', label: 'Rides' },
	{ href: '/hikes', label: 'Hikes' },
	{ href: '/retro-mods', label: 'Retro mods' },
];

/**
 * The site name and main navigation. Plain <a> links, like the cards, so
 * moving between pages keeps the Visual Editor's live editing working.
 */
export default function SiteHeader() {
	return (
		<header className="border-ink bg-paper-raised border-b-2">
			<div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
				<a href="/" className="text-lg font-bold tracking-tight">
					Trail &amp; Solder
				</a>
				<nav aria-label="Main">
					<ul className="flex flex-wrap gap-x-6 gap-y-2">
						{links.map(link => (
							<li key={link.href}>
								<a
									href={link.href}
									className="underline-offset-4 hover:underline"
								>
									{link.label}
								</a>
							</li>
						))}
					</ul>
				</nav>
			</div>
		</header>
	);
}

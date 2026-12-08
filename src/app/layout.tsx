import '@/styles/globals.css';

import type { Metadata } from 'next';

import SiteHeader from '@/components/organisms/site-header';

export const metadata: Metadata = {
	// Turns relative URLs in metadata, like the canonical link, into full ones.
	metadataBase: new URL(process.env.SITE_URL || 'https://localhost:3000'),
	title: {
		template: '%s | Trail & Solder',
		default: 'Trail & Solder',
	},
	description:
		'A Storyblok and Next.js demo: a weekend log of rides, hikes and retro console mods.',
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en-GB">
			<body className="flex min-h-dvh flex-col">
				{/* The first thing a keyboard user tabs to: it skips the navigation. */}
				<a
					href="#main"
					className="focus:bg-paper-raised sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-10 focus:px-4 focus:py-2"
				>
					Skip to content
				</a>
				<SiteHeader />
				{/* biome-ignore lint/correctness/useUniqueElementIds: the layout renders once, and the skip link needs a fixed target. */}
				<main id="main" className="flex-1">
					{children}
				</main>
				<footer className="border-ink border-t-2 py-8">
					<p className="text-ink-muted mx-auto max-w-5xl px-6 text-sm">
						Content managed in Storyblok. Built with Next.js.
					</p>
				</footer>
			</body>
		</html>
	);
}

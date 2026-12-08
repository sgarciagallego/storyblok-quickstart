import '@/styles/globals.css';

import type { Metadata } from 'next';

import SiteHeader from '@/components/organisms/site-header';

/*
 * The site's public address, for canonical links. `SITE_URL` wins when it's
 * set. On Vercel, every deployment knows the production domain through
 * `VERCEL_PROJECT_PRODUCTION_URL`, so a preview deployment still points search
 * engines at the live site.
 */
const siteUrl =
	process.env.SITE_URL ||
	(process.env.VERCEL_PROJECT_PRODUCTION_URL &&
		`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
	'https://localhost:3000';

export const metadata: Metadata = {
	// Turns relative URLs in metadata, like the canonical link, into full ones.
	metadataBase: new URL(siteUrl),
	/*
	 * Vercel preview deployments are for editors working in the Visual Editor,
	 * so keep them out of search results. Production is indexed as normal.
	 */
	...(process.env.VERCEL_ENV === 'preview' && {
		robots: { index: false, follow: false },
	}),
	title: {
		template: '%s | Storyblok Quickstart',
		default: 'Storyblok Quickstart',
	},
	description:
		'A Next.js site whose pages and blog posts come from Storyblok, with live Visual Editor preview.',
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
					className="focus:bg-page sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-10 focus:px-4 focus:py-2"
				>
					Skip to content
				</a>
				<SiteHeader />
				{/* biome-ignore lint/correctness/useUniqueElementIds: the layout renders once, and the skip link needs a fixed target. */}
				<main id="main" className="flex-1">
					{children}
				</main>
				<footer className="border-line border-t py-8">
					<p className="text-ink-muted mx-auto max-w-5xl px-6 text-sm">
						Content managed in Storyblok. Built with Next.js.
					</p>
				</footer>
			</body>
		</html>
	);
}

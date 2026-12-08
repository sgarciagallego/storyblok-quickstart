/*
 * One route for every story in the space. `[[...slug]]` matches `/`, `/about`
 * and `/any/nested/path`, and the path is the story's slug in Storyblok.
 */

import { StoryblokPreview } from '@storyblok/react/rsc';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getStory } from '@/app/db/storyblok';
import { renderContent } from '@/lib/actions';
import { isPreviewRequest, previewParams } from '@/lib/preview';
import { StoryblokBlock } from '@/lib/storyblok';

type Props = {
	params: Promise<{ slug?: string[] }>;
	searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/*
 * `/` has no slug, so it shows the `home` story. The Visual Editor opens the
 * home story at `/home`, which renders here too.
 */
const toSlug = (slug?: string[]) => slug?.join('/') || 'home';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const slug = toSlug((await params).slug);
	const story = await getStory(slug, 'published');

	// Posts have an excerpt written for listings, which suits search results too.
	const excerpt = (story?.content as { excerpt?: string } | undefined)
		?.excerpt;

	return {
		// The home page uses the site name from the layout on its own.
		...(story && slug !== 'home' && { title: story.name }),
		...(excerpt && { description: excerpt }),
		// `/home` and `/` are the same page, so search engines get one URL.
		alternates: { canonical: slug === 'home' ? '/' : `/${slug}` },
	};
}

export default async function StoryPage({ params, searchParams }: Props) {
	const slug = toSlug((await params).slug);
	const query = await searchParams;
	const inEditor = isPreviewRequest(query);

	/*
	 * Inside the Visual Editor, fetch the latest draft so editors see their
	 * unpublished changes. Everyone else gets the published version.
	 */
	const story = await getStory(slug, inEditor ? 'draft' : 'published');

	if (!story) {
		notFound();
	}

	/*
	 * StoryblokPreview connects to the Visual Editor and re-renders the story
	 * on the server, through `renderContent`, each time an editor changes a
	 * field. The signed token is bound to the action, which checks it again,
	 * because anyone can call a Server Action. Outside the editor there's
	 * nothing to connect to, so the page renders the blocks directly and loads
	 * no editor script.
	 */
	return inEditor ? (
		<StoryblokPreview
			story={story}
			renderContent={renderContent.bind(null, previewParams(query))}
		/>
	) : (
		<StoryblokBlock block={story.content} preview={false} />
	);
}

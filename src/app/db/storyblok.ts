import { createApiClient } from '@storyblok/api-client';

/*
 * The client only accepts its own region names, so the env string is cast to
 * that type.
 */
type Region = Parameters<typeof createApiClient>[0]['region'];

/*
 * @storyblok/react 8 doesn't fetch content itself, so stories come through
 * @storyblok/api-client. Published requests are cached in memory for a minute;
 * draft requests always go to the API, so the Visual Editor never sees stale
 * content.
 */
const apiClient = createApiClient({
	accessToken: process.env.STORYBLOK_DELIVERY_API_TOKEN ?? '',
	region: (process.env.STORYBLOK_REGION ?? 'eu') as Region,
});

/**
 * Fetches one story by its slug through the Content Delivery API.
 *
 * `draft` is the latest saved version, including unpublished changes, and
 * needs a Preview token. `published` is what visitors see.
 *
 * Returns `null` for a story that doesn't exist, so the page can show a 404.
 * Any other failure, such as a missing or wrong token, throws, so it isn't
 * mistaken for a missing page.
 */
export async function getStory(slug: string, version: 'draft' | 'published') {
	const { data, error } = await apiClient.stories.get(slug, {
		query: { version },
	});

	if (error?.response.status === 404) {
		return null;
	}

	if (error || !data) {
		throw new Error(
			`Couldn't fetch the "${slug}" story. Check STORYBLOK_DELIVERY_API_TOKEN and STORYBLOK_REGION in .env.local.`,
			{ cause: error }
		);
	}

	return data.story;
}

/**
 * Lists the posts in the `blog` folder, newest first by their `date` field.
 * Always the published versions: the post list is a block on a page, and a
 * block can't tell whether the page is open in the Visual Editor.
 *
 * `limit` caps how many come back. Without it, the first 100 posts are
 * returned, the most the API sends in one page.
 */
export async function listPosts(limit?: number) {
	const { data, error } = await apiClient.stories.list({
		query: {
			version: 'published',
			starts_with: 'blog/',
			content_type: 'post',
			sort_by: 'content.date:desc',
			per_page: limit ?? 100,
		},
	});

	if (error || !data) {
		throw new Error("Couldn't list the posts in the blog folder.", {
			cause: error,
		});
	}

	return data.stories;
}

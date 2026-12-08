import { createApiClient } from '@storyblok/api-client';

/*
 * The client only accepts its own region names, so the env string is cast to
 * that type.
 */
type Region = Parameters<typeof createApiClient>[0]['region'];

export type Version = 'draft' | 'published';

const region = (process.env.STORYBLOK_REGION ?? 'eu') as Region;

/*
 * @storyblok/react 8 doesn't fetch content itself, so stories come through
 * @storyblok/api-client, with one client per token.
 *
 * The Public token can only read published content, and every visitor's
 * request goes through it. Even a bug that asked for drafts couldn't get them.
 * Published requests are cached in memory for a minute.
 */
const publicClient = createApiClient({
	accessToken: process.env.STORYBLOK_PUBLIC_TOKEN ?? '',
	region,
});

/*
 * The Preview token can read drafts. It's only used for requests that passed
 * the Visual Editor check in `src/lib/preview.ts`, and it's optional: without
 * it, the site still works and live editing is off. Draft requests always go
 * to the API, so editors never see stale content.
 */
const previewClient = process.env.STORYBLOK_PREVIEW_TOKEN
	? createApiClient({
			accessToken: process.env.STORYBLOK_PREVIEW_TOKEN,
			region,
		})
	: null;

/*
 * Picks the client for a version. A draft request without a Preview token
 * can't happen through the app, because the Visual Editor check fails first,
 * so it throws rather than quietly falling back.
 */
const clientFor = (version: Version) => {
	if (version === 'published') {
		return publicClient;
	}

	if (!previewClient) {
		throw new Error('Draft content needs STORYBLOK_PREVIEW_TOKEN.');
	}

	return previewClient;
};

/**
 * Fetches one story by its slug through the Content Delivery API.
 *
 * `draft` is the latest saved version, including unpublished changes, and
 * only the Visual Editor gets it. `published` is what visitors see.
 *
 * Returns `null` for a story that doesn't exist, so the page can show a 404.
 * Any other failure, such as a missing or wrong token, throws, so it isn't
 * mistaken for a missing page.
 */
export async function getStory(slug: string, version: Version) {
	const { data, error } = await clientFor(version).stories.get(slug, {
		query: { version },
	});

	if (error?.response.status === 404) {
		return null;
	}

	if (error || !data) {
		throw new Error(
			`Couldn't fetch the "${slug}" story. Check the tokens and STORYBLOK_REGION in .env.local.`,
			{ cause: error }
		);
	}

	return data.story;
}

/**
 * Lists the posts in the `blog` folder, newest first by their `date` field.
 * In the Visual Editor that includes draft posts, so editors see a new post in
 * the listing before they publish it.
 *
 * `limit` caps how many come back. Without it, the first 100 posts are
 * returned, the most the API sends in one page.
 */
export async function listPosts(version: Version, limit?: number) {
	const { data, error } = await clientFor(version).stories.list({
		query: {
			version,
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

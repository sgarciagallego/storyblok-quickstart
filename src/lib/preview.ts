import { createHash, timingSafeEqual } from 'node:crypto';

type SearchParams = Record<string, string | string[] | undefined>;

/**
 * The three signed parameters the Visual Editor adds to the preview URL. The
 * page passes only these to the Server Action, not the whole query string.
 */
export type PreviewParams = {
	'_storyblok_tk[space_id]'?: string;
	'_storyblok_tk[timestamp]'?: string;
	'_storyblok_tk[token]'?: string;
};

// Storyblok's signed preview links stop being accepted after an hour.
const maxAgeSeconds = 60 * 60;

const read = (params: SearchParams, key: keyof PreviewParams) => {
	const value = params[key];

	return Array.isArray(value) ? value[0] : value;
};

/**
 * Checks whether a request comes from the Storyblok Visual Editor for this
 * space, so the page can show draft content and turn on live editing.
 *
 * The Visual Editor opens your site with `_storyblok_tk[...]` parameters in
 * the URL. The token is a SHA-1 hash of `space_id:preview_token:timestamp`,
 * and only someone holding your Preview token can make a valid one. Checking
 * it here keeps drafts private: a visitor who adds `?_storyblok` to a URL by
 * hand still gets the published page.
 */
export function isPreviewRequest(params: SearchParams) {
	const spaceId = read(params, '_storyblok_tk[space_id]');
	const timestamp = read(params, '_storyblok_tk[timestamp]');
	const token = read(params, '_storyblok_tk[token]');
	const previewToken = process.env.STORYBLOK_DELIVERY_API_TOKEN;

	if (!spaceId || !timestamp || !token || !previewToken) {
		return false;
	}

	if (spaceId !== process.env.STORYBLOK_SPACE_ID) {
		return false;
	}

	const age = Date.now() / 1000 - Number(timestamp);

	if (!(age >= 0 && age < maxAgeSeconds)) {
		return false;
	}

	const expected = createHash('sha1')
		.update(`${spaceId}:${previewToken}:${timestamp}`)
		.digest('hex');

	// A constant-time compare, so the check doesn't leak how much matched.
	return (
		token.length === expected.length &&
		timingSafeEqual(Buffer.from(token), Buffer.from(expected))
	);
}

/**
 * Picks the signed parameters out of the query string, to hand to the Server
 * Action, which checks them again on every call.
 */
export function previewParams(params: SearchParams): PreviewParams {
	return {
		'_storyblok_tk[space_id]': read(params, '_storyblok_tk[space_id]'),
		'_storyblok_tk[timestamp]': read(params, '_storyblok_tk[timestamp]'),
		'_storyblok_tk[token]': read(params, '_storyblok_tk[token]'),
	};
}

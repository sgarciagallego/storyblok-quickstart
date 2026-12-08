import type { LinkField } from '@/types/storyblok';

/**
 * Turns a Storyblok link field into an `href`, or `undefined` when the editor
 * left it empty.
 *
 * Links to stories use `cached_url`, the story's full slug at the time the
 * link was saved. The `home` story lives at `/`, so it's mapped there. A
 * folder's start page has a trailing slash (`blog/`), which is dropped.
 */
export default function linkHref(link?: LinkField) {
	if (!link) {
		return undefined;
	}

	if (link.linktype === 'story') {
		if (!link.cached_url) {
			return undefined;
		}

		const slug = link.cached_url.replace(/\/$/, '');

		return slug === 'home' ? '/' : `/${slug}`;
	}

	return link.url || undefined;
}

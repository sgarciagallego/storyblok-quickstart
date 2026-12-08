'use server';

import type { LivePreviewStory, Story } from '@storyblok/react';

import { isPreviewRequest, type PreviewParams } from '@/lib/preview';
import { StoryblokBlock } from '@/lib/storyblok';

/**
 * Renders a story's content on the server. `StoryblokPreview` calls this every
 * time an editor changes something in the Visual Editor, and streams the new
 * HTML into the page without a reload.
 *
 * Server Actions are public endpoints that anyone can call. The page binds the
 * Visual Editor's signed token to this action, and it checks that token again
 * here, so only a real editor session gets an answer.
 */
export async function renderContent(
	params: PreviewParams,
	story: LivePreviewStory<Story>
) {
	if (!isPreviewRequest(params)) {
		throw new Error('Live preview only runs inside the Visual Editor.');
	}

	return <StoryblokBlock block={story.content} preview />;
}

import type { StoryblokBlockComponentProps } from '@storyblok/react';

import { StoryblokBlock } from '@/lib/storyblok';
import type { BlockProps, PageBlock } from '@/types/storyblok';

/**
 * The `page` content type: every story in this space is one. It renders each
 * block an editor added to `body`, in order, through `StoryblokBlock`, which
 * picks the right component by the block's name.
 */
export default function Page({
	block,
	editable,
	preview,
}: StoryblokBlockComponentProps<PageBlock, BlockProps>) {
	return (
		<div {...editable}>
			{block.body?.map(nested => (
				<StoryblokBlock
					key={nested._uid}
					block={nested}
					preview={preview}
				/>
			))}
		</div>
	);
}

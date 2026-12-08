import {
	type StoryblokBlockComponentProps,
	StoryblokRichText,
} from '@storyblok/react';
import { useId } from 'react';

import type { TextSectionBlock } from '@/types/storyblok';

/**
 * A headed block of rich text. `StoryblokRichText` turns Storyblok's rich text
 * JSON into HTML elements, and the `rich-text` class styles them.
 */
export default function TextSection({
	block,
	editable,
}: StoryblokBlockComponentProps<TextSectionBlock>) {
	const headingId = useId();

	return (
		<section
			{...editable}
			aria-labelledby={block.headline ? headingId : undefined}
			className="mx-auto max-w-5xl px-6 py-10"
		>
			<div className="max-w-2xl">
				{block.headline && (
					<h2 id={headingId} className="text-2xl font-semibold">
						{block.headline}
					</h2>
				)}
				{block.body && (
					<div className="rich-text mt-4">
						<StoryblokRichText document={block.body} />
					</div>
				)}
			</div>
		</section>
	);
}

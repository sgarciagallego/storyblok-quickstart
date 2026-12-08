import type { StoryblokBlockComponentProps } from '@storyblok/react';
import { useId } from 'react';

import { StoryblokBlock } from '@/lib/storyblok';
import type { CardGridBlock } from '@/types/storyblok';

/**
 * A headed list of cards: the nested component in this demo. The `cards`
 * field holds `card` blocks, and each one renders through `StoryblokBlock`,
 * the same way the page renders its own blocks.
 */
export default function CardGrid({
	block,
	editable,
}: StoryblokBlockComponentProps<CardGridBlock>) {
	// Names the section after its headline, for screen reader landmarks.
	const headingId = useId();

	return (
		<section
			{...editable}
			aria-labelledby={block.headline ? headingId : undefined}
			className="py-16"
		>
			<div className="mx-auto max-w-5xl px-6">
				{block.headline && (
					<h2
						id={headingId}
						className="text-2xl font-bold sm:text-3xl"
					>
						{block.headline}
					</h2>
				)}
				{block.intro && (
					<p className="text-ink-muted mt-3 max-w-2xl">
						{block.intro}
					</p>
				)}
				<ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{block.cards?.map(card => (
						<li key={card._uid} className="flex">
							<StoryblokBlock block={card} />
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}

import type { StoryblokBlockComponentProps } from '@storyblok/react';

import type { HeroBlock } from '@/types/storyblok';

/**
 * The page's opening section. Its headline is the page's only `<h1>`, so use
 * one hero per page.
 *
 * `editable` adds the attributes that let an editor click this block in the
 * Visual Editor to open its fields. Outside the editor it adds nothing.
 */
export default function Hero({
	block,
	editable,
}: StoryblokBlockComponentProps<HeroBlock>) {
	return (
		<section {...editable} className="border-ink border-b-2 py-16 sm:py-24">
			<div className="mx-auto max-w-5xl px-6">
				<h1 className="max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-6xl">
					{block.headline}
				</h1>
				{block.intro && (
					<p className="text-ink-muted mt-6 max-w-2xl text-lg sm:text-xl">
						{block.intro}
					</p>
				)}
			</div>
		</section>
	);
}

import type { StoryblokBlockComponentProps } from '@storyblok/react';
import Image from 'next/image';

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
		<section {...editable} className="border-line border-b">
			<div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
				<h1 className="max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-5xl">
					{block.headline}
				</h1>
				{block.intro && (
					<p className="text-ink-muted mt-4 max-w-2xl text-lg">
						{block.intro}
					</p>
				)}
				{/* An empty asset field still sends an object, so check `filename`. */}
				{block.image?.filename && (
					<Image
						src={block.image.filename}
						alt={block.image.alt ?? ''}
						width={1600}
						height={700}
						sizes="(min-width: 1024px) 976px, calc(100vw - 48px)"
						// The hero image is usually the largest thing on screen.
						preload
						fetchPriority="high"
						className="border-line mt-10 h-auto w-full rounded-lg border"
					/>
				)}
			</div>
		</section>
	);
}

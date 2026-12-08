import type { StoryblokBlockComponentProps } from '@storyblok/react';
import Image from 'next/image';

import type { CardBlock } from '@/types/storyblok';
import linkHref from '@/utils/linkHref';

/**
 * One card inside a card grid. The image and link are optional: a card
 * without a link is plain content, and one with a link is clickable across
 * its whole area.
 */
export default function Card({
	block,
	editable,
}: StoryblokBlockComponentProps<CardBlock>) {
	const href = linkHref(block.link);
	const isExternal = block.link?.linktype === 'url';

	return (
		<article
			{...editable}
			className="border-line bg-page hover:border-ink-muted relative flex w-full flex-col overflow-hidden rounded-lg border transition-colors"
		>
			{/* An empty asset field still sends an object, so check `filename`. */}
			{block.image?.filename && (
				<Image
					src={block.image.filename}
					alt={block.image.alt ?? ''}
					width={640}
					height={360}
					sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
					className="border-line aspect-video w-full border-b object-cover"
				/>
			)}
			<div className="flex flex-1 flex-col gap-2 p-5">
				<h3 className="text-lg font-semibold">
					{href ? (
						/*
						 * A plain <a>, not next/link. Client-side navigation drops the
						 * Visual Editor's URL parameters and stops live editing. The
						 * ::after overlay makes the whole card clickable while
						 * screen readers still announce just the title.
						 */
						<a
							href={href}
							{...(isExternal && { rel: 'noopener noreferrer' })}
							className="focus-visible:after:outline-accent after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-2"
						>
							{block.title}
						</a>
					) : (
						block.title
					)}
				</h3>
				{block.intro && <p className="text-ink-muted">{block.intro}</p>}
			</div>
		</article>
	);
}

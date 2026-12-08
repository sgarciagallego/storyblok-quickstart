import {
	type StoryblokBlockComponentProps,
	StoryblokRichText,
} from '@storyblok/react';
import Image from 'next/image';

import type { PostBlock } from '@/types/storyblok';
import formatDate from '@/utils/formatDate';

/**
 * The `post` content type: a whole blog post. Unlike `page`, it has fixed
 * fields instead of a list of blocks, so every post has the same shape.
 */
export default function Post({
	block,
	editable,
}: StoryblokBlockComponentProps<PostBlock>) {
	const published = formatDate(block.date);

	return (
		<article {...editable} className="mx-auto max-w-3xl px-6 py-12">
			<a
				href="/blog"
				className="text-accent text-sm underline-offset-4 hover:underline"
			>
				All posts
			</a>
			<h1 className="mt-6 text-4xl font-bold tracking-tight text-balance">
				{block.title}
			</h1>
			{published && (
				<time
					dateTime={published.iso}
					className="text-ink-muted mt-3 block"
				>
					{published.label}
				</time>
			)}
			{block.image?.filename && (
				<Image
					src={block.image.filename}
					alt={block.image.alt ?? ''}
					width={1200}
					height={675}
					sizes="(min-width: 768px) 720px, calc(100vw - 48px)"
					preload
					fetchPriority="high"
					className="border-line mt-8 h-auto w-full rounded-lg border"
				/>
			)}
			{block.body && (
				<div className="rich-text mt-8 text-lg">
					<StoryblokRichText document={block.body} />
				</div>
			)}
		</article>
	);
}

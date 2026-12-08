import Image from 'next/image';

import type { AssetField } from '@/types/storyblok';
import formatDate from '@/utils/formatDate';

type PostCardProps = {
	href: string;
	title: string;
	date?: string;
	excerpt?: string;
	image?: AssetField;
	// Load the image straight away, for a card at the top of the page.
	eager?: boolean;
};

/**
 * One post in a post list. It isn't a Storyblok block: the post list builds
 * these from the posts it fetches, so there's nothing for an editor to click.
 */
export default function PostCard({
	href,
	title,
	date,
	excerpt,
	image,
	eager = false,
}: PostCardProps) {
	const published = formatDate(date);

	return (
		<article className="border-line bg-page hover:border-ink-muted relative flex h-full flex-col overflow-hidden rounded-lg border transition-colors">
			{image?.filename && (
				<Image
					src={image.filename}
					// The title right below says the same, so the image is decorative.
					alt=""
					loading={eager ? 'eager' : 'lazy'}
					width={1200}
					height={675}
					sizes="(min-width: 1024px) 304px, (min-width: 640px) 50vw, 100vw"
					className="border-line aspect-video w-full border-b object-cover"
				/>
			)}
			<div className="flex flex-1 flex-col gap-2 p-5">
				{published && (
					<time
						dateTime={published.iso}
						className="text-ink-muted text-sm"
					>
						{published.label}
					</time>
				)}
				<h3 className="text-lg font-semibold">
					{/* The ::after overlay makes the whole card clickable. */}
					<a href={href} className="after:absolute after:inset-0">
						{title}
					</a>
				</h3>
				{excerpt && <p className="text-ink-muted">{excerpt}</p>}
			</div>
		</article>
	);
}

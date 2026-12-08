import type { StoryblokBlockComponentProps } from '@storyblok/react';
import { useId } from 'react';

import { listPosts } from '@/app/db/storyblok';
import PostCard from '@/components/molecules/post-card';
import type { BlockProps, PostBlock, PostListBlock } from '@/types/storyblok';

/**
 * Lists the newest posts from the `blog` folder. Editors place this block and
 * set how many posts it shows; the posts themselves come from the Content
 * Delivery API, so a new post appears here as soon as it's published.
 *
 * It's an async Server Component: it fetches while the page renders on the
 * server, and no fetching code reaches the browser. Inside the Visual Editor
 * (`preview`), it lists draft posts too.
 */
export default async function PostList({
	block,
	editable,
	preview,
}: StoryblokBlockComponentProps<PostListBlock, BlockProps>) {
	const limit = Number.parseInt(block.limit ?? '', 10);
	const posts = await listPosts(
		preview ? 'draft' : 'published',
		limit > 0 ? limit : undefined
	);

	return <PostListView block={block} editable={editable} posts={posts} />;
}

/*
 * The markup lives in its own component because `useId` is a hook, and hooks
 * can't run inside an async component.
 */
function PostListView({
	block,
	editable,
	posts,
}: StoryblokBlockComponentProps<PostListBlock> & {
	posts: Awaited<ReturnType<typeof listPosts>>;
}) {
	const headingId = useId();

	return (
		<section
			{...editable}
			aria-labelledby={block.headline ? headingId : undefined}
			className="mx-auto max-w-5xl px-6 py-12"
		>
			{block.headline && (
				<h2 id={headingId} className="text-2xl font-semibold">
					{block.headline}
				</h2>
			)}
			{posts.length > 0 ? (
				<ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{posts.map((post, index) => {
						const content = post.content as unknown as PostBlock;

						return (
							<li key={post.uuid}>
								<PostCard
									href={`/${post.full_slug}`}
									title={content.title || post.name}
									date={content.date}
									excerpt={content.excerpt}
									image={content.image}
									// The first card is often the largest thing on screen.
									eager={index === 0}
								/>
							</li>
						);
					})}
				</ul>
			) : (
				<p className="text-ink-muted mt-4">No posts published yet.</p>
			)}
		</section>
	);
}

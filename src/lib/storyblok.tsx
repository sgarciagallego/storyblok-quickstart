/*
 * The block registry: it maps each Storyblok block name to the React
 * component that renders it. A block added in Storyblok renders nothing until
 * it's added here, under exactly the name it has in the space.
 */

import { defineStoryblokBlocks } from '@storyblok/react';

import Card from '@/components/molecules/card';
import CardGrid from '@/components/organisms/card-grid';
import Hero from '@/components/organisms/hero';
import Page from '@/components/organisms/page';
import Post from '@/components/organisms/post';
import PostList from '@/components/organisms/post-list';
import TextSection from '@/components/organisms/text-section';
import type { BlockProps } from '@/types/storyblok';

/*
 * The components import `StoryblokBlock` back from this file to render their
 * nested blocks. That circular import is safe because the function below only
 * runs on the first render, once every module has loaded.
 */
/*
 * The type argument makes `preview` a required prop on every `StoryblokBlock`,
 * so TypeScript catches a nested block that forgets to pass it on.
 */
export const { StoryblokBlock } = defineStoryblokBlocks<BlockProps>(() => ({
	components: {
		// Content types: one per story.
		page: Page,
		post: Post,
		// Blocks that go inside a page's body.
		hero: Hero,
		card_grid: CardGrid,
		card: Card,
		text_section: TextSection,
		post_list: PostList,
	},
}));

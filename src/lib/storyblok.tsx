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

/*
 * The components import `StoryblokBlock` back from this file to render their
 * nested blocks. That circular import is safe because the function below only
 * runs on the first render, once every module has loaded.
 */
export const { StoryblokBlock } = defineStoryblokBlocks(() => ({
	components: {
		page: Page,
		hero: Hero,
		card_grid: CardGrid,
		card: Card,
	},
}));
